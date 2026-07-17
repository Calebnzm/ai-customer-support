import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { cancelWorkOrder, completeWorkOrder, getWorkOrder, runWorkOrderDiagnostics, takeWorkOrder } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { errorMessage, formatDate, titleCase } from '@/lib/format';
import { supportEventsUrl } from '@/lib/events';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Spinner } from '@/components/ui/spinner';
import { toast } from '@/components/ui/sonner';
import { Badge, DetailHeader, EmptyState, StatusPill } from './staffUi';
import { Activity, CheckCircle2, ClipboardList, RefreshCw, UserCheck, UserRound, XCircle } from 'lucide-react';

export default function WorkOrderDetailPage() {
    const { workOrderId } = useParams();
    const { user } = useAuth();
    const [detail, setDetail] = useState(null);
    const [dialog, setDialog] = useState(null);
    const [completion, setCompletion] = useState('');
    const [cancelReason, setCancelReason] = useState('');
    const [error, setError] = useState('');
    const [actionError, setActionError] = useState('');
    const [loading, setLoading] = useState(false);
    const [action, setAction] = useState('');

    const loadDetail = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const res = await getWorkOrder(workOrderId);
            setDetail(res.data);
        } catch (err) {
            const message = errorMessage(err, 'Could not load work order.');
            setError(message);
            toast.error('Load failed.');
        } finally {
            setLoading(false);
        }
    }, [workOrderId]);

    useEffect(() => {
        loadDetail();
    }, [loadDetail]);

    useEffect(() => {
        const url = supportEventsUrl();
        if (!url) return undefined;
        const socket = new WebSocket(url);
        socket.onmessage = (event) => {
            const message = JSON.parse(event.data);
            if (message.type === 'work_order_updated' && String(message.work_order_id) === String(workOrderId)) {
                loadDetail();
            }
        };
        return () => socket.close();
    }, [loadDetail, workOrderId]);

    const runAction = async (name, fn, success) => {
        setAction(name);
        setActionError('');
        try {
            toast.loading(`${success}...`);
            await fn();
            await loadDetail();
            setDialog(null);
            toast.success(success);
        } catch (err) {
            const message = errorMessage(err, 'Action failed.');
            setActionError(message);
            toast.error('Action failed.');
        } finally {
            setAction('');
        }
    };

    const handleRunDiagnostics = () => runAction(
        'diagnostics',
        () => runWorkOrderDiagnostics(detail.id),
        'Diagnostics refreshed',
    );
    const takenByMe = detail?.assigned_agent_id != null && detail.assigned_agent_id === user?.id;
    const canTake = detail?.status === 'created' && detail.assigned_agent_id == null;
    const canCompleteOrCancel = detail?.status === 'in_progress' && takenByMe;

    return (
        <div className="mx-auto flex h-full min-h-0 max-w-6xl flex-col overflow-hidden p-4 md:p-6">
            <DetailHeader
                backTo="/staff/work-orders"
                title={detail?.work_order_number || 'Work Order Detail'}
                description={detail ? `${titleCase(detail.work_type)} for ${detail.account_code || `account ${detail.account_id}`}` : 'Inspect and update technician work.'}
            />
            {error && <div className="mb-4 rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}
            {loading && !detail && <EmptyState label="Loading work order..." />}
            {detail && (
                <div className="min-h-0 flex-1 space-y-4 overflow-y-auto">
                    <Card className="rounded-lg">
                        <CardHeader>
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div>
                                    <CardTitle>Requirements</CardTitle>
                                    <CardDescription>Created {formatDate(detail.created_at)}</CardDescription>
                                </div>
                                <StatusPill value={detail.status} />
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex flex-wrap items-center gap-2">
                                <Badge tone={detail.priority === 'emergency' ? 'red' : 'amber'}>{titleCase(detail.priority)}</Badge>
                                <Badge>{titleCase(detail.work_type)}</Badge>
                                <CustomerDetails detail={detail} />
                            </div>
                            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                                <Info label="Work order" value={detail.work_order_number} />
                                <Info label="Status" value={titleCase(detail.status)} />
                                <Info label="Priority" value={titleCase(detail.priority)} />
                                <Info label="Type" value={titleCase(detail.work_type)} />
                            </div>
                            <WorkDetails detail={detail} />
                            {actionError && <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">{actionError}</div>}
                            <div className="flex flex-wrap gap-2 border-t pt-4">
                                {canTake && (
                                    <Button disabled={Boolean(action)} onClick={() => runAction('take', () => takeWorkOrder(detail.id, 'Taken from console.'), 'Work order taken')}>
                                        {action === 'take' ? <Spinner /> : <UserCheck className="h-4 w-4" />}
                                        Take work order
                                    </Button>
                                )}
                                {canCompleteOrCancel && (
                                    <>
                                        <WorkOrderDialog
                                            open={dialog === 'complete'}
                                            setOpen={(open) => setDialog(open ? 'complete' : null)}
                                            trigger="Complete"
                                            title="Complete work order"
                                            description="Add the completion summary before closing the technician work."
                                            label="Completion summary"
                                            value={completion}
                                            setValue={setCompletion}
                                            minLength={8}
                                            loading={action === 'complete'}
                                            disabled={Boolean(action)}
                                            icon={CheckCircle2}
                                            onSubmit={() => runAction('complete', async () => {
                                                await completeWorkOrder(detail.id, completion);
                                                setCompletion('');
                                            }, 'Work order completed')}
                                        />
                                        <WorkOrderDialog
                                            open={dialog === 'cancel'}
                                            setOpen={(open) => setDialog(open ? 'cancel' : null)}
                                            trigger="Cancel"
                                            title="Cancel work order"
                                            description="Add the cancellation reason before closing the work order."
                                            label="Cancel reason"
                                            value={cancelReason}
                                            setValue={setCancelReason}
                                            minLength={4}
                                            loading={action === 'cancel'}
                                            disabled={Boolean(action)}
                                            icon={XCircle}
                                            destructive
                                            onSubmit={() => runAction('cancel', async () => {
                                                await cancelWorkOrder(detail.id, cancelReason);
                                                setCancelReason('');
                                            }, 'Work order cancelled')}
                                        />
                                    </>
                                )}
                                {!canTake && !canCompleteOrCancel && <WorkOrderActionState detail={detail} currentUserId={user?.id} />}
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="rounded-lg">
                        <CardHeader>
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div>
                                    <CardTitle>Diagnostics</CardTitle>
                                    <CardDescription>Latest router diagnostics linked to this work order's support session.</CardDescription>
                                </div>
                                <Button variant="outline" disabled={Boolean(action)} onClick={handleRunDiagnostics}>
                                    {action === 'diagnostics' ? <Spinner /> : <RefreshCw className="h-4 w-4" />}
                                    Run diagnostics
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <DiagnosticsPanel diagnostic={detail.latest_diagnostic} />
                        </CardContent>
                    </Card>
                </div>
            )}
        </div>
    );
}

function WorkOrderActionState({ detail, currentUserId }) {
    if (detail.status === 'completed') {
        return (
            <OutcomeMessage
                icon={CheckCircle2}
                tone="emerald"
                label="Completion summary"
                value={detail.completion_summary || 'No completion summary was recorded.'}
            />
        );
    }
    if (detail.status === 'cancelled') {
        return (
            <OutcomeMessage
                icon={XCircle}
                tone="red"
                label="Cancellation reason"
                value={detail.cancel_reason || 'No cancellation reason was recorded.'}
            />
        );
    }
    if (detail.assigned_agent_id && detail.assigned_agent_id !== currentUserId) {
        return <p className="text-sm text-muted-foreground">This work order is assigned to another user.</p>;
    }
    return <p className="text-sm text-muted-foreground">Take this work order before completing or cancelling it.</p>;
}

function OutcomeMessage({ icon, tone, label, value }) {
    const IconComponent = icon;
    const className = tone === 'red'
        ? 'border-red-200 bg-red-50 text-red-900'
        : 'border-emerald-200 bg-emerald-50 text-emerald-900';
    return (
        <div className={`flex w-full gap-3 rounded-md border p-3 ${className}`}>
            <IconComponent className="mt-0.5 h-4 w-4 shrink-0" />
            <div className="min-w-0">
                <p className="text-sm font-semibold">{label}</p>
                <p className="mt-1 whitespace-pre-wrap break-words text-sm">{value}</p>
            </div>
        </div>
    );
}

function DiagnosticsPanel({ diagnostic }) {
    if (!diagnostic) {
        return <EmptyState label="No diagnostics have been captured for this work order yet." />;
    }
    const summary = diagnostic.summary_json || {};
    const findings = diagnostic.findings || [];
    return (
        <div className="grid gap-3 md:grid-cols-[220px_minmax(0,1fr)]">
            <div className="rounded-md border bg-background p-3">
                <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-md bg-sky-500/10 text-sky-700">
                    <Activity className="h-5 w-5" />
                </div>
                <p className="text-sm font-medium">Diagnostic run #{diagnostic.id}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                    Completed {diagnostic.completed_at ? formatDate(diagnostic.completed_at) : 'not yet'}
                </p>
            </div>
            <div className="rounded-md border bg-muted/20 p-3">
                <dl className="grid gap-2 text-sm md:grid-cols-3">
                    <Info label="Symptom" value={summary.symptom || 'Unknown'} />
                    <Info label="Anomalies" value={summary.anomaly_count ?? findings.length} />
                    <Info label="Device" value={diagnostic.device_id || 'Not linked'} />
                </dl>
                {findings.length === 0 ? (
                    <div className="mt-3 rounded-md border bg-emerald-50 p-3 text-sm text-emerald-800">
                        No diagnostic anomalies were detected in the latest run.
                    </div>
                ) : (
                    <div className="mt-3 grid gap-3">
                        {findings.map((finding) => (
                            <div key={finding.id || finding.sequence_number} className="rounded-md border bg-background p-3">
                                <p className="text-xs font-medium text-muted-foreground">
                                    Anomaly {finding.sequence_number}
                                </p>
                                <p className="mt-2 whitespace-pre-wrap break-words text-sm">{finding.anomaly_message}</p>
                            </div>
                        ))}
                    </div>
                )}
                {Array.isArray(summary.recommendations) && summary.recommendations.length > 0 && (
                    <div className="mt-3 rounded-md bg-background p-3">
                        <p className="text-xs font-medium text-muted-foreground">Recommendations</p>
                        <ul className="mt-2 list-disc space-y-1 pl-4 text-sm">
                            {summary.recommendations.map((item, index) => <li key={index}>{item}</li>)}
                        </ul>
                    </div>
                )}
            </div>
        </div>
    );
}

function Info({ label, value }) {
    return (
        <div className="rounded-md border bg-background p-3">
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className="mt-1 whitespace-pre-wrap break-words text-sm font-medium">{value}</p>
        </div>
    );
}

function WorkDetails({ detail }) {
    const details = detail.work_details || extractInitialWorkDetails(detail.internal_notes);
    return (
        <div className="rounded-md border bg-muted/30 p-4">
            <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-md bg-background text-muted-foreground">
                    <ClipboardList className="h-4 w-4" />
                </div>
                <div>
                    <p className="text-sm font-semibold">Work to be done</p>
                    <p className="text-xs text-muted-foreground">Field instructions for the assigned technician.</p>
                </div>
            </div>
            <p className="mt-3 whitespace-pre-wrap break-words text-sm">
                {details || 'No work details were recorded for this order.'}
            </p>
        </div>
    );
}

function extractInitialWorkDetails(notes) {
    if (!notes) return '';
    const firstLine = String(notes).trim().split('\n')[0]?.trim() || '';
    if (firstLine.startsWith('[') && firstLine.includes('] ')) {
        return firstLine.split('] ').slice(1).join('] ').trim();
    }
    return firstLine;
}

function CustomerDetails({ detail }) {
    return (
        <Popover>
            <PopoverTrigger asChild>
                <Button type="button" variant="outline" size="sm">
                    <UserRound className="h-4 w-4" />
                    Customer details
                </Button>
            </PopoverTrigger>
            <PopoverContent align="start" className="w-[min(420px,calc(100vw-2rem))]">
                <div className="grid gap-3 sm:grid-cols-2">
                    <Info label="Account" value={detail.account_code || detail.account_id} />
                    <Info label="Customer" value={detail.customer_name || 'Not set'} />
                    <Info label="Email" value={detail.customer_email || 'Not set'} />
                    <Info label="Phone" value={detail.customer_phone || 'Not set'} />
                    <div className="sm:col-span-2">
                        <Info label="Address" value={detail.account_address || 'Not set'} />
                    </div>
                </div>
            </PopoverContent>
        </Popover>
    );
}

function WorkOrderDialog({
    open,
    setOpen,
    trigger,
    title,
    description,
    label,
    value,
    setValue,
    onSubmit,
    minLength,
    loading,
    disabled,
    icon: Icon,
    destructive = false,
}) {
    const invalid = value.trim().length < minLength;
    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant={destructive ? 'destructive' : 'outline'} disabled={disabled}>
                    {Icon && <Icon className="h-4 w-4" />}
                    {trigger}
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                    <DialogDescription>{description}</DialogDescription>
                </DialogHeader>
                {invalid && value.length > 0 && (
                    <p className="rounded-md bg-destructive/10 p-2 text-sm text-destructive">
                        {label} must be at least {minLength} characters.
                    </p>
                )}
                <div className="space-y-2">
                    <Label>{label}</Label>
                    <Textarea rows={4} value={value} onChange={(event) => setValue(event.target.value)} />
                </div>
                <DialogFooter>
                    <Button variant={destructive ? 'destructive' : 'default'} disabled={loading || invalid} onClick={onSubmit}>
                        {loading ? <Spinner /> : Icon && <Icon className="h-4 w-4" />}
                        Save
                    </Button>
                    <Button variant="outline" onClick={() => setOpen(false)} disabled={loading}>Cancel</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
