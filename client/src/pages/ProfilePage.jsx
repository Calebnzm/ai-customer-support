import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { deactivateMe, updateMe } from '@/lib/api';
import { displayName, errorMessage, titleCase } from '@/lib/format';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Spinner } from '@/components/ui/spinner';
import { toast } from '@/components/ui/sonner';
import RouterCredentialsDialog from '@/components/RouterCredentialsDialog';
import { ArrowLeft, Edit3, LogOut, Router, Save, Trash2, X } from 'lucide-react';

export default function ProfilePage({ staff = false }) {
    const { user, refreshUser, logout } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({
        f_name: user?.f_name || '',
        l_name: user?.l_name || '',
        phone_number: user?.phone_number || '',
        address: user?.address || '',
    });
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);
    const [editing, setEditing] = useState(false);
    const [deactivating, setDeactivating] = useState(false);
    const [routerDialogOpen, setRouterDialogOpen] = useState(false);

    const handleSubmit = async (event) => {
        event.preventDefault();
        setSaving(true);
        setError('');
        try {
            await updateMe(form);
            await refreshUser();
            toast.success('Profile updated.');
            setEditing(false);
        } catch (err) {
            const message = errorMessage(err, 'Could not update profile.');
            setError(message);
            toast.error('Could not update profile.', { description: message });
        } finally {
            setSaving(false);
        }
    };

    const handleDeactivate = async () => {
        setDeactivating(true);
        setError('');
        try {
            await deactivateMe();
            toast.success('Account deactivated.');
            logout();
            navigate('/login');
        } catch (err) {
            const message = errorMessage(err, 'Could not deactivate account.');
            setError(message);
            toast.error('Could not deactivate account.', { description: message });
        } finally {
            setDeactivating(false);
        }
    };

    return (
        <div className="min-h-screen bg-muted/30 px-4 py-6">
            <div className="mx-auto max-w-4xl space-y-4">
                <Button type="button" variant="outline" onClick={() => navigate(staff ? '/staff/dashboard' : '/')}>
                    <ArrowLeft className="h-4 w-4" />
                    Back
                </Button>
                <Card className="rounded-lg">
                    <CardHeader>
                        <CardTitle>{displayName(user)}</CardTitle>
                        <CardDescription>{user?.email} · {titleCase(user?.role)}</CardDescription>
                    </CardHeader>
                    <CardContent className="grid gap-4 md:grid-cols-3">
                        <Info label="Role" value={titleCase(user?.role)} />
                        <Info label="Account" value={user?.account?.account_code || 'Internal staff'} />
                        <Info label="Phone" value={user?.phone_number || 'Not set'} />
                    </CardContent>
                </Card>

                <Card className="rounded-lg">
                    <CardHeader>
                        <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                                <CardTitle>Profile Details</CardTitle>
                                <CardDescription>Fields are locked until Edit is clicked.</CardDescription>
                            </div>
                            <div className="flex gap-2">
                                {!editing && (
                                    <Button type="button" onClick={() => setEditing(true)}>
                                        <Edit3 className="h-4 w-4" />
                                        Edit
                                    </Button>
                                )}
                                {editing && (
                                    <>
                                    <Button type="submit" form="profile-details-form" disabled={saving}>
                                        {saving ? <Spinner /> : <Save className="h-4 w-4" />}
                                        {saving ? 'Saving...' : 'Save changes'}
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => {
                                            setForm({
                                                f_name: user?.f_name || '',
                                                l_name: user?.l_name || '',
                                                phone_number: user?.phone_number || '',
                                                address: user?.address || '',
                                            });
                                            setEditing(false);
                                        }}
                                    >
                                        <X className="h-4 w-4" />
                                        Cancel
                                    </Button>
                                    </>
                                )}
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <form id="profile-details-form" onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
                            {error && <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive md:col-span-2">{error}</div>}
                            <Field label="First name" name="f_name" value={form.f_name} setForm={setForm} disabled={!editing} required />
                            <Field label="Last name" name="l_name" value={form.l_name} setForm={setForm} disabled={!editing} required />
                            <Field label="Phone number" name="phone_number" value={form.phone_number} setForm={setForm} disabled={!editing} required />
                            <Field label="Address" name="address" value={form.address} setForm={setForm} disabled={!editing} />
                        </form>
                    </CardContent>
                </Card>

                {!staff && (
                    <Card className="rounded-lg">
                        <CardHeader>
                            <CardTitle>Router Access</CardTitle>
                            <CardDescription>Update saved router admin credentials for remote support tools.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Button type="button" variant="outline" onClick={() => setRouterDialogOpen(true)}>
                                <Router className="h-4 w-4" />
                                Update router password
                            </Button>
                        </CardContent>
                    </Card>
                )}

                <Card className="rounded-lg">
                    <CardHeader>
                        <CardTitle>Account</CardTitle>
                        <CardDescription>Session and account controls are kept here to avoid duplicates elsewhere.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <Button variant="outline" onClick={logout}>
                            <LogOut className="h-4 w-4" />
                            Logout
                        </Button>
                        {!staff && (
                            <div className="rounded-md border border-destructive/30 p-4">
                                <div className="mb-3">
                                    <p className="font-medium text-destructive">Deactivate account</p>
                                    <p className="text-sm text-muted-foreground">This closes your customer account and signs you out.</p>
                                </div>
                                <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                        <Button variant="destructive" disabled={deactivating}>
                                            {deactivating ? <Spinner /> : <Trash2 className="h-4 w-4" />}
                                            Deactivate account
                                        </Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                        <AlertDialogHeader>
                                            <AlertDialogTitle>Deactivate your account?</AlertDialogTitle>
                                            <AlertDialogDescription>
                                                This closes your customer account and signs you out. You will need support to restore access.
                                            </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                            <AlertDialogCancel disabled={deactivating}>Cancel</AlertDialogCancel>
                                            <AlertDialogAction disabled={deactivating} onClick={handleDeactivate}>
                                                {deactivating && <Spinner />}
                                                Deactivate
                                            </AlertDialogAction>
                                        </AlertDialogFooter>
                                    </AlertDialogContent>
                                </AlertDialog>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
            {!staff && (
                <RouterCredentialsDialog
                    open={routerDialogOpen}
                    onOpenChange={setRouterDialogOpen}
                />
            )}
        </div>
    );
}

function Field({ label, name, value, setForm, disabled, required = false }) {
    return (
        <div className="space-y-2">
            <Label htmlFor={name}>{label}</Label>
            <Input
                id={name}
                name={name}
                value={value}
                disabled={disabled}
                required={required}
                onChange={(event) => setForm((current) => ({ ...current, [name]: event.target.value }))}
            />
        </div>
    );
}

function Info({ label, value }) {
    return (
        <div className="rounded-md border bg-background p-3">
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className="mt-1 text-sm font-medium">{value}</p>
        </div>
    );
}
