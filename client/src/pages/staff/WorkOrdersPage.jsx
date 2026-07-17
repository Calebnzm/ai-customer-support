import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listWorkOrders } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { supportEventsUrl } from '@/lib/events';
import { errorMessage, formatDate, titleCase } from '@/lib/format';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { SelectMenu } from '@/components/ui/select-menu';
import { Spinner } from '@/components/ui/spinner';
import { EmptyState, PageHeader, StatusPill } from './staffUi';
import { Activity, RefreshCw } from 'lucide-react';

const ACTIVE_MY_STATUSES = ['in_progress', 'created'];
const ALL_STATUSES = ['created', 'in_progress', 'completed', 'cancelled'];

export default function WorkOrdersPage({ initialView = 'queue' }) {
    const { user } = useAuth();
    const [orders, setOrders] = useState([]);
    const [view, setView] = useState(initialView);
    const [statusFilter, setStatusFilter] = useState('created');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const loadOrders = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            if (view === 'mine') {
                const pages = await Promise.all(
                    ACTIVE_MY_STATUSES.map((status) =>
                        listWorkOrders({ page_size: 100, status, assignee_id: user?.id })
                    )
                );
                setOrders(sortByCreated(mergeItems(pages)));
            } else {
                const params = { page_size: 100 };
                params.status = view === 'queue' ? 'created' : statusFilter;
                const res = await listWorkOrders(params);
                setOrders(res.data.items);
            }
        } catch (err) {
            setError(errorMessage(err, 'Could not load work orders.'));
        } finally {
            setLoading(false);
        }
    }, [view, statusFilter, user?.id]);

    useEffect(() => {
        loadOrders();
    }, [loadOrders]);

    useEffect(() => {
        const url = supportEventsUrl();
        if (!url) return undefined;
        const socket = new WebSocket(url);
        socket.onmessage = (event) => {
            const message = JSON.parse(event.data);
            if (message.type === 'work_order_updated') {
                loadOrders();
            }
        };
        return () => socket.close();
    }, [loadOrders]);

    useEffect(() => {
        setView(initialView);
    }, [initialView]);

    const description = view === 'mine'
        ? 'Work orders assigned to you.'
        : view === 'queue'
            ? 'Unclaimed technician work waiting for assignment.'
            : 'Filter and inspect technician work orders.';
    const countLabel = view === 'mine'
        ? `${orders.length} assigned active work orders`
        : view === 'queue'
            ? `${orders.length} created work orders`
            : `${orders.length} ${titleCase(statusFilter)} work orders`;

    return (
        <div className="flex h-full min-h-0 flex-col p-4 md:p-6">
            <PageHeader
                title="Work Orders"
                description={description}
                action={<Button variant="outline" disabled={loading} onClick={loadOrders}>{loading ? <Spinner /> : <RefreshCw className="h-4 w-4" />}Refresh</Button>}
            />
            {error && <div className="mb-4 rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}
            <Card className="flex min-h-0 flex-1 flex-col rounded-lg">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b p-3">
                    <p className="text-sm text-muted-foreground">{loading ? 'Loading...' : countLabel}</p>
                    <div className="flex flex-wrap items-center gap-2">
                        <SegmentedButton active={view === 'queue'} onClick={() => setView('queue')}>Queue</SegmentedButton>
                        <SegmentedButton active={view === 'mine'} onClick={() => setView('mine')}>My Work</SegmentedButton>
                        <SegmentedButton active={view === 'all'} onClick={() => setView('all')}>All</SegmentedButton>
                        {view === 'all' && (
                            <div className="flex min-w-56 items-center gap-2">
                                <span className="text-xs text-muted-foreground">Filter</span>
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
                    {orders.length === 0 && <EmptyState label="No work orders found." />}
                    {orders.map((order) => (
                        <Link
                            key={order.id}
                            to={`/staff/work-orders/${order.id}`}
                            className="grid gap-3 rounded-md border bg-background p-4 transition-colors hover:bg-muted md:grid-cols-[170px_minmax(0,1fr)_minmax(180px,260px)_130px]"
                        >
                            <div>
                                <p className="text-sm font-semibold">{order.work_order_number}</p>
                                <p className="text-xs text-muted-foreground">{formatDate(order.created_at)}</p>
                            </div>
                            <div className="min-w-0">
                                <p className="text-sm text-muted-foreground">{titleCase(order.work_type)} · account {order.account_code || order.account_id}</p>
                                <p className="text-xs text-muted-foreground">{titleCase(order.priority)}</p>
                            </div>
                            <AnomalyPreview diagnostic={order.latest_diagnostic} />
                            <div className="md:justify-self-end"><StatusPill value={order.status} /></div>
                        </Link>
                    ))}
                </CardContent>
            </Card>
        </div>
    );
}

function AnomalyPreview({ diagnostic }) {
    if (!diagnostic) {
        return <p className="text-sm text-muted-foreground">No diagnostics</p>;
    }
    const findings = diagnostic.findings || [];
    if (findings.length === 0) {
        return (
            <div className="flex min-w-0 items-center gap-2 text-sm text-emerald-700">
                <Activity className="h-4 w-4 shrink-0" />
                <span className="truncate">No anomalies detected</span>
            </div>
        );
    }
    return (
        <div className="flex min-w-0 items-start gap-2 text-sm text-amber-700">
            <Activity className="mt-0.5 h-4 w-4 shrink-0" />
            <div className="min-w-0">
                <p className="font-medium">{findings.length} diagnostic {findings.length === 1 ? 'anomaly' : 'anomalies'}</p>
                <p className="truncate text-xs">{findings[0].anomaly_message}</p>
            </div>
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
