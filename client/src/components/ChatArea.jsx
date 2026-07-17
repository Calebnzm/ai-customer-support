import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { displayName } from '@/lib/format';
import { Send, Bot, User, Loader2, UserCircle, Activity, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ChatArea({
    messages,
    onSend,
    sending,
    activeConversationId,
    user,
}) {
    const [input, setInput] = useState('');
    const scrollContainerRef = useRef(null);
    const textareaRef = useRef(null);

    // Auto-scroll to bottom on new messages
    useEffect(() => {
        const el = scrollContainerRef.current;
        if (el) {
            el.scrollTop = el.scrollHeight;
        }
    }, [messages, sending]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!input.trim() || sending) return;
        onSend(input.trim());
        setInput('');
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit(e);
        }
    };

    const handleInput = (e) => {
        setInput(e.target.value);
        const el = e.target;
        el.style.height = 'auto';
        el.style.height = Math.min(el.scrollHeight, 160) + 'px';
    };

    if (!activeConversationId && messages.length === 0) {
        return (
            <div className="flex-1 flex flex-col bg-background relative">
                <TopBar sending={sending} />
                <div className="flex flex-1 items-center justify-center px-4 py-8">
                    <div className="w-full max-w-2xl text-center space-y-6">
                        <div className="h-14 w-14 rounded-lg border bg-card flex items-center justify-center mx-auto shadow-sm">
                            <Bot className="h-7 w-7 text-primary" />
                        </div>
                        <div className="space-y-2">
                            <h2 className="text-3xl font-semibold tracking-tight">Hi {displayName(user).split(' ')[0]}, how can we help?</h2>
                            <p className="text-sm text-muted-foreground">
                            Ask about billing, connectivity, device setup, or an existing support issue.
                            </p>
                        </div>
                        <form onSubmit={handleSubmit} className="flex gap-2 items-end rounded-lg border bg-card p-2 shadow-sm">
                            <Textarea
                                ref={textareaRef}
                                value={input}
                                onChange={handleInput}
                                onKeyDown={handleKeyDown}
                                placeholder="Type your message..."
                                className="min-h-[52px] max-h-[160px] flex-1 resize-none border-0 bg-transparent text-left shadow-none focus-visible:ring-0"
                                rows={1}
                                disabled={sending}
                            />
                            <Button type="submit" size="icon" className="h-11 w-11 shrink-0" disabled={!input.trim() || sending}>
                                <Send className="h-4 w-4" />
                            </Button>
                        </form>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex-1 flex flex-col bg-background overflow-hidden">
            <TopBar sending={sending} />

            {/* Messages — native overflow scroll */}
            <div
                ref={scrollContainerRef}
                className="flex-1 overflow-y-auto px-4"
            >
                <div className="max-w-3xl mx-auto py-8 space-y-6">
                    {messages.length === 0 && (
                        <div className="text-center py-20">
                            <Bot className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
                            <p className="text-sm text-muted-foreground">
                                Send a message to start the conversation.
                            </p>
                        </div>
                    )}

                    {messages.map((msg) => (
                        <MessageBubble key={msg.id} msg={msg} />
                    ))}

                    {/* Typing indicator */}
                    {sending && (
                        <div className="flex gap-3">
                            <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                                <Bot className="h-4 w-4 text-primary" />
                            </div>
                            <div className="bg-muted rounded-2xl rounded-bl-md px-4 py-3">
                                <div className="flex gap-1">
                                    <span className="w-2 h-2 rounded-full bg-muted-foreground/40 animate-bounce [animation-delay:0ms]" />
                                    <span className="w-2 h-2 rounded-full bg-muted-foreground/40 animate-bounce [animation-delay:150ms]" />
                                    <span className="w-2 h-2 rounded-full bg-muted-foreground/40 animate-bounce [animation-delay:300ms]" />
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Input Area */}
            <div className="border-t border-border bg-background p-4 shrink-0">
                <form onSubmit={handleSubmit} className="max-w-3xl mx-auto flex gap-2 items-end rounded-lg border bg-card p-2 shadow-sm">
                    <Textarea
                        ref={textareaRef}
                        value={input}
                        onChange={handleInput}
                        onKeyDown={handleKeyDown}
                        placeholder="Type your message..."
                        className="resize-none min-h-[44px] max-h-[160px] flex-1 border-0 bg-transparent shadow-none focus-visible:ring-0"
                        rows={1}
                        disabled={sending}
                    />
                    <Button
                        type="submit"
                        size="icon"
                        className="h-11 w-11 shrink-0"
                        disabled={!input.trim() || sending}
                    >
                        <Send className="h-4 w-4" />
                    </Button>
                </form>
            </div>
        </div>
    );
}

function MessageBubble({ msg }) {
    if (msg.role === 'diagnostic') {
        const running = msg.status === 'running';
        const hasIssues = Array.isArray(msg.findings) && msg.findings.length > 0;
        const tone = hasIssues
            ? {
                shell: 'border-red-200 bg-red-50 text-red-950',
                icon: 'text-red-700',
                label: 'text-red-800',
            }
            : running
                ? {
                    shell: 'border-amber-200 bg-amber-50 text-amber-950',
                    icon: 'text-amber-700',
                    label: 'text-amber-800',
                }
                : {
                    shell: 'border-emerald-200 bg-emerald-50 text-emerald-950',
                    icon: 'text-emerald-700',
                    label: 'text-emerald-800',
                };
        return (
            <div className="flex justify-start gap-3">
                <div className={`h-8 w-8 rounded-md border flex items-center justify-center shrink-0 mt-0.5 ${tone.shell}`}>
                    <Activity className={`h-4 w-4 ${tone.icon}`} />
                </div>
                <div className={`max-w-[78%] rounded-lg border px-4 py-3 text-sm leading-relaxed shadow-sm ${tone.shell}`}>
                    <div className={`mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide ${tone.label}`}>
                        {running ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
                        Router diagnostics
                    </div>
                    {running ? (
                        <div className="whitespace-pre-wrap break-words">{msg.content}</div>
                    ) : Array.isArray(msg.findings) && msg.findings.length > 0 ? (
                        <ul className="list-disc space-y-1 pl-4">
                            {msg.findings.map((finding, index) => <li key={index}>{finding}</li>)}
                        </ul>
                    ) : (
                        <div className="whitespace-pre-wrap break-words">No issues found.</div>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role === 'assistant' && (
                <div className="h-8 w-8 rounded-md border bg-card flex items-center justify-center shrink-0 mt-0.5">
                    <Bot className="h-4 w-4 text-primary" />
                </div>
            )}

            <div
                className={`max-w-[78%] rounded-lg px-4 py-3 text-sm leading-relaxed shadow-sm ${msg.role === 'user'
                    ? 'bg-primary text-primary-foreground'
                    : 'border bg-card text-foreground'
                    }`}
            >
                <div className="whitespace-pre-wrap break-words">{msg.content}</div>

                {msg.sources && msg.sources !== '[]' && (() => {
                    try {
                        const parsed = typeof msg.sources === 'string' ? JSON.parse(msg.sources) : msg.sources;
                        if (Array.isArray(parsed) && parsed.length > 0) {
                            return (
                                <div className="mt-2 pt-2 border-t border-border/50">
                                    <p className="text-xs opacity-70">
                                        Sources: {parsed.join(', ')}
                                    </p>
                                </div>
                            );
                        }
                    } catch { return null; }
                    return null;
                })()}
            </div>

            {msg.role === 'user' && (
                <div className="h-8 w-8 rounded-md border bg-secondary flex items-center justify-center shrink-0 mt-0.5">
                    <User className="h-4 w-4 text-secondary-foreground" />
                </div>
            )}
        </div>
    );
}

function TopBar({ sending }) {
    return (
        <div className="h-16 border-b border-border flex items-center px-4 gap-3 shrink-0">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
                <Bot className="h-5 w-5" />
            </div>
            <div>
                <span className="block font-medium text-sm">AI Support Agent</span>
                <span className="block text-xs text-muted-foreground">Customer support</span>
            </div>
            <div className="ml-auto flex items-center gap-2">
                {sending && (
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Loader2 className="h-3 w-3 animate-spin" />
                        Thinking
                    </div>
                )}
                <Button asChild variant="ghost" size="icon" className="h-11 w-11">
                    <Link to="/profile" aria-label="Open profile">
                        <UserCircle className="!size-7" />
                    </Link>
                </Button>
            </div>
        </div>
    );
}
