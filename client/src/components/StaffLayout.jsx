import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { displayName, initials, titleCase } from '@/lib/format';
import { Button } from '@/components/ui/button';
import { BookOpen, Briefcase, ClipboardList, LayoutDashboard, User, Wrench } from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
    { to: '/staff/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/staff/tickets', label: 'Tickets', icon: ClipboardList },
    { to: '/staff/knowledge-base', label: 'Knowledge Base', icon: BookOpen, end: true },
    { to: '/staff/skills', label: 'Skills', icon: Wrench },
    { to: '/staff/work-orders', label: 'Work Orders', icon: Briefcase },
    { to: '/staff/profile', label: 'Profile', icon: User },
];

export default function StaffLayout() {
    const { user } = useAuth();
    const location = useLocation();
    const focusDetail =
        (/^\/staff\/(tickets|knowledge-base|work-orders)\/[^/]+$/.test(location.pathname) && !location.pathname.endsWith('/new') && !location.pathname.endsWith('/mine')) ||
        /^\/staff\/skills\/(new|[^/]+)$/.test(location.pathname);

    return (
        <div className="flex h-dvh min-h-0 bg-background">
            <aside className={cn('hidden w-72 shrink-0 border-r border-sidebar-border bg-sidebar text-sidebar-foreground md:flex md:flex-col', focusDetail && 'md:hidden')}>
                <div className="border-b border-sidebar-border p-4">
                    <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground">
                            <ClipboardList className="h-4 w-4" />
                        </div>
                        <div>
                            <p className="text-sm font-semibold">Support Console</p>
                            <p className="text-xs text-sidebar-foreground/70">{titleCase(user?.role)}</p>
                        </div>
                    </div>
                </div>
                <nav className="flex-1 space-y-1 p-3">
                    {navItems.map((item) => (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            end={item.end}
                            className={({ isActive }) =>
                                cn(
                                    'flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors',
                                    isActive ? 'bg-sidebar-accent font-medium text-sidebar-accent-foreground' : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/70 hover:text-sidebar-accent-foreground'
                                )
                            }
                        >
                            <item.icon className="h-4 w-4" />
                            {item.label}
                        </NavLink>
                    ))}
                </nav>
                <div className="border-t border-sidebar-border p-3">
                    <div className="mb-3 flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-sidebar-primary text-xs font-semibold text-sidebar-primary-foreground">
                            {initials(user)}
                        </div>
                        <div className="min-w-0">
                            <p className="truncate text-sm font-medium">{displayName(user)}</p>
                            <p className="truncate text-xs text-sidebar-foreground/65">{user?.email}</p>
                        </div>
                    </div>
                </div>
            </aside>
            <main className="min-h-0 min-w-0 flex-1 overflow-y-auto">
                <div className="flex items-center justify-between border-b bg-background px-4 py-3 md:hidden">
                    <Link to="/staff/dashboard" className="text-sm font-semibold">Support Console</Link>
                    <Button asChild variant="ghost" size="sm"><Link to="/staff/profile">Profile</Link></Button>
                </div>
                <Outlet />
            </main>
        </div>
    );
}
