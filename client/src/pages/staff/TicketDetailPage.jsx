import { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Check, ChevronDown, ChevronsUpDown, MessageSquare, UserCheck, Wrench } from 'lucide-react';

import { getTicketTimeline, listTicketTools, runTicketTool, sendTicketMessage, takeTicket } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { errorMessage, formatDate, titleCase } from '@/lib/format';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Spinner } from '@/components/ui/spinner';
import { toast } from '@/components/ui/sonner';
import { SelectMenu } from '@/components/ui/select-menu';
import { displayTicketStatus, formatActionName, formatToolName, hasVisibleData, toolCategory } from '@/lib/display';
import { supportEventsUrl } from '@/lib/events';
import { Badge, DetailHeader, EmptyState, StatusPill } from './staffUi';

export default function TicketDetailPage() {
    const { ticketId } = useParams();
    const { user } = useAuth();
    const [timeline, setTimeline] = useState(null);
    const [tools, setTools] = useState([]);
    const [selectedToolName, setSelectedToolName] = useState('');
    const [toolArgs, setToolArgs] = useState({});
    const [toolSearch, setToolSearch] = useState('');
    const [toolOpen, setToolOpen] = useState(false);
    const [error, setError] = useState('');
    const [actionError, setActionError] = useState('');
    const [toolError, setToolError] = useState('');
    const [loading, setLoading] = useState(false);
    const [action, setAction] = useState('');
    const [replyOpen, setReplyOpen] = useState(false);
    const [reply, setReply] = useState('');

    const loadDetail = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const timelineRes = await getTicketTimeline(ticketId);
            const nextTicket = timelineRes.data.ticket;
            const toolsAvailable = nextTicket && ticketTakenByCurrentUser(nextTicket, user?.id) && !isClosedTicket(nextTicket.status);
            const toolsRes = toolsAvailable ? await listTicketTools(ticketId) : { data: [] };
            setTimeline(timelineRes.data);
            setTools(toolsRes.data);
            setSelectedToolName((current) => toolsRes.data.some((tool) => tool.name === current) ? current : toolsRes.data[0]?.name || '');
        } catch (err) {
            const message = errorMessage(err, 'Could not load ticket.');
            setError(message);
            toast.error('Load failed.');
        } finally {
            setLoading(false);
        }
    }, [ticketId, user?.id]);

    useEffect(() => {
        loadDetail();
    }, [loadDetail]);

    useEffect(() => {
        const url = supportEventsUrl();
        if (!url) return undefined;
        const socket = new WebSocket(url);
        socket.onmessage = (event) => {
            const message = JSON.parse(event.data);
            if (
                (message.type === 'ticket_updated' || message.type === 'ticket_message')
                && String(message.ticket_id) === String(ticketId)
            ) {
                loadDetail();
            }
        };
        return () => socket.close();
    }, [loadDetail, ticketId]);

    const selectedTool = tools.find((tool) => tool.name === selectedToolName);
    const groupedTools = useMemo(() => groupTools(tools, toolSearch), [tools, toolSearch]);

    const handleTake = async () => {
        setAction('take');
        setActionError('');
        try {
            const res = await takeTicket(ticketId);
            setTimeline(res.data);
            toast.success('Ticket taken.');
            await loadDetail();
        } catch (err) {
            const message = errorMessage(err, 'Could not take ticket.');
            setActionError(message);
            toast.error('Take failed.');
        } finally {
            setAction('');
        }
    };

    const handleReply = async () => {
        if (!reply.trim()) return;
        setAction('reply');
        setActionError('');
        try {
            await sendTicketMessage(ticketId, reply.trim());
            setReply('');
            setReplyOpen(false);
            toast.success('Reply sent.');
            await loadDetail();
        } catch (err) {
            const message = errorMessage(err, 'Could not send reply.');
            setActionError(message);
            toast.error('Reply failed.');
        } finally {
            setAction('');
        }
    };

    const runSelectedTool = async () => {
        if (!selectedToolName) return;
        setAction('tool');
        setToolError('');
        try {
            toast.loading(`Running ${formatToolName(selectedToolName)}...`);
            await runTicketTool(ticketId, selectedToolName, toolArgs);
            toast.success('Tool completed.', { description: formatToolName(selectedToolName) });
            setToolArgs({});
            setToolOpen(false);
            await loadDetail();
        } catch (err) {
            const message = errorMessage(err, 'Could not run selected tool.');
            setToolError(message);
            toast.error('Tool failed.');
        } finally {
            setAction('');
        }
    };

    const ticket = timeline?.ticket;
    const takenByMe = ticket && ticketTakenByCurrentUser(ticket, user?.id);
    const canTake = ticket?.status === 'escalated' && (ticket.assigned_agent_id == null || ticket.assigned_agent_id === user?.id);
    const canReply = Boolean(takenByMe && !isClosedTicket(ticket.status));
    const canRunTools = canReply;

    return (
        <div className="mx-auto flex h-full min-h-0 max-w-6xl flex-col overflow-hidden p-4 md:p-6">
            <DetailHeader
                backTo="/staff/tickets"
                title={ticket?.ticket_number || 'Ticket Detail'}
                description={ticket ? ticket.subject : 'Inspect one ticket and its support session.'}
            />
            {error && <div className="mb-4 rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}
            {loading && !timeline && <EmptyState label="Loading ticket..." />}
            {timeline && ticket && (
                <div className="min-h-0 flex-1 space-y-4 overflow-y-auto">
                    <div className="rounded-lg border bg-background p-3">
                        {actionError && <div className="mb-3 rounded-md bg-destructive/10 p-2 text-sm text-destructive">{actionError}</div>}
                        <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2">
                            <StatusPill value={ticket.status} />
                            <Badge>{titleCase(ticket.category)}</Badge>
                            <Badge tone={ticket.priority === 'critical' || ticket.priority === 'high' ? 'red' : 'amber'}>{titleCase(ticket.priority)}</Badge>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {canTake && (
                                <Button disabled={Boolean(action)} onClick={handleTake}>
                                    {action === 'take' ? <Spinner /> : <UserCheck className="h-4 w-4" />}
                                    Take ticket
                                </Button>
                            )}
                            {canReply && (
                                <Dialog open={replyOpen} onOpenChange={setReplyOpen}>
                                    <DialogTrigger asChild>
                                        <Button variant="outline" disabled={Boolean(action)}>
                                            <MessageSquare className="h-4 w-4" />
                                            Reply to customer
                                        </Button>
                                    </DialogTrigger>
                                    <DialogContent>
                                        <DialogHeader>
                                            <DialogTitle>Reply to customer</DialogTitle>
                                            <DialogDescription>
                                                This message is public and appears in the customer's support chat.
                                            </DialogDescription>
                                        </DialogHeader>
                                        <Textarea
                                            rows={5}
                                            value={reply}
                                            onChange={(event) => setReply(event.target.value)}
                                            placeholder="Type your reply..."
                                        />
                                        <DialogFooter>
                                            <Button disabled={action === 'reply' || !reply.trim()} onClick={handleReply}>
                                                {action === 'reply' ? <Spinner /> : <MessageSquare className="h-4 w-4" />}
                                                Send reply
                                            </Button>
                                            <Button variant="outline" disabled={action === 'reply'} onClick={() => setReplyOpen(false)}>Cancel</Button>
                                        </DialogFooter>
                                    </DialogContent>
                                </Dialog>
                            )}
                            {canRunTools && (
                                <ToolExecutor
                                    tools={tools}
                                    groupedTools={groupedTools}
                                    selectedTool={selectedTool}
                                    selectedToolName={selectedToolName}
                                    setSelectedToolName={(name) => {
                                        setSelectedToolName(name);
                                        setToolArgs({});
                                    }}
                                    toolArgs={toolArgs}
                                    setToolArgs={setToolArgs}
                                    toolSearch={toolSearch}
                                    setToolSearch={setToolSearch}
                                    toolOpen={toolOpen}
                                    setToolOpen={setToolOpen}
                                    toolError={toolError}
                                    action={action}
                                    onRun={runSelectedTool}
                                />
                            )}
                            {!canTake && !canReply && !canRunTools && <TicketActionState ticket={ticket} currentUserId={user?.id} />}
                        </div>
                        </div>
                    </div>
                    <Card className="rounded-lg">
                        <CardHeader>
                            <CardTitle>Conversation</CardTitle>
                            <CardDescription>Customer, AI, tool calls, tool results, and staff actions in chronological order.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="max-h-[min(56vh,680px)] space-y-3 overflow-y-auto rounded-md border bg-muted/20 p-3">
                                {timeline.timeline.map((entry, index) => (
                                    <TimelineBubble key={`${entry.occurred_at}-${index}`} entry={entry} />
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            )}
        </div>
    );
}

function TicketActionState({ ticket, currentUserId }) {
    if (isClosedTicket(ticket.status)) {
        return <p className="text-sm text-muted-foreground">This ticket is closed.</p>;
    }
    if (ticket.status !== 'escalated' && !ticketTakenByCurrentUser(ticket, currentUserId)) {
        return <p className="text-sm text-muted-foreground">Customer replies and tools are available after the ticket is escalated and taken.</p>;
    }
    if (ticket.assigned_agent_id && ticket.assigned_agent_id !== currentUserId) {
        return <p className="text-sm text-muted-foreground">This ticket is assigned to another user.</p>;
    }
    return <p className="text-sm text-muted-foreground">Take this ticket before replying to the customer or running tools.</p>;
}

function ToolExecutor({
    tools,
    groupedTools,
    selectedTool,
    selectedToolName,
    setSelectedToolName,
    toolArgs,
    setToolArgs,
    toolSearch,
    setToolSearch,
    toolOpen,
    setToolOpen,
    toolError,
    action,
    onRun,
}) {
    return (
        <Popover open={toolOpen} onOpenChange={setToolOpen}>
            <PopoverTrigger asChild>
                <Button disabled={!tools.length}>
                    <Wrench className="h-4 w-4" />
                    {selectedToolName ? formatToolName(selectedToolName) : 'Select tool'}
                    <ChevronsUpDown className="h-3 w-3 opacity-70" />
                </Button>
            </PopoverTrigger>
            <PopoverContent align="start" className="w-[min(520px,calc(100vw-2rem))]">
                {toolError && <div className="mb-3 rounded-md bg-destructive/10 p-2 text-sm text-destructive">{toolError}</div>}
                <Command>
                    <CommandInput value={toolSearch} onValueChange={setToolSearch} placeholder="Search tools..." />
                    <CommandList>
                        {Object.keys(groupedTools).length === 0 && <CommandEmpty>No tools found.</CommandEmpty>}
                        {Object.entries(groupedTools).map(([scope, scopeTools]) => (
                            <CommandGroup key={scope} heading={scope}>
                                {scopeTools.map((tool) => (
                                    <CommandItem key={tool.name} active={tool.name === selectedToolName} onClick={() => setSelectedToolName(tool.name)}>
                                        <span>{formatToolName(tool.name)}</span>
                                        {tool.name === selectedToolName && <Check className="h-4 w-4" />}
                                    </CommandItem>
                                ))}
                            </CommandGroup>
                        ))}
                    </CommandList>
                </Command>
                {selectedTool && (
                    <div className="mt-4 space-y-3 border-t pt-3">
                        {selectedTool.description && <p className="text-sm text-muted-foreground">{selectedTool.description}</p>}
                        <SchemaFields schema={selectedTool.input_schema} value={toolArgs} onChange={setToolArgs} />
                        <div className="flex justify-end gap-2">
                            <Button disabled={Boolean(action)} onClick={onRun}>
                                {action === 'tool' ? <Spinner /> : <Wrench className="h-4 w-4" />}
                                Run tool
                            </Button>
                            <Button variant="outline" onClick={() => setToolOpen(false)}>Cancel</Button>
                        </div>
                    </div>
                )}
            </PopoverContent>
        </Popover>
    );
}

function SchemaFields({ schema, value, onChange }) {
    const properties = schema?.properties || {};
    const required = new Set(schema?.required || []);
    const entries = Object.entries(properties);
    if (entries.length === 0) {
        return <p className="rounded-md bg-muted p-2 text-xs text-muted-foreground">No parameters required.</p>;
    }
    return (
        <div className="grid gap-3">
            {entries.map(([name, config]) => (
                <div key={name} className="space-y-1">
                    <Label>{titleCase(name)}{required.has(name) ? ' *' : ''}</Label>
                    {Array.isArray(config.enum) ? (
                        <SelectMenu
                            value={value[name] ?? ''}
                            placeholder="Select..."
                            options={config.enum.map((item) => ({ value: item, label: titleCase(item) }))}
                            onChange={(next) => onChange({ ...value, [name]: next })}
                        />
                    ) : config.type === 'boolean' ? (
                        <SelectMenu
                            value={String(value[name] ?? false)}
                            options={[
                                { value: 'false', label: 'False' },
                                { value: 'true', label: 'True' },
                            ]}
                            onChange={(next) => onChange({ ...value, [name]: next === 'true' })}
                        />
                    ) : config.type === 'number' || config.type === 'integer' ? (
                        <Input type="number" value={value[name] ?? ''} onChange={(event) => onChange({ ...value, [name]: event.target.value === '' ? '' : Number(event.target.value) })} placeholder={config.description || name} />
                    ) : (
                        <Textarea rows={name.includes('reason') || name.includes('content') ? 3 : 2} value={value[name] ?? ''} onChange={(event) => onChange({ ...value, [name]: event.target.value })} placeholder={config.description || name} />
                    )}
                </div>
            ))}
        </div>
    );
}

function TimelineBubble({ entry }) {
    const role = entry.data?.author_role;
    const isCustomer = role === 'customer';
    const isTool = role === 'tool' || entry.entry_type === 'tool_call' || entry.data?.ai_tool_name;
    const align = isCustomer ? 'justify-end' : 'justify-start';
    const isAction = entry.entry_type === 'audit' && !isTool;
    const tone = isCustomer
        ? 'bg-primary text-primary-foreground'
        : isTool
            ? 'border border-sky-200 bg-sky-50 text-sky-950'
            : isAction
                ? 'border border-emerald-200 bg-emerald-50 text-emerald-950'
                : 'border bg-card';
    const result = entry.data?.result || entry.data?.after?.result || (isAction ? entry.data?.after : null);
    const args = entry.data?.arguments || entry.data?.after?.arguments;
    const summary = entry.data?.tool_name || entry.data?.ai_tool_name
        ? formatToolName(entry.data.tool_name || entry.data.ai_tool_name)
        : isAction
            ? formatActionName(entry.data?.action || entry.summary)
            : entry.summary;
    const status = displayTicketStatus(entry.data?.status);

    return (
        <div className={`flex ${align}`}>
            <div className={`max-w-[86%] rounded-lg px-4 py-3 text-sm shadow-sm ${tone}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-medium">{summary}</p>
                    <span className={isCustomer ? 'text-xs text-primary-foreground/70' : 'text-xs text-muted-foreground'}>{formatDate(entry.occurred_at)}</span>
                </div>
                {status && status !== 'unknown' && <p className="mt-1 text-xs opacity-75">Status: {titleCase(status)}</p>}
                {entry.data?.content && <p className="mt-2 whitespace-pre-wrap">{entry.data.content}</p>}
                {entry.data?.description && <p className="mt-2 whitespace-pre-wrap">{entry.data.description}</p>}
                {hasVisibleData(args) && <ExpandableData label="Arguments" value={args} />}
                {hasVisibleData(result) && <ExpandableData label="Result" value={result} />}
                {entry.data?.reason && <p className="mt-2 whitespace-pre-wrap text-xs">Reason: {entry.data.reason}</p>}
            </div>
        </div>
    );
}

function ExpandableData({ label, value }) {
    return (
        <details className="group mt-2 overflow-hidden rounded-md border bg-background/90">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-2 border-b px-3 py-2 text-xs font-semibold text-foreground">
                {label}
                <ChevronDown className="h-3 w-3 transition-transform group-open:rotate-180" />
            </summary>
            <div className="max-h-64 overflow-auto p-3 text-xs">
                <FormattedValue value={value} />
            </div>
        </details>
    );
}

function FormattedValue({ value }) {
    if (value === null || value === undefined || value === '') {
        return <p className="text-muted-foreground">None</p>;
    }
    if (Array.isArray(value)) {
        return (
            <ul className="grid gap-2">
                {value.map((item, index) => <li key={index} className="rounded-md bg-muted/60 p-2">{formatValue(item)}</li>)}
            </ul>
        );
    }
    if (typeof value === 'object') {
        return (
            <dl className="grid gap-2">
                {Object.entries(value).map(([key, item]) => (
                    <div key={key} className="rounded-md bg-muted/60 p-2">
                        <dt className="font-semibold text-foreground">{titleCase(key)}</dt>
                        <dd className="whitespace-pre-wrap text-muted-foreground">{formatValue(item)}</dd>
                    </div>
                ))}
            </dl>
        );
    }
    return <p className="whitespace-pre-wrap">{String(value)}</p>;
}

function isClosedTicket(status) {
    return ['closed', 'resolved'].includes(status);
}

function ticketTakenByCurrentUser(ticket, currentUserId) {
    return ticket?.assigned_agent_id != null && ticket.assigned_agent_id === currentUserId;
}

function formatValue(value) {
    if (value === null || value === undefined || value === '') return 'None';
    if (Array.isArray(value)) return value.map(formatValue).join(', ');
    if (typeof value === 'object') {
        return Object.entries(value)
            .map(([key, item]) => `${titleCase(key)}: ${formatValue(item)}`)
            .join('\n');
    }
    return String(value);
}

function groupTools(tools, search) {
    const query = search.trim().toLowerCase();
    return tools
        .filter((tool) => !query || tool.name.toLowerCase().includes(query) || tool.description?.toLowerCase().includes(query))
        .reduce((groups, tool) => {
            const scope = toolCategory(tool.name);
            return { ...groups, [scope]: [...(groups[scope] || []), tool] };
        }, {});
}
