import { Check, ChevronDown } from 'lucide-react';
import { DropdownMenu as DropdownMenuPrimitive } from 'radix-ui';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function SelectMenu({ value, options, onChange, placeholder = 'Select...', disabled = false, className }) {
    const current = options.find((option) => option.value === value);
    return (
        <DropdownMenuPrimitive.Root>
            <DropdownMenuPrimitive.Trigger asChild disabled={disabled}>
                <Button variant="outline" className={cn('w-full justify-between bg-background text-foreground hover:bg-muted', className)} disabled={disabled}>
                    <span className="truncate">{current?.label || placeholder}</span>
                    <ChevronDown className="h-4 w-4 opacity-70" />
                </Button>
            </DropdownMenuPrimitive.Trigger>
            <DropdownMenuPrimitive.Portal>
                <DropdownMenuPrimitive.Content
                    align="start"
                    sideOffset={6}
                    className="z-50 min-w-[var(--radix-dropdown-menu-trigger-width)] rounded-lg border bg-popover p-1 text-popover-foreground shadow-md"
                >
                    {options.map((option) => (
                        <DropdownMenuPrimitive.Item
                            key={option.value}
                            className="flex cursor-pointer items-center justify-between gap-2 rounded-md px-2 py-2 text-sm outline-none hover:bg-muted"
                            onSelect={() => onChange(option.value)}
                        >
                            <span>{option.label}</span>
                            {option.value === value && <Check className="h-4 w-4" />}
                        </DropdownMenuPrimitive.Item>
                    ))}
                </DropdownMenuPrimitive.Content>
            </DropdownMenuPrimitive.Portal>
        </DropdownMenuPrimitive.Root>
    );
}
