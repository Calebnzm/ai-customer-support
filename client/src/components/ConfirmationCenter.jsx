import { useEffect, useMemo, useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { approvePendingAction, listPendingConfirmations } from '@/lib/api';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useAuth } from '@/context/AuthContext';

function wsUrl(token) {
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${protocol}//${window.location.host}/api/confirmations/ws?token=${encodeURIComponent(token)}`;
}

export default function ConfirmationCenter() {
  const { user } = useAuth();
  const [pending, setPending] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const active = pending[0] || null;

  const payloadRows = useMemo(() => {
    if (!active?.payload_json) return [];
    return Object.entries(active.payload_json)
      .filter(([key]) => !['ticket_id', 'device_id'].includes(key))
      .map(([key, value]) => [key.replaceAll('_', ' '), String(value)]);
  }, [active]);

  useEffect(() => {
    if (!user) return undefined;
    let closed = false;
    const mergeActions = (actions) => {
      if (closed) return;
      setPending((items) => {
        const activeIds = new Set((actions || []).map((action) => action.id));
        const merged = items.filter((item) => !activeIds.has(item.id));
        for (const action of actions || []) {
          merged.push(action);
        }
        return merged.sort((a, b) => b.id - a.id);
      });
    };
    const refresh = () => {
      listPendingConfirmations()
        .then((res) => mergeActions(res.data || []))
        .catch(() => {});
    };
    refresh();
    return () => {
      closed = true;
    };
  }, [user]);

  useEffect(() => {
    if (!user) return undefined;
    const token = localStorage.getItem('token');
    if (!token) return undefined;
    const socket = new WebSocket(wsUrl(token));
    socket.onmessage = (event) => {
      const message = JSON.parse(event.data);
      if (message.type === 'pending_action' && message.action) {
        setPending((items) => {
          if (items.some((item) => item.id === message.action.id)) {
            return items.map((item) =>
              item.id === message.action.id ? { ...item, ...message.action } : item
            );
          }
          return [message.action, ...items];
        });
      }
      if (message.type === 'pending_action_decided' || message.type === 'pending_action_timeout') {
        setPending((items) => items.filter((item) => item.id !== message.action_id));
      }
    };
    return () => socket.close();
  }, [user]);

  async function decide(approved) {
    if (!active) return;
    if (!active.action_token) return;
    setSubmitting(true);
    try {
      await approvePendingAction(active.id, approved, active.action_token);
      setPending((items) => items.filter((item) => item.id !== active.id));
    } finally {
      setSubmitting(false);
    }
  }

  function dismissActive() {
    if (!active) return;
    setPending((items) => items.filter((item) => item.id !== active.id));
  }

  return (
    <Dialog open={Boolean(active)} onOpenChange={(open) => {
      if (!open) dismissActive();
    }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-md border bg-muted">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <DialogTitle>{active?.title || 'Approve action?'}</DialogTitle>
          <DialogDescription>{active?.message}</DialogDescription>
        </DialogHeader>
        {payloadRows.length > 0 && (
          <div className="rounded-md border bg-muted/40 p-3 text-sm">
            {payloadRows.map(([key, value]) => (
              <div key={key} className="flex justify-between gap-4 py-1">
                <span className="capitalize text-muted-foreground">{key}</span>
                <span className="max-w-52 truncate font-medium">{value}</span>
              </div>
            ))}
          </div>
        )}
        <DialogFooter className="gap-2 sm:gap-2">
          <Button variant="outline" disabled={submitting || !active?.action_token} onClick={() => decide(false)}>
            Reject
          </Button>
          <Button disabled={submitting || !active?.action_token} onClick={() => decide(true)}>
            Approve
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
