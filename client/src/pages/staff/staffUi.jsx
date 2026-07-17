import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { titleCase } from '@/lib/format';
import { displayTicketStatus } from '@/lib/display';
import { cn } from '@/lib/utils';

const tones = {
    gray: 'border border-slate-200 bg-slate-100 text-slate-700',
    red: 'border border-rose-200 bg-rose-50 text-rose-700',
    amber: 'border border-amber-200 bg-amber-50 text-amber-800',
    green: 'border border-emerald-200 bg-emerald-50 text-emerald-700',
    blue: 'border border-sky-200 bg-sky-50 text-sky-700',
};

export function PageHeader({ title, description, action }) {
    return (
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
            <div>
                <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
                <p className="text-sm text-muted-foreground">{description}</p>
            </div>
            {action}
        </div>
    );
}

export function DetailHeader({ backTo, title, description, action }) {
    return (
        <div className="mb-4 grid gap-3 md:grid-cols-[auto_minmax(0,1fr)_auto] md:items-start">
            {backTo && (
                <ButtonLink to={backTo} />
            )}
            <div className="min-w-0">
                <h1 className="truncate text-2xl font-semibold tracking-tight">{title}</h1>
                {description && <p className="truncate text-sm text-muted-foreground">{description}</p>}
            </div>
            {action}
        </div>
    );
}

function ButtonLink({ to }) {
    return (
        <Link
            to={to}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border bg-background text-sm shadow-sm transition-colors hover:bg-muted"
            aria-label="Back"
        >
            <ArrowLeft className="h-4 w-4" />
        </Link>
    );
}

export function Badge({ children, tone = 'gray' }) {
    return (
        <span className={cn('inline-flex items-center rounded-md px-2 py-1 text-xs font-medium', tones[tone] || tones.gray)}>
            {children}
        </span>
    );
}

export function StatusPill({ value }) {
    const displayValue = displayTicketStatus(value === 'resolved' ? 'closed' : value);
    const tone = displayValue === 'closed' || displayValue === 'completed' || displayValue === 'active'
        ? 'green'
        : displayValue === 'escalated' || displayValue === 'urgent' || displayValue === 'emergency'
            ? 'red'
            : displayValue === 'open' || displayValue === 'created' || displayValue === 'in_progress'
                ? 'amber'
                : 'gray';
    return <Badge tone={tone}>{titleCase(displayValue)}</Badge>;
}

export function EmptyState({ label }) {
    return (
        <div className="rounded-md border border-dashed bg-background p-6 text-center text-sm text-muted-foreground">
            {label}
        </div>
    );
}
