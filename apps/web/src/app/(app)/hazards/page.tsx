import type { Metadata } from 'next';
import { Suspense } from 'react';

import { AiAnalystCard } from '@/components/data/ai-analyst-card';
import { HazardInteractiveFeed } from '@/components/hazards/hazard-interactive-feed';
import { PageContainer, PageHeader } from '@/components/layout/page-header';
import { LiveBadge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { getHazardFeed } from '@/server/providers/hazards';

export const metadata: Metadata = {
  title: 'Hazard Monitor',
  description:
    'Live earthquakes, wildfires, volcanoes, floods, cyclones and droughts fused from USGS, NASA and GDACS.',
};

export const dynamic = 'force-dynamic';

export default function HazardsPage() {
  return (
    <PageContainer>
      <PageHeader
        eyebrow={<LiveBadge />}
        title="Hazard Monitor"
        description="Multi-provider fusion with de-duplication across USGS, NASA EONET, NASA FIRMS and GDACS. Real-time seismic and thermal anomalies with 3D geospatial telemetry."
      />

      <AiAnalystCard
        title="AI Hazard & Seismic Brief"
        description="Synthesize active USGS earthquakes, NASA EONET storms, wildfires, and volcanic notices."
        prompts={[
          'Summarize the most active global earthquakes and hazards right now',
          'Which volcanoes or severe storms are currently active in NASA EONET?',
          'Explain the difference between USGS magnitude and GDACS alert levels',
        ]}
      />

      <Suspense fallback={<HazardsSkeleton />}>
        <HazardsView />
      </Suspense>
    </PageContainer>
  );
}

async function HazardsView() {
  const feed = await getHazardFeed({ hours: 72, limit: 500 });

  if (feed.events.length === 0) {
    return (
      <Card className="p-10 text-center border-dashed">
        <p className="display-tight text-base font-semibold">No active hazards reported</p>
        <p className="text-muted-foreground mx-auto mt-2 max-w-sm text-sm">
          Either the planet is unusually calm, or every upstream provider is unavailable.
          Attribution: {feed.attribution}.
        </p>
      </Card>
    );
  }

  return (
    <HazardInteractiveFeed
      events={feed.events}
      attribution={feed.attribution}
      fetchedAt={feed.fetchedAt}
    />
  );
}

function HazardsSkeleton() {
  return (
    <>
      <div className="mb-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <Card key={index} className="p-4">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="mt-3 h-7 w-16" />
            <Skeleton className="mt-2 h-3 w-14" />
          </Card>
        ))}
      </div>
      <Card className="p-5">
        <Skeleton className="h-5 w-32" />
        <div className="mt-4 space-y-3">
          {Array.from({ length: 8 }, (_, index) => (
            <Skeleton key={index} className="h-12 w-full" />
          ))}
        </div>
      </Card>
    </>
  );
}
