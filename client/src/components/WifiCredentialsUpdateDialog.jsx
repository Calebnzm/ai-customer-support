import { useState } from 'react';
import { Wifi, Save, Eye, EyeOff } from 'lucide-react';
import { sendMessage } from '@/lib/api';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { toast } from '@/components/ui/sonner';

export default function WifiCredentialsUpdateDialog({
  open,
  onOpenChange,
  action,
  activeConversationId,
  onMessageSent,
}) {
  const band = action?.band || '2.4g';
  const [newSsid, setNewSsid] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const canSubmit = (newSsid.trim() || newPassword.trim()) && !submitting;

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!canSubmit) return;
    setSubmitting(true);
    try {
      const parts = [];
      if (newSsid.trim()) parts.push(`new SSID: "${newSsid.trim()}"`);
      if (newPassword.trim()) parts.push(`new password: "${newPassword.trim()}"`);
      const message = `Please update my ${band} Wi-Fi with the following: ${parts.join(' and ')}.`;
      const res = await sendMessage(activeConversationId, message);
      onMessageSent?.(res);
      toast.success('Wi-Fi update request submitted.');
      setNewSsid('');
      setNewPassword('');
      onOpenChange(false);
    } catch {
      toast.error('Could not submit Wi-Fi update request.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!submitting) {
      setNewSsid('');
      setNewPassword('');
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) handleClose(); }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-md border bg-muted">
            <Wifi className="h-5 w-5" />
          </div>
          <DialogTitle>Update Wi-Fi Settings</DialogTitle>
          <DialogDescription>
            {action?.message || `Enter new SSID and/or password for the ${band} band.`}
          </DialogDescription>
        </DialogHeader>

        <form id="wifi-update-form" onSubmit={handleSubmit} className="space-y-4">
          <div className="rounded-md border bg-muted/40 px-3 py-2 text-sm">
            <span className="text-muted-foreground">Band: </span>
            <span className="font-medium">{band === '5g' ? '5 GHz' : '2.4 GHz'}</span>
          </div>

          <div className="space-y-2">
            <Label htmlFor="wifi-new-ssid">New SSID (network name)</Label>
            <Input
              id="wifi-new-ssid"
              placeholder="Leave blank to keep current"
              value={newSsid}
              onChange={(e) => setNewSsid(e.target.value)}
              disabled={submitting}
              maxLength={32}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="wifi-new-password">New Password</Label>
            <div className="relative">
              <Input
                id="wifi-new-password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Leave blank to keep current"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                disabled={submitting}
                maxLength={63}
                className="pr-10"
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                onClick={() => setShowPassword((v) => !v)}
                tabIndex={-1}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </form>

        <DialogFooter className="gap-2 sm:gap-2">
          <Button type="button" variant="outline" disabled={submitting} onClick={handleClose}>
            Cancel
          </Button>
          <Button type="submit" form="wifi-update-form" disabled={!canSubmit}>
            {submitting ? <Spinner /> : <Save className="h-4 w-4" />}
            {submitting ? 'Submitting...' : 'Update Wi-Fi'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
