import { Search } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';

function Command({ className, ...props }) {
    return <div className={cn('grid gap-2', className)} {...props} />;
}

function CommandInput({ value, onValueChange, placeholder = 'Search...', className }) {
    return (
        <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
                className={cn('pl-9', className)}
                value={value}
                onChange={(event) => onValueChange(event.target.value)}
                placeholder={placeholder}
            />
        </div>
    );
}

function CommandList({ className, ...props }) {
    return <div className={cn('max-h-64 overflow-y-auto rounded-md border bg-background p-1', className)} {...props} />;
}

function CommandEmpty({ className, ...props }) {
    return <div className={cn('px-3 py-6 text-center text-sm text-muted-foreground', className)} {...props} />;
}

function CommandGroup({ heading, className, children }) {
    return (
        <div className={cn('py-1', className)}>
            {heading && <p className="px-2 py-1 text-xs font-medium text-muted-foreground">{heading}</p>}
            <div className="grid gap-1">{children}</div>
        </div>
    );
}

function CommandItem({ className, active = false, ...props }) {
    return (
        <button
            type="button"
            className={cn(
                'flex w-full items-center justify-between gap-2 rounded-md px-2 py-2 text-left text-sm hover:bg-muted',
                active && 'bg-muted',
                className,
            )}
            {...props}
        />
    );
}

export { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList };
