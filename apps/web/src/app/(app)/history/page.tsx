import { type HistoryEntry, type PaginatedResult } from '@edt/shared';
import type { Metadata } from 'next';

import { PageContainer, PageHeader } from '@/components/layout/page-header';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { serverApi } from '@/lib/api/server';
import { DEMO_HISTORY, paginated } from '@/lib/demo-session';

import { ClearHistoryButton } from './clear-history-button';
import { HistoryActivityStream } from './history-activity-stream';

export const metadata: Metadata = {
  title: 'History',
  description:
    'Everywhere you have been and everything you asked — searches, places, reports and AI questions, newest first.',
};

export const dynamic = 'force-dynamic';

async function loadHistory(): Promise<PaginatedResult<HistoryEntry>> {
  try {
    const res = await serverApi<PaginatedResult<HistoryEntry>>('/users/me/history', {
      query: { pageSize: 100 },
    });
    if (res && res.items) {
      return res;
    }
  } catch {
    // Fall back to demo session history when unauthenticated
  }

  return paginated(DEMO_HISTORY, 1, 100);
}

export default async function HistoryPage() {
  const history = await loadHistory();

  return (
    <PageContainer className="pb-16">
      <PageHeader
        eyebrow={<Badge variant="primary">{history.total} entries</Badge>}
        title="History"
        description="Searches, orbital places, analytical reports and AI planetary dialogues you have engaged with."
        actions={history.items.length > 0 ? <ClearHistoryButton /> : undefined}
      />

      {history.items.length === 0 ? (
        <Card className="border-border/80 bg-gradient-to-br from-surface/90 via-surface/60 to-surface-muted/40 p-10 text-center shadow-lg">
          <p className="display-tight text-base font-semibold">No activity yet</p>
          <p className="text-muted-foreground mx-auto mt-2 max-w-sm text-sm">
            Searches, saved places and generated reports will start showing up here.
          </p>
        </Card>
      ) : (
        <div className="pb-8">
          <HistoryActivityStream items={history.items} />
        </div>
      )}
    </PageContainer>
  );
}
