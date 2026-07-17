import { createElement, useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listConversations, listTickets, listWorkOrders } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { errorMessage } from '@/lib/format';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Spinner } from '@/components/ui/spinner';
import { PageHeader } from './staffUi';
import { AlertTriangle, Briefcase, ClipboardList, Clock, RefreshCw } from 'lucide-react';

export default function DashboardPage() {
    const { user } = useAuth();
    const [counts, setCounts] = useState({
        myTickets: 0,
        ticketQueue: 0,
        myWorkOrders: 0,
        workQueue: 0,
        staleSessions: 0,
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const load = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const [myOpen, ticketQueue, myWork, workQueue, sessions] = await Promise.all([
                listTickets({ assignee_id: user?.id, status: 'open', page_size: 1 }),
                listTickets({ status: 'escalated', page_size: 1 }),
                listWorkOrders({ assignee_id: user?.id, status: 'in_progress', page_size: 1 }),
                listWorkOrders({ status: 'created', page_size: 1 }),
                listConversations({ limit: 100 }),
            ]);
            setCounts({
                myTickets: myOpen.data.total,
                ticketQueue: ticketQueue.data.total,
                myWorkOrders: myWork.data.total,
                workQueue: workQueue.data.total,
                staleSessions: sessions.data.filter(isStaleSession).length,
            });
        } catch (err) {
            setError(errorMessage(err, 'Could not load dashboard.'));
        } finally {
            setLoading(false);
        }
    }, [user?.id]);

    useEffect(() => {
        load();
    }, [load]);

    return (
        <div className="p-4 md:p-6">
            <PageHeader
                title="Dashboard"
                description="Operational counts for your support queue. Open tickets and work orders from their dedicated pages."
                action={<Button variant="outline" disabled={loading} onClick={load}>{loading ? <Spinner /> : <RefreshCw className="h-4 w-4" />}Refresh</Button>}
            />
            {error && <div className="mb-4 rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
                <Summary to="/staff/tickets" icon={ClipboardList} label="My assigned tickets" value={counts.myTickets} />
                <Summary to="/staff/tickets" icon={Clock} label="Escalated ticket queue" value={counts.ticketQueue} />
                <Summary to="/staff/work-orders" icon={Briefcase} label="My work orders" value={counts.myWorkOrders} />
                <Summary to="/staff/work-orders" icon={Clock} label="Work order queue" value={counts.workQueue} />
                <Summary icon={AlertTriangle} label="Stale sessions" value={counts.staleSessions} />
            </div>
        </div>
    );
}

function Summary({ icon, label, value, to }) {
    const content = (
        <CardContent className="flex items-center gap-3 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary text-primary-foreground">
                {createElement(icon, { className: 'h-5 w-5' })}
            </div>
            <div className="min-w-0">
                <p className="text-2xl font-semibold">{value}</p>
                <p className="text-xs text-muted-foreground">{label}</p>
            </div>
        </CardContent>
    );
    const className = "rounded-lg transition-colors hover:bg-muted";
    return to ? (
        <Card className={className}>
            <Link to={to} className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                {content}
            </Link>
        </Card>
    ) : (
        <Card className="rounded-lg">{content}</Card>
    );
}

function isStaleSession(session) {
    if (session.status === 'closed') return false;
    const last = new Date(session.updated_at || session.created_at).getTime();
    return Number.isFinite(last) && Date.now() - last >= 60 * 60 * 1000;
}
