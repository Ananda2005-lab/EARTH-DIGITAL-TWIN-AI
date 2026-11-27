import type { Metadata } from 'next';
import { Suspense } from 'react';

import { GlobeShell } from '@/components/globe/globe-shell';
import { getHazardFeed } from '@/server/providers/hazards';

export const metadata: Metadata = {
  title: '3D Globe',
  description: 'Immersive digital twin with live hazards, borders and satellite imagery at 60 fps.',
};

// The hazard feed backing the initial marker set is live upstream data, so
// the globe is rendered per request rather than prerendered at build time.
export const dynamic = 'force-dynamic';

export default function GlobePage() {
  return (
    <div className="fixed inset-0 lg:relative lg:inset-auto lg:h-[calc(100dvh-3.5rem)]">
      <Suspense
        fallback={
          <div className="grid h-full w-full place-items-center bg-[#03060f]">
            <div className="text-muted-foreground flex flex-col items-center gap-3 text-sm">
              <span className="border-primary size-8 animate-spin rounded-full border-2 border-t-transparent" />
              Loading the 3D globe…
            </div>
          </div>
        }
      >
        <GlobeView />
      </Suspense>
    </div>
  );
}

async function GlobeView() {
  const feed = await getHazardFeed({ hours: 48, minSeverity: 'moderate', limit: 300 });
  return <GlobeShell initialHazards={feed.events} />;
}
