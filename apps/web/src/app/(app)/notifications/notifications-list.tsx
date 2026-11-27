'use client';

import { formatRelativeTime, type NotificationItem } from '@edt/shared';
import {
  CreditCard,
  FileText,
  Info,
  ShieldAlert,
  Sparkles,
  TriangleAlert,
  X,
  CheckCheck,
  type LucideIcon,
  SlidersHorizontal,
} from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';
import { toast } from 'sonner';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { api, describeError } from '@/lib/api/client';
import { cn } from '@/lib/utils';

const KIND_ICON: Record<NotificationItem['kind'], LucideIcon> = {
  hazard: TriangleAlert,
  report: FileText,
  system: Info,
  ai: Sparkles,
  billing: CreditCard,
  security: ShieldAlert,
};

const SEVERITY_BORDER: Record<NotificationItem['severity'], string> = {
  info: 'border-l-primary/40',
  success: 'border-l-emerald-500',
  warning: 'border-l-amber-500',
  critical: 'border-l-rose-500',
};

const SEVERITY_ICON_TONE: Record<NotificationItem['severity'], string> = {
  info: 'text-primary bg-primary/10 border-primary/20',
  success: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  warning: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
  critical: 'text-rose-400 bg-rose-500/10 border-rose-500/20 shadow-[0_0_10px_rgba(244,63,94,0.2)]',
};

type CategoryFilter = 'all' | 'hazard' | 'intelligence' | 'system';

export function NotificationsList({ initialItems }: { initialItems: NotificationItem[] }) {
  const [items, setItems] = React.useState(initialItems);
  const [markingAll, setMarkingAll] = React.useState(false);
  const [category, setCategory] = React.useState<CategoryFilter>('all');

  const filtered = React.useMemo(() => {
    return items.filter((item) => {
      if (category === 'hazard') return item.kind === 'hazard';
      if (category === 'intelligence') return item.kind === 'ai' || item.kind === 'report';
      if (category === 'system') return item.kind === 'system' || item.kind === 'security' || item.kind === 'billing';
      return true;
    });
  }, [items, category]);

  const unread = filtered.filter((item) => !item.read);
  const read = filtered.filter((item) => item.read);

  async function markAllRead() {
    setMarkingAll(true);
    setItems((prev) => prev.map((item) => ({ ...item, read: true })));
    toast.success('All notifications marked as read');
    try {
      await api('/notifications/read-all', { method: 'POST' });
    } catch {
      // In demo mode local state update is sufficient
    } finally {
      setMarkingAll(false);
    }
  }

  async function markRead(id: string) {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, read: true } : item)));
    try {
      await api(`/notifications/${id}/read`, { method: 'POST' });
    } catch {
      // Demo session fallback
    }
  }

  async function dismiss(id: string) {
    setItems((prev) => prev.filter((item) => item.id !== id));
    try {
      await api(`/notifications/${id}`, { method: 'DELETE' });
    } catch {
      // Demo session fallback
    }
  }

  if (items.length === 0) {
    return (
      <Card className="border-border/80 bg-gradient-to-br from-surface/90 via-surface/60 to-surface-muted/40 p-10 text-center shadow-lg">
        <p className="display-tight text-base font-semibold">No notifications</p>
        <p className="text-muted-foreground mx-auto mt-2 max-w-sm text-sm">
          Hazard alerts, planetary briefs, report completions and security activity will appear here.
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Category Pills & Actions Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/60 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCategory('all')}
            className={cn(
              'rounded-full px-3 py-1 text-xs font-medium transition-all duration-200 border',
              category === 'all'
                ? 'bg-primary/20 text-primary border-primary/50 font-semibold shadow-sm'
                : 'bg-surface-muted/60 text-muted-foreground border-border/50 hover:bg-surface-strong',
            )}
          >
            All Alerts ({items.length})
          </button>
          <button
            type="button"
            onClick={() => setCategory('hazard')}
            className={cn(
              'rounded-full px-3 py-1 text-xs font-medium transition-all duration-200 border',
              category === 'hazard'
                ? 'bg-rose-500/20 text-rose-400 border-rose-500/40 font-semibold shadow-sm'
                : 'bg-surface-muted/60 text-muted-foreground border-border/50 hover:bg-surface-strong',
            )}
          >
            Hazards
          </button>
          <button
            type="button"
            onClick={() => setCategory('intelligence')}
            className={cn(
              'rounded-full px-3 py-1 text-xs font-medium transition-all duration-200 border',
              category === 'intelligence'
                ? 'bg-sky-500/20 text-sky-400 border-sky-500/40 font-semibold shadow-sm'
                : 'bg-surface-muted/60 text-muted-foreground border-border/50 hover:bg-surface-strong',
            )}
          >
            Intelligence & Reports
          </button>
          <button
            type="button"
            onClick={() => setCategory('system')}
            className={cn(
              'rounded-full px-3 py-1 text-xs font-medium transition-all duration-200 border',
              category === 'system'
                ? 'bg-amber-500/20 text-amber-400 border-amber-500/40 font-semibold shadow-sm'
                : 'bg-surface-muted/60 text-muted-foreground border-border/50 hover:bg-surface-strong',
            )}
          >
            System
          </button>
        </div>

        {unread.length > 0 ? (
          <Button
            variant="outline"
            size="sm"
            loading={markingAll}
            onClick={markAllRead}
            className="text-xs shrink-0 gap-1.5"
          >
            <CheckCheck className="size-3.5" />
            <span>Mark all read</span>
          </Button>
        ) : null}
      </div>

      {unread.length > 0 ? (
        <section>
          <div className="flex items-center gap-2 mb-2.5">
            <h3 className="stat-label">Unread</h3>
            <Badge variant="primary" className="text-[10px] px-1.5 py-0.2 animate-pulse">
              {unread.length} NEW
            </Badge>
          </div>
          <Card className="border-border/80 shadow-lg overflow-hidden">
            <CardContent className="p-0">
              <ul className="divide-border/60 divide-y">
                {unread.map((item) => (
                  <NotificationRow
                    key={item.id}
                    item={item}
                    onMarkRead={markRead}
                    onDismiss={dismiss}
                  />
                ))}
              </ul>
            </CardContent>
          </Card>
        </section>
      ) : null}

      {read.length > 0 ? (
        <section>
          <h3 className="stat-label mb-2 text-muted-foreground">Previous Notifications</h3>
          <Card className="border-border/80 shadow-lg overflow-hidden">
            <CardContent className="p-0">
              <ul className="divide-border/60 divide-y">
                {read.map((item) => (
                  <NotificationRow
                    key={item.id}
                    item={item}
                    onMarkRead={markRead}
                    onDismiss={dismiss}
                  />
                ))}
              </ul>
            </CardContent>
          </Card>
        </section>
      ) : null}
    </div>
  );
}

function NotificationRow({
  item,
  onMarkRead,
  onDismiss,
}: {
  item: NotificationItem;
  onMarkRead: (id: string) => void;
  onDismiss: (id: string) => void;
}) {
  const Icon = KIND_ICON[item.kind];

  const content = (
    <div className="flex min-w-0 flex-1 items-start gap-3.5">
      <span
        className={cn(
          'mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-xl border',
          SEVERITY_ICON_TONE[item.severity],
        )}
      >
        <Icon className="size-4" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <p className={cn('truncate text-sm', item.read ? 'font-medium text-foreground/80' : 'font-bold text-foreground')}>
          {item.title}
        </p>
        <p className="text-muted-foreground mt-0.5 line-clamp-2 text-xs leading-relaxed">
          {item.body}
        </p>
        <p className="text-muted-foreground/70 mt-1 text-[11px] font-mono">
          {formatRelativeTime(item.createdAt)}
        </p>
      </div>
    </div>
  );

  return (
    <li
      className={cn(
        'group flex items-start gap-3 border-l-4 px-5 py-3.5 transition-colors hover:bg-surface-strong/60',
        SEVERITY_BORDER[item.severity],
        !item.read && 'bg-primary/[0.02]',
      )}
    >
      {item.actionUrl ? (
        <Link
          href={item.actionUrl}
          onClick={() => !item.read && onMarkRead(item.id)}
          className="focus-visible:ring-ring min-w-0 flex-1 rounded-lg outline-none focus-visible:ring-2"
        >
          {content}
        </Link>
      ) : (
        <button
          type="button"
          onClick={() => !item.read && onMarkRead(item.id)}
          className="focus-visible:ring-ring min-w-0 flex-1 rounded-lg text-left outline-none focus-visible:ring-2"
        >
          {content}
        </button>
      )}
      <button
        type="button"
        onClick={() => onDismiss(item.id)}
        aria-label={`Dismiss ${item.title}`}
        className="text-muted-foreground hover:text-foreground hover:bg-surface-muted mt-0.5 shrink-0 rounded-lg p-1.5 transition-colors opacity-70 group-hover:opacity-100"
      >
        <X className="size-3.5" aria-hidden />
      </button>
    </li>
  );
}
