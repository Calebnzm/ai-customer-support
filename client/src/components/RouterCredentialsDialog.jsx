import { useEffect, useState } from 'react';
import { Router, Save } from 'lucide-react';
import { getRouterDevice, updateRouterCredentials } from '@/lib/api';
import { errorMessage } from '@/lib/format';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { toast } from '@/components/ui/sonner';

const DEFAULT_FORM = {
    management_ip: '192.168.1.1',
    router_username: 'admin',
    router_password: '',
};

export default function RouterCredentialsDialog({ open, onOpenChange, onSaved, reason }) {
    const [form, setForm] = useState(DEFAULT_FORM);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!open) return undefined;
        let cancelled = false;
        setLoading(true);
        setError('');
        getRouterDevice()
            .then((res) => {
                if (cancelled) return;
                const device = res.data || {};
                setForm({
                    management_ip: device.management_ip || DEFAULT_FORM.management_ip,
                    router_username: device.router_username || DEFAULT_FORM.router_username,
                    router_password: '',
                });
            })
            .catch((err) => {
                if (cancelled) return;
                setError(errorMessage(err, 'Could not load router details.'));
                setForm(DEFAULT_FORM);
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });
        return () => {
            cancelled = true;
        };
    }, [open]);

    const setField = (field, value) => {
        setForm((current) => ({ ...current, [field]: value }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setSaving(true);
        setError('');
        try {
            await updateRouterCredentials({
                management_ip: form.management_ip.trim(),
                router_username: form.router_username.trim(),
                router_password: form.router_password,
            });
            toast.success('Router credentials updated.');
            setForm((current) => ({ ...current, router_password: '' }));
            onSaved?.();
            onOpenChange(false);
        } catch (err) {
            const message = errorMessage(err, 'Could not update router credentials.');
            setError(message);
            toast.error('Could not update router credentials.', { description: message });
        } finally {
            setSaving(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-md border bg-muted">
                        <Router className="h-5 w-5" />
                    </div>
                    <DialogTitle>Router Access</DialogTitle>
                    <DialogDescription>
                        {reason || 'Enter the current router admin password to restore remote management.'}
                    </DialogDescription>
                </DialogHeader>

                {error && <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}

                <form id="router-credentials-form" onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                            <Label htmlFor="router-management-ip">Management IP</Label>
                            <Input
                                id="router-management-ip"
                                value={form.management_ip}
                                onChange={(event) => setField('management_ip', event.target.value)}
                                disabled={loading || saving}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="router-username">Username</Label>
                            <Input
                                id="router-username"
                                value={form.router_username}
                                onChange={(event) => setField('router_username', event.target.value)}
                                disabled={loading || saving}
                                required
                            />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="router-password">Router admin password</Label>
                        <Input
                            id="router-password"
                            type="password"
                            value={form.router_password}
                            onChange={(event) => setField('router_password', event.target.value)}
                            disabled={loading || saving}
                            autoComplete="current-password"
                            required
                        />
                    </div>
                </form>

                <DialogFooter className="gap-2 sm:gap-2">
                    <Button type="button" variant="outline" disabled={saving} onClick={() => onOpenChange(false)}>
                        Cancel
                    </Button>
                    <Button type="submit" form="router-credentials-form" disabled={loading || saving || !form.router_password}>
                        {saving ? <Spinner /> : <Save className="h-4 w-4" />}
                        {saving ? 'Saving...' : 'Save'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
