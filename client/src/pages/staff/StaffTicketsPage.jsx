import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listTickets } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { supportEventsUrl } from '@/lib/events';
import { errorMessage, formatDate, titleCase } from '@/lib/format';
import { displayTicketStatus } from '@/lib/display';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { SelectMenu } from '@/components/ui/select-menu';
import { Spinner } from '@/components/ui/spinner';
import { Badge, EmptyState, PageHeader, StatusPill } from './staffUi';
import { RefreshCw } from 'lucide-react';

const ACTIVE_MY_STATUSES = ['open', 'escalated'];
const ALL_STATUSES = ['escalated', 'open', 'closed'];

export default function StaffTicketsPage({ initialView = 'queue' }) {
    const { user } = useAuth();
    const [tickets, setTickets] = useState([]);
    const [view, setView] = useState(initialView);
    const [statusFilter, setStatusFilter] = useState('escalated');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const loadTickets = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            if (view === 'mine') {
                const pages = await Promise.all(
                    ACTIVE_MY_STATUSES.map((status) =>
                        listTickets({ page_size: 100, status, assignee_id: user?.id })
                    )
                );
                setTickets(sortByCreated(mergeItems(pages)));
            } else {
                const params = { page_size: 100 };
                if (view === 'queue') {
                    params.status = 'escalated';
                } else {
                    params.status = statusFilter;
                }
                const res = await listTickets(params);
                setTickets(res.data.items);
            }
        } catch (err) {
            setError(errorMessage(err, 'Could not load tickets.'));
        } finally {
            setLoading(false);
        }
    }, [view, statusFilter, user?.id]);

    useEffect(() => {
        loadTickets();
    }, [loadTickets]);

    useEffect(() => {
        const url = supportEventsUrl();
        if (!url) return undefined;
        const socket = new WebSocket(url);
        socket.onmessage = (event) => {
            const message = JSON.parse(event.data);
            if (message.type === 'ticket_updated' || message.type === 'ticket_message') {
                loadTickets();
            }
        };
        return () => socket.close();
    }, [loadTickets]);

    useEffect(() => {
        setView(initialView);
    }, [initialView]);

    const description = view === 'mine'
        ? 'Tickets assigned to you for customer follow-up.'
        : view === 'queue'
            ? 'Unclaimed escalated tickets waiting for a human agent.'
            : 'Filter and inspect all support tickets.';
    const countLabel = view === 'mine'
        ? `${tickets.length} assigned active tickets`
        : view === 'queue'
            ? `${tickets.length} escalated tickets`
            : `${tickets.length} ${titleCase(displayTicketStatus(statusFilter))} tickets`;

    return (
        <div className="flex h-full min-h-0 flex-col p-4 md:p-6">
            <PageHeader
                title="Tickets"
                description={description}
                action={<Button variant="outline" disabled={loading} onClick={loadTickets}>{loading ? <Spinner /> : <RefreshCw className="h-4 w-4" />}Refresh</Button>}
            />
            {error && <div className="mb-4 rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}
            <Card className="flex min-h-0 flex-1 flex-col rounded-lg">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b p-3">
                    <p className="text-sm text-muted-foreground">{loading ? 'Loading...' : countLabel}</p>
                    <div className="flex flex-wrap items-center gap-2">
                        <SegmentedButton active={view === 'queue'} onClick={() => setView('queue')}>Queue</SegmentedButton>
                        <SegmentedButton active={view === 'mine'} onClick={() => setView('mine')}>My Tickets</SegmentedButton>
                        <SegmentedButton active={view === 'all'} onClick={() => setView('all')}>All</SegmentedButton>
                        {view === 'all' && (
                            <div className="flex min-w-56 items-center gap-2">
                                <Label className="text-xs text-muted-foreground">Filter</Label>
                                <SelectMenu
                                    value={statusFilter}
                                    className="h-9 flex-1"
                                    options={ALL_STATUSES.map((status) => ({ value: status, label: titleCase(status) }))}
                                    onChange={setStatusFilter}
                                />
                            </div>
                        )}
                    </div>
                </div>
                <CardContent className="min-h-0 flex-1 space-y-2 overflow-y-auto">
                    {tickets.length === 0 && <EmptyState label="No tickets found." />}
                    {tickets.map((ticket) => (
                        <Link
                            key={ticket.id}
                            to={`/staff/tickets/${ticket.id}`}
                            className="grid gap-3 rounded-md border bg-background p-4 transition-colors hover:bg-muted md:grid-cols-[150px_minmax(0,1fr)_150px_130px]"
                        >
                            <div>
                                <p className="text-sm font-semibold">{ticket.ticket_number}</p>
                                <p className="text-xs text-muted-foreground">{formatDate(ticket.created_at)}</p>
                            </div>
                            <div className="min-w-0">
                                <p className="truncate text-sm font-medium">{ticket.subject}</p>
                                <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{ticket.description}</p>
                            </div>
                            <div className="flex flex-wrap items-start gap-2">
                                <Badge tone={ticket.priority === 'critical' || ticket.priority === 'high' ? 'red' : 'amber'}>{titleCase(ticket.priority)}</Badge>
                                <Badge>{titleCase(ticket.category)}</Badge>
                            </div>
                            <div className="md:justify-self-end">
                                <StatusPill value={ticket.status} />
                            </div>
                        </Link>
                    ))}
                </CardContent>
            </Card>
        </div>
    );
}

function SegmentedButton({ active, children, onClick }) {
    return (
        <Button type="button" variant={active ? 'default' : 'outline'} size="sm" onClick={onClick}>
            {children}
        </Button>
    );
}

function mergeItems(responses) {
    const byId = new Map();
    for (const response of responses) {
        for (const item of response.data.items) {
            byId.set(item.id, item);
        }
    }
    return [...byId.values()];
}

function sortByCreated(items) {
    return [...items].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}
