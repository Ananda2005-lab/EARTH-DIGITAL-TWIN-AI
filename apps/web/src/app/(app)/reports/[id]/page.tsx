import { formatDate, formatRelativeTime, type Report } from '@edt/shared';
import { ArrowLeft, Download } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { RequireAuthNotice } from '@/components/data/require-auth-notice';
import { PageContainer, PageHeader, Section } from '@/components/layout/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { MarkdownBlock } from '@/components/ui/markdown-block';
import { ApiError } from '@/lib/api/client';
import { serverApi } from '@/lib/api/server';

import { REPORT_KIND_LABEL, ReportStatusBadge } from '../report-status-badge';
import { ReportsAutoRefresh } from '../reports-auto-refresh';

import { getDemoReport } from '@/lib/demo-session';

export const metadata: Metadata = {
  title: 'Report Detail',
  description: 'Full generated intelligence brief with structured sections and Markdown export.',
};

export const dynamic = 'force-dynamic';

async function loadReport(id: string): Promise<Report> {
  try {
    const report = await serverApi<Report>(`/reports/${id}`);
    if (report) return report;
  } catch {
    // Fall back to demo session intelligence brief when unauthenticated
  }
  return getDemoReport(id);
}

export default async function ReportDetailPage({ params }: { params: { id: string } }) {
  const report = await loadReport(params.id);
  const isPending = report.status === 'queued' || report.status === 'generating';

  return (
    <PageContainer className="pb-16">
      <ReportsAutoRefresh active={isPending} />

      <PageHeader
        eyebrow={
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="neutral">{REPORT_KIND_LABEL[report.kind]}</Badge>
            <ReportStatusBadge status={report.status} />
          </div>
        }
        title={report.title}
        description={`Created ${formatDate(report.createdAt)} (${formatRelativeTime(report.createdAt)})`}
        actions={
          <>
            <Button variant="outline" size="sm" asChild>
              <Link href="/reports">
                <ArrowLeft />
                All reports
              </Link>
            </Button>
            {report.status === 'ready' ? (
              <Button variant="primary" size="sm" asChild>
                <a href={`/api/reports/${report.id}/export.md`} download={`${report.title}.md`}>
                  <Download />
                  Download Markdown
                </a>
              </Button>
            ) : null}
          </>
        }
      />

      {isPending ? (
        <Card className="p-8 text-center">
          <p className="display-tight text-base">Generating your intelligence brief…</p>
          <p className="text-muted-foreground mt-2 text-sm">
            Pulling live gazetteer records, World Bank development indicators, atmospheric
            telemetry, and recent hazard context. This page updates automatically.
          </p>
        </Card>
      ) : report.status === 'failed' ? (
        <Card className="border-destructive/30 bg-destructive/5 p-6">
          <p className="text-destructive text-sm font-medium">Report generation failed</p>
          <p className="text-muted-foreground mt-1 text-xs">{report.error ?? 'Unknown error'}</p>
        </Card>
      ) : (
        <>
          {report.summary ? (
            <Card className="mb-8 p-5">
              <p className="stat-label mb-2">Executive summary</p>
              <p className="text-sm leading-relaxed">{report.summary}</p>
            </Card>
          ) : null}

          {report.sections.length > 0 ? (
            <div className="space-y-4">
              {report.sections.map((section, idx) => (
                <Card key={section.id ?? idx}>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">{section.heading}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <MarkdownBlock content={section.body} className="text-muted-foreground" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : report.content ? (
            <Section title="Report content">
              <Card className="p-5">
                <MarkdownBlock content={report.content} />
              </Card>
            </Section>
          ) : null}
        </>
      )}
    </PageContainer>
  );
}
