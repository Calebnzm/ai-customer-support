import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { listConversations, getConversation, sendMessage } from '@/lib/api';
import { supportEventsUrl } from '@/lib/events';
import ChatArea from '@/components/ChatArea';
import RouterCredentialsDialog from '@/components/RouterCredentialsDialog';
import WifiCredentialsViewDialog from '@/components/WifiCredentialsViewDialog';
import WifiCredentialsUpdateDialog from '@/components/WifiCredentialsUpdateDialog';

export default function ChatPage() {
    const { user } = useAuth();
    const [activeConversationId, setActiveConversationId] = useState(null);
    const [messages, setMessages] = useState([]);
    const [sending, setSending] = useState(false);
    const [routerCredentialPrompt, setRouterCredentialPrompt] = useState(null);
    const [wifiCredentialsView, setWifiCredentialsView] = useState(null);
    const [wifiCredentialsUpdate, setWifiCredentialsUpdate] = useState(null);

    useEffect(() => {
        loadActiveConversation();
    }, []);

    useEffect(() => {
        const url = supportEventsUrl();
        if (!url || !user) return undefined;
        const socket = new WebSocket(url);
        socket.onmessage = (event) => {
            const message = JSON.parse(event.data);
            if (message.type === 'ticket_message') {
                setActiveConversationId((currentId) => {
                    if (message.session_id && currentId && String(message.session_id) !== String(currentId)) return currentId;
                    const sessionId = message.session_id || currentId;
                    if (sessionId) {
                        getConversation(sessionId)
                            .then((res) => setMessages(withDiagnosticMessages(res.data.messages, res.data.diagnostics)))
                            .catch(() => {});
                    }
                    return sessionId || currentId;
                });
                return;
            }
            if (message.type !== 'diagnostics_started' && message.type !== 'diagnostics_completed') return;
            setActiveConversationId((currentId) => {
                if (currentId && String(message.session_id) !== String(currentId)) return currentId;
                setMessages((prev) => applyDiagnosticEvent(prev, message));
                return message.session_id;
            });
        };
        return () => socket.close();
    }, [user]);

    const loadActiveConversation = async () => {
        try {
            const res = await listConversations({ limit: 5 });
            const active = res.data.find((session) => session.status !== 'closed');
            if (active) {
                setActiveConversationId(active.id);
                try {
                    const detail = await getConversation(active.id);
                    setMessages(withDiagnosticMessages(detail.data.messages, detail.data.diagnostics));
                } catch (err) {
                    if (err.response?.status === 409 && err.response?.data?.detail === 'agent_session.timed_out') {
                        setActiveConversationId(null);
                        setMessages([]);
                        return;
                    }
                    throw err;
                }
            }
        } catch (err) {
            console.error('Failed to load active conversation:', err);
        }
    };

    const handleSendMessage = async (text) => {
        if (!text.trim() || sending) return;

        const tempUserMsg = {
            id: `tmp-${Date.now()}`,
            role: 'user',
            content: text,
            created_at: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, tempUserMsg]);
        setSending(true);

        try {
            const res = await sendMessage(activeConversationId, text);
            setActiveConversationId(res.data.session.id);
            setMessages(withDiagnosticMessages(res.data.session.messages, res.data.session.diagnostics));
            applyRequiredAction(res.data.required_action, setRouterCredentialPrompt, setWifiCredentialsView, setWifiCredentialsUpdate);
        } catch (err) {
            if (err.response?.status === 409 && err.response?.data?.detail === 'agent_session.timed_out') {
                try {
                    const res = await sendMessage(null, text);
                    setActiveConversationId(res.data.session.id);
                    setMessages(withDiagnosticMessages(res.data.session.messages, res.data.session.diagnostics));
                    applyRequiredAction(res.data.required_action, setRouterCredentialPrompt, setWifiCredentialsView, setWifiCredentialsUpdate);
                    return;
                } catch {
                    // Fall through to the generic error message below.
                }
            }
            const errorMsg = {
                id: `err-${Date.now()}`,
                role: 'assistant',
                content: 'Sorry, I encountered an error. Please try again.',
                created_at: new Date().toISOString(),
            };
            setMessages((prev) => [...prev, errorMsg]);
        } finally {
            setSending(false);
        }
    };

    const handleWifiUpdateMessageSent = (res) => {
        if (res?.data?.session) {
            setActiveConversationId(res.data.session.id);
            setMessages(withDiagnosticMessages(res.data.session.messages, res.data.session.diagnostics));
            applyRequiredAction(res.data.required_action, setRouterCredentialPrompt, setWifiCredentialsView, setWifiCredentialsUpdate);
        }
    };

    return (
        <div className="flex h-screen bg-background">
            <ChatArea
                messages={messages}
                onSend={handleSendMessage}
                sending={sending}
                activeConversationId={activeConversationId}
                user={user}
            />
            <RouterCredentialsDialog
                open={Boolean(routerCredentialPrompt)}
                onOpenChange={(open) => {
                    if (!open) setRouterCredentialPrompt(null);
                }}
                reason={routerCredentialPrompt?.message}
            />
            <WifiCredentialsViewDialog
                open={Boolean(wifiCredentialsView)}
                onOpenChange={(open) => {
                    if (!open) setWifiCredentialsView(null);
                }}
                credentials={wifiCredentialsView}
            />
            <WifiCredentialsUpdateDialog
                open={Boolean(wifiCredentialsUpdate)}
                onOpenChange={(open) => {
                    if (!open) setWifiCredentialsUpdate(null);
                }}
                action={wifiCredentialsUpdate}
                activeConversationId={activeConversationId}
                onMessageSent={handleWifiUpdateMessageSent}
            />
        </div>
    );
}

function applyRequiredAction(action, setRouterCredentialPrompt, setWifiCredentialsView, setWifiCredentialsUpdate) {
    if (!action) return;
    if (action.type === 'router_credentials_required') {
        setRouterCredentialPrompt(action);
    } else if (action.type === 'wifi_credentials_view_required') {
        setWifiCredentialsView(action);
    } else if (action.type === 'wifi_credentials_update_required') {
        setWifiCredentialsUpdate(action);
    }
}

function withDiagnosticMessages(messages, diagnostics = []) {
    return sortMessagesByTime((diagnostics || []).reduce((items, run) => applyDiagnosticRun(items, run), messages || []));
}

function applyDiagnosticRun(messages, run) {
    return upsertDiagnosticMessage(messages, {
        id: run.id,
        status: run.completed_at ? 'completed' : 'running',
        symptom: run.summary_json?.symptom,
        anomaly_count: run.anomaly_count,
        content: diagnosticContent(run.completed_at ? 'completed' : 'running', run.findings, run.anomaly_count),
        findings: run.findings || [],
        created_at: run.started_at || new Date().toISOString(),
    });
}

function applyDiagnosticEvent(messages, event) {
    const status = event.type === 'diagnostics_started' ? 'running' : 'completed';
    return upsertDiagnosticMessage(messages, {
        id: event.diagnostic_run_id,
        status,
        symptom: event.symptom,
        anomaly_count: event.anomaly_count,
        content: diagnosticContent(status, event.findings, event.anomaly_count),
        findings: event.findings || [],
        created_at: new Date().toISOString(),
    });
}

function upsertDiagnosticMessage(messages, diagnostic) {
    const id = `diagnostic-${diagnostic.id}`;
    const nextMessage = {
        id,
        role: 'diagnostic',
        status: diagnostic.status,
        diagnostic_run_id: diagnostic.id,
        symptom: diagnostic.symptom,
        anomaly_count: diagnostic.anomaly_count,
        content: diagnostic.content,
        findings: diagnostic.findings || [],
        created_at: diagnostic.created_at,
    };
    const index = messages.findIndex((item) => item.id === id);
    if (index === -1) {
        return sortMessagesByTime([...messages, nextMessage]);
    }
    return sortMessagesByTime(messages.map((item, itemIndex) => (
        itemIndex === index ? { ...item, ...nextMessage, created_at: item.created_at } : item
    )));
}

function diagnosticContent(status, findings = [], anomalyCount = 0) {
    if (status === 'running') return 'Checking router...';
    const issues = (findings || []).filter(Boolean);
    if (issues.length === 0 || anomalyCount === 0) return 'No issues found.';
    return issues.join('\n');
}

function sortMessagesByTime(items) {
    return [...items].sort((a, b) => {
        const aTime = new Date(a.created_at || 0).getTime();
        const bTime = new Date(b.created_at || 0).getTime();
        if (aTime !== bTime) return aTime - bTime;
        return String(a.id).localeCompare(String(b.id));
    });
}
