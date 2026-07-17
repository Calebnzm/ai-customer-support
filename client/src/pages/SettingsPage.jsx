import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { deactivateMe } from '@/lib/api';
import { errorMessage } from '@/lib/format';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft, LogOut, Trash2 } from 'lucide-react';

export default function SettingsPage() {
    const { logout } = useAuth();
    const navigate = useNavigate();
    const [confirmation, setConfirmation] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleDeactivate = async () => {
        setLoading(true);
        setError('');
        try {
            await deactivateMe();
            logout();
            navigate('/login');
        } catch (err) {
            setError(errorMessage(err, 'Could not deactivate account.'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-muted/30 px-4 py-6">
            <div className="mx-auto max-w-3xl space-y-4">
                <Button variant="ghost" onClick={() => navigate('/')}>
                    <ArrowLeft className="h-4 w-4" />
                    Back
                </Button>

                <Card className="rounded-lg">
                    <CardHeader>
                        <CardTitle>Settings</CardTitle>
                        <CardDescription>Manage sign-out and account deactivation.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="flex items-center justify-between rounded-md border p-4">
                            <div>
                                <p className="font-medium">Sign out</p>
                                <p className="text-sm text-muted-foreground">End this browser session.</p>
                            </div>
                            <Button variant="outline" onClick={logout}>
                                <LogOut className="h-4 w-4" />
                                Logout
                            </Button>
                        </div>

                        <div className="rounded-md border border-destructive/30 p-4">
                            <div className="mb-4">
                                <p className="font-medium text-destructive">Deactivate account</p>
                                <p className="text-sm text-muted-foreground">This closes the customer account and signs you out.</p>
                            </div>
                            {error && <div className="mb-3 rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</div>}
                            <div className="space-y-2">
                                <Label htmlFor="confirmation">Type DEACTIVATE to continue</Label>
                                <Input
                                    id="confirmation"
                                    value={confirmation}
                                    onChange={(event) => setConfirmation(event.target.value)}
                                />
                            </div>
                            <Button
                                variant="destructive"
                                className="mt-4"
                                disabled={confirmation !== 'DEACTIVATE' || loading}
                                onClick={handleDeactivate}
                            >
                                <Trash2 className="h-4 w-4" />
                                {loading ? 'Deactivating...' : 'Deactivate account'}
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
