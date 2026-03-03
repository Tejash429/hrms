'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Users,
  Clock,
  CalendarDays,
  Building2,
  Briefcase,
  Megaphone,
  Settings,
  ChevronLeft,
  LogOut,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { useAuth } from '@/context/auth-context';

const navigation = [
  {
    name: 'Dashboard',
    href: '/',
    icon: LayoutDashboard,
    roles: ['ADMIN', 'HR', 'EMPLOYEE'],
  },
  {
    name: 'Employees',
    href: '/employees',
    icon: Users,
    roles: ['ADMIN', 'HR'],
  },
  {
    name: 'Attendance',
    href: '/attendance',
    icon: Clock,
    roles: ['ADMIN', 'HR', 'EMPLOYEE'],
  },
  {
    name: 'Leaves',
    href: '/leaves',
    icon: CalendarDays,
    roles: ['ADMIN', 'HR', 'EMPLOYEE'],
  },
  {
    name: 'Departments',
    href: '/departments',
    icon: Building2,
    roles: ['ADMIN', 'HR'],
  },
  {
    name: 'Designations',
    href: '/designations',
    icon: Briefcase,
    roles: ['ADMIN', 'HR'],
  },
  {
    name: 'Announcements',
    href: '/announcements',
    icon: Megaphone,
    roles: ['ADMIN', 'HR', 'EMPLOYEE'],
  },
];

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const pathname = usePathname();
  const { logout, user } = useAuth();

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 z-40 flex h-screen flex-col border-r border-border bg-card transition-all duration-300 ease-in-out',
        collapsed ? 'w-[68px]' : 'w-[260px]'
      )}
    >
      {/* Header */}
      <div className="flex h-16 items-center justify-between px-4">
        <div
          className={cn(
            'flex items-center gap-3 overflow-hidden transition-all duration-300',
            collapsed && 'w-0 opacity-0'
          )}
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold text-sm">
            HR
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold leading-none">HRMS</span>
            <span className="text-[11px] text-muted-foreground leading-none mt-1">
              Management
            </span>
          </div>
        </div>
        {collapsed && (
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold text-sm mx-auto">
            HR
          </div>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggle}
          className={cn(
            'h-8 w-8 shrink-0 text-muted-foreground hover:text-foreground',
            collapsed && 'absolute -right-3 top-6 z-50 h-6 w-6 rounded-full border bg-card shadow-sm'
          )}
        >
          <ChevronLeft
            className={cn(
              'h-4 w-4 transition-transform duration-300',
              collapsed && 'rotate-180'
            )}
          />
        </Button>
      </div>

      <Separator />

      {/* Navigation */}
      <ScrollArea className="flex-1 px-3 py-4">
        <nav className="flex flex-col gap-1">
          {navigation
            .filter((item) => !user?.role || item.roles.includes(user.role))
            .map((item) => {
            const isActive =
              item.href === '/'
                ? pathname === '/'
                : pathname.startsWith(item.href);
            const Icon = item.icon;

            const linkContent = (
              <Link
                href={item.href}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200',
                  'hover:bg-accent hover:text-accent-foreground',
                  isActive
                    ? 'bg-primary/10 text-primary shadow-sm'
                    : 'text-muted-foreground',
                  collapsed && 'justify-center px-2'
                )}
              >
                <Icon
                  className={cn(
                    'h-5 w-5 shrink-0',
                    isActive && 'text-primary'
                  )}
                />
                <span
                  className={cn(
                    'transition-all duration-300',
                    collapsed && 'hidden'
                  )}
                >
                  {item.name}
                </span>
                {isActive && !collapsed && (
                  <div className="ml-auto h-1.5 w-1.5 rounded-full bg-primary" />
                )}
              </Link>
            );

            if (collapsed) {
              return (
                <Tooltip key={item.name} delayDuration={0}>
                  <TooltipTrigger asChild>{linkContent}</TooltipTrigger>
                  <TooltipContent side="right" sideOffset={10}>
                    {item.name}
                  </TooltipContent>
                </Tooltip>
              );
            }

            return <div key={item.name}>{linkContent}</div>;
          })}
        </nav>
      </ScrollArea>

      <Separator />

      {/* Footer */}
      <div className="p-3">
        {(!user?.role || ['ADMIN', 'HR'].includes(user.role)) && (
          <Tooltip delayDuration={0}>
            <TooltipTrigger asChild>
              <Link
                href="/settings"
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground',
                  pathname.startsWith('/settings') && 'bg-primary/10 text-primary',
                  collapsed && 'justify-center px-2'
                )}
              >
                <Settings className="h-5 w-5 shrink-0" />
                <span className={cn('transition-all duration-300', collapsed && 'hidden')}>
                  Settings
                </span>
              </Link>
            </TooltipTrigger>
            {collapsed && (
              <TooltipContent side="right" sideOffset={10}>
                Settings
              </TooltipContent>
            )}
          </Tooltip>
        )}

        <Tooltip delayDuration={0}>
          <TooltipTrigger asChild>
            <button
              onClick={logout}
              className={cn(
                'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive',
                collapsed && 'justify-center px-2'
              )}
            >
              <LogOut className="h-5 w-5 shrink-0" />
              <span className={cn('transition-all duration-300', collapsed && 'hidden')}>
                Logout
              </span>
            </button>
          </TooltipTrigger>
          {collapsed && (
            <TooltipContent side="right" sideOffset={10}>
              Logout
            </TooltipContent>
          )}
        </Tooltip>

        {/* User info */}
        {!collapsed && user && (
          <div className="mt-3 rounded-lg bg-muted/50 px-3 py-2.5">
            <p className="text-xs font-medium truncate">{user.email}</p>
            <p className="text-[11px] text-muted-foreground capitalize">
              {user.role.toLowerCase()}
            </p>
          </div>
        )}
      </div>
    </aside>
  );
}
