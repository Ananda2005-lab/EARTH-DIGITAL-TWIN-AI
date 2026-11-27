import {
  formatRelativeTime,
  type PaginatedResult,
  type Report,
  type ReportStatus,
} from '@edt/shared';
import { Download } from 'lucide-react';
import type { Metadata } from 'next';

import { PageContainer, PageHeader, Section } from '@/components/layout/page-header';
import { Badge, type BadgeProps } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { serverApi } from '@/lib/api/server';
import { DEMO_REPORTS, paginated } from '@/lib/demo-session';
import Link from 'next/link';

import { NewReportDialog } from './new-report-dialog';
import { REPORT_KIND_LABEL, ReportStatusBadge } from './report-status-badge';
import { ReportsAutoRefresh } from './reports-auto-refresh';

export const metadata: Metadata = {
  title: 'Reports',
  description:
    'Generate, schedule and export intelligence briefs — AI-generated country, city and area reports, tracked from queued to ready.',
};

// Reads the signed-in user's reports, which is per-request data.
export const dynamic = 'force-dynamic';

async function loadReports(): Promise<PaginatedResult<Report>> {
  try {
    const res = await serverApi<PaginatedResult<Report>>('/reports', { query: { pageSize: 60 } });
    if (res && res.items) {
      return res;
    }
  } catch {
    // Fall back to demo session reports when unauthenticated
  }

  return paginated(DEMO_REPORTS, 1, 60);
}

export default async function ReportsPage() {
  const reports = await loadReports();
  const hasPending = Boolean(
    reports.items.some((r) => r.status === 'queued' || r.status === 'generating'),
  );

  return (
    <PageContainer className="pb-16">
      <ReportsAutoRefresh active={hasPending} />
      <PageHeader
        eyebrow={<Badge variant="primary">{reports.total} reports</Badge>}
        title="Reports"
        description="Request an AI-generated brief on a country, city or area and track it through to completion."
        actions={<NewReportDialog />}
      />

      {reports.items.length === 0 ? (
        <Card className="p-10 text-center border-border/80 bg-gradient-to-br from-surface/90 via-surface/60 to-surface-muted/40 shadow-lg">
          <p className="display-tight text-base font-semibold">No reports yet</p>
          <p className="text-muted-foreground mx-auto mt-2 max-w-sm text-sm">
            Generate a country profile, area summary or comparison and it will appear here while it
            is being written.
          </p>
        </Card>
      ) : (
        <Card className="border-border/80 shadow-lg overflow-hidden">
          <CardContent className="p-0">
            <ul className="divide-border/60 divide-y">
              {reports.items.map((report) => (
                <ReportRow key={report.id} report={report} />
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </PageContainer>
  );
}

function ReportRow({ report }: { report: Report }) {
  return (
    <li className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 transition-colors hover:bg-surface-strong/60">
      <div className="min-w-0 flex-1">
        <Link
          href={`/reports/${report.id}`}
          className="display-tight hover:text-primary text-sm font-semibold transition-colors"
        >
          {report.title}
        </Link>
        <div className="text-muted-foreground mt-1 flex flex-wrap items-center gap-2 text-xs">
          <span>{REPORT_KIND_LABEL[report.kind]}</span>
          <span aria-hidden>·</span>
          <span>{formatRelativeTime(report.createdAt)}</span>
          {report.summary ? (
            <>
              <span aria-hidden>·</span>
              <span className="line-clamp-1 max-w-md">{report.summary}</span>
            </>
          ) : null}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <ReportStatusBadge status={report.status} />
        {report.status === 'ready' ? (
          <Button variant="outline" size="sm" asChild>
            <Link href={`/reports/${report.id}`}>
              View brief
            </Link>
          </Button>
        ) : (
          <Button variant="ghost" size="sm" asChild>
            <Link href={`/reports/${report.id}`}>
              Status
            </Link>
          </Button>
        )}
      </div>
    </li>
  );
}
