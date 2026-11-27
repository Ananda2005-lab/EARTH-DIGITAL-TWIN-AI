import type { NotificationItem, PaginatedResult } from '@edt/shared';
import type { Metadata } from 'next';

import { PageContainer, PageHeader } from '@/components/layout/page-header';
import { Badge } from '@/components/ui/badge';
import { serverApi } from '@/lib/api/server';
import { DEMO_NOTIFICATIONS_DATA } from '@/lib/demo-session';

import { NotificationsList } from './notifications-list';

export const metadata: Metadata = {
  title: 'Notifications',
  description: 'Hazard alerts, report completions, billing and security notices.',
};

// Reads the signed-in user's notifications, which is per-request data.
export const dynamic = 'force-dynamic';

interface NotificationsData {
  notifications: PaginatedResult<NotificationItem>;
  unread: number;
}

async function loadNotifications(): Promise<NotificationsData> {
  try {
    const [notifications, unreadCount] = await Promise.all([
      serverApi<PaginatedResult<NotificationItem>>('/notifications', { query: { pageSize: 100 } }),
      serverApi<{ unread: number }>('/notifications/unread-count'),
    ]);
    if (notifications && notifications.items) {
      return { notifications, unread: unreadCount.unread };
    }
  } catch {
    // Fall back to demo session notifications when unauthenticated
  }

  return DEMO_NOTIFICATIONS_DATA;
}

export default async function NotificationsPage() {
  const data = await loadNotifications();

  return (
    <PageContainer className="pb-16">
      <PageHeader
        eyebrow={
          data.unread > 0 ? (
            <Badge variant="primary">{data.unread} unread</Badge>
          ) : (
            <Badge variant="neutral">All caught up</Badge>
          )
        }
        title="Notifications"
        description="Hazard alerts near places you track, report completions, and account activity."
      />

      <NotificationsList initialItems={data.notifications.items} />
    </PageContainer>
  );
}
