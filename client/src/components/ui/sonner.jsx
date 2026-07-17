import { useEffect, useState } from 'react';
import { Toast as ToastPrimitive } from 'radix-ui';

import { cn } from '@/lib/utils';

let listeners = [];
let counter = 0;

function emit(toast) {
    const id = ++counter;
    const item = { id, type: 'default', duration: 4500, ...toast };
    listeners.forEach((listener) => listener(item));
    return id;
}

export const toast = {
    message: (title, options = {}) => emit({ title, ...options }),
    success: (title, options = {}) => emit({ title, type: 'success', ...options }),
    error: (title, options = {}) => emit({ title, type: 'error', ...options }),
    loading: (title, options = {}) => emit({ title, type: 'loading', duration: 3000, ...options }),
};

export function Toaster() {
    const [items, setItems] = useState([]);

    useEffect(() => {
        const listener = (item) => {
            setItems((current) => [...current, item]);
            window.setTimeout(() => {
                setItems((current) => current.filter((toastItem) => toastItem.id !== item.id));
            }, item.duration);
        };
        listeners = [...listeners, listener];
        return () => {
            listeners = listeners.filter((current) => current !== listener);
        };
    }, []);

    return (
        <ToastPrimitive.Provider swipeDirection="right">
            {items.map((item) => (
                <ToastPrimitive.Root
                    key={item.id}
                    open
                    className={cn(
                        'grid w-80 gap-1 rounded-lg border bg-background p-4 text-sm shadow-lg',
                        item.type === 'success' && 'border-emerald-300',
                        item.type === 'error' && 'border-destructive',
                    )}
                >
                    <ToastPrimitive.Title className="font-medium">{item.title}</ToastPrimitive.Title>
                    {item.description && item.type !== 'error' && (
                        <ToastPrimitive.Description className="text-muted-foreground">
                            {item.description}
                        </ToastPrimitive.Description>
                    )}
                </ToastPrimitive.Root>
            ))}
            <ToastPrimitive.Viewport className="fixed left-1/2 top-4 z-[100] grid -translate-x-1/2 gap-2 outline-none" />
        </ToastPrimitive.Provider>
    );
}
