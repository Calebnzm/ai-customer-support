import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { displayName, formatDate, initials, titleCase } from '@/lib/format';
import { MessageSquare, Plus, XCircle, LogOut, PanelLeftClose, User, Settings } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Sidebar({
    conversations,
    activeId,
    onSelect,
    onNew,
    onDelete,
    user,
    onLogout,
    open,
    onToggle,
}) {
    if (!open) return null;

    return (
        <div className="w-72 border-r border-border bg-card flex flex-col h-full shrink-0">
            {/* Header */}
            <div className="p-4 flex items-center justify-between border-b border-border">
                <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
                        <MessageSquare className="h-4 w-4 text-primary-foreground" />
                    </div>
                    <span className="font-semibold text-sm">AI Support</span>
                </div>
                <Button variant="ghost" size="icon" onClick={onToggle} className="h-8 w-8">
                    <PanelLeftClose className="h-4 w-4" />
                </Button>
            </div>

            {/* New Chat Button */}
            <div className="p-3 space-y-2">
                <Button onClick={onNew} variant="outline" className="w-full justify-start gap-2">
                    <Plus className="h-4 w-4" />
                    New Conversation
                </Button>
                <div className="grid grid-cols-2 gap-2">
                    <Button asChild variant="ghost" size="sm">
                        <Link to="/profile"><User className="h-4 w-4" />Profile</Link>
                    </Button>
                    <Button asChild variant="ghost" size="sm">
                        <Link to="/settings"><Settings className="h-4 w-4" />Settings</Link>
                    </Button>
                </div>
            </div>

            <Separator />

            {/* Conversation List */}
            <ScrollArea className="flex-1 px-2 py-2">
                <div className="space-y-1">
                    {conversations.length === 0 && (
                        <p className="text-xs text-muted-foreground text-center py-8 px-4">
                            No conversations yet. Click "New Conversation" to start.
                        </p>
                    )}
                    {conversations.map((conv) => (
                        <div
                            key={conv.id}
                            className={`group flex items-center rounded-lg px-3 py-2.5 cursor-pointer transition-colors ${activeId === conv.id
                                    ? 'bg-accent text-accent-foreground'
                                    : 'hover:bg-muted text-foreground'
                                }`}
                            onClick={() => onSelect(conv.id)}
                        >
                            <MessageSquare className="h-4 w-4 mr-2 shrink-0 opacity-60" />
                            <span className="min-w-0 flex-1">
                                <span className="block truncate text-sm">{conv.title}</span>
                                <span className="block truncate text-xs text-muted-foreground">
                                    {titleCase(conv.status)} · {formatDate(conv.updated_at)}
                                </span>
                            </span>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onDelete(conv.id);
                                }}
                            >
                                <XCircle className="h-3.5 w-3.5 text-muted-foreground hover:text-destructive" />
                            </Button>
                        </div>
                    ))}
                </div>
            </ScrollArea>

            <Separator />

            {/* User Footer */}
            <div className="p-3 flex items-center justify-between">
                <div className="flex items-center gap-2 min-w-0">
                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                        <span className="text-xs font-medium text-primary">
                            {initials(user)}
                        </span>
                    </div>
                    <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{displayName(user)}</p>
                        <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                    </div>
                </div>
                <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" onClick={onLogout}>
                    <LogOut className="h-4 w-4 text-muted-foreground" />
                </Button>
            </div>
        </div>
    );
}
