import { useState } from 'react';
import { Eye, EyeOff, Wifi, Copy, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

function CredentialRow({ label, value, isSensitive }) {
  const [visible, setVisible] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!value) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(value).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex items-center justify-between gap-4 py-2">
      <span className="text-sm text-muted-foreground whitespace-nowrap">{label}</span>
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium font-mono max-w-48 truncate">
          {isSensitive && !visible ? '••••••••' : value}
        </span>
        {isSensitive && (
          <button
            type="button"
            className="text-muted-foreground hover:text-foreground transition-colors"
            onClick={() => setVisible((v) => !v)}
            title={visible ? 'Hide' : 'Reveal'}
          >
            {visible ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
          </button>
        )}
        <button
          type="button"
          className="text-muted-foreground hover:text-foreground transition-colors"
          onClick={handleCopy}
          title="Copy"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
        </button>
      </div>
    </div>
  );
}

function BandSection({ label, ssid, password }) {
  if (!ssid && !password) return null;
  return (
    <div className="rounded-md border bg-muted/40 p-3">
      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">{label}</p>
      <CredentialRow label="SSID" value={ssid} isSensitive={false} />
      <CredentialRow label="Password" value={password} isSensitive={true} />
    </div>
  );
}

export default function WifiCredentialsViewDialog({ open, onOpenChange, credentials }) {
  const hasBands = credentials?.wifi_24g_ssid || credentials?.wifi_24g_password
    || credentials?.wifi_5g_ssid || credentials?.wifi_5g_password;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-md border bg-muted">
            <Wifi className="h-5 w-5" />
          </div>
          <DialogTitle>Wi-Fi Credentials</DialogTitle>
          <DialogDescription>
            {credentials?.message || 'Here are your current Wi-Fi passwords and settings.'}
          </DialogDescription>
        </DialogHeader>

        {hasBands ? (
          <div className="space-y-3">
            <BandSection
              label="2.4 GHz Band"
              ssid={credentials?.wifi_24g_ssid}
              password={credentials?.wifi_24g_password}
            />
            <BandSection
              label="5 GHz Band"
              ssid={credentials?.wifi_5g_ssid}
              password={credentials?.wifi_5g_password}
            />
          </div>
        ) : (
          <div className="rounded-md bg-muted/40 p-3 text-sm text-muted-foreground">
            No Wi-Fi credentials available.
          </div>
        )}

        <DialogFooter>
          <Button onClick={() => onOpenChange(false)}>Done</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
