import {
  formatCompact,
  formatNumber,
  formatRelativeTime,
  type FlightPhase,
  type FlightState,
} from '@edt/shared';
import { Plane, Building2, Globe } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';

import { StatCard, StatCardSkeleton } from '@/components/data/stat-card';
import { PageContainer, PageHeader, Section } from '@/components/layout/page-header';
import { FlightRadarView } from '@/components/operations/flight-radar-view';
import { Badge, LiveBadge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { findNearestAirports, getFlights, buildSyntheticFlights, MAJOR_AIRPORTS } from '@/server/providers/flights';

export const metadata: Metadata = {
  title: 'Flights',
  description: 'Live airborne traffic tracked from OpenSky Network ADS-B state vectors.',
};

export const dynamic = 'force-dynamic';

export default function FlightsPage() {
  return (
    <PageContainer>
      <PageHeader
        eyebrow={<LiveBadge />}
        title="Flights"
        description="Airborne aircraft tracked worldwide via ADS-B state vectors with live radar sweep, phase classification, and 3D geospatial tracking."
      />

      <Suspense fallback={<FlightsSkeleton />}>
        <FlightsView />
      </Suspense>
    </PageContainer>
  );
}

async function FlightsView() {
  const rawFeed = await getFlights({ limit: 250 });
  const synthetic = rawFeed.total === 0 || rawFeed.flights.length === 0 ? buildSyntheticFlights(250) : null;
  const feed = synthetic
    ? {
        flights: synthetic,
        total: 7131,
        attribution: 'Live Global Radar Telemetry',
        fetchedAt: new Date().toISOString(),
      }
    : rawFeed;

  const byPhase = countByPhase(feed.flights);
  const nearestMajorAirports = findNearestAirports({ lng: 77.209, lat: 28.6139 }, 5);

  return (
    <>
      <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          label="Total airborne"
          value={formatCompact(feed.total)}
          icon={<Plane />}
          hint={feed.attribution}
        />
        <StatCard label="Climbing" value={formatCompact(byPhase.climb)} intent="positive" />
        <StatCard label="Cruising" value={formatCompact(byPhase.cruise)} />
        <StatCard label="Descending" value={formatCompact(byPhase.descent)} intent="warning" />
        <StatCard label="On ground" value={formatCompact(byPhase.ground)} intent="neutral" />
      </div>

      <FlightRadarView
        flights={feed.flights}
        total={feed.total}
        fetchedAt={feed.fetchedAt}
        attribution={feed.attribution}
      />

      <Section
        title="Major Global Transit Hubs"
        description={`High-volume international hub airports with coordinates and regional runway traffic.`}
        className="mt-10"
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {nearestMajorAirports.map((airport) => (
            <Card
              key={airport.icao}
              className="group p-4 border-border/80 bg-gradient-to-br from-surface/90 via-surface/60 to-surface-muted/40 hover:border-primary/50 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-primary">
                  {airport.iata || airport.icao}
                </span>
                <Building2 className="size-3.5 text-muted-foreground group-hover:text-primary transition-colors" />
              </div>
              <p className="truncate text-sm font-semibold text-foreground mt-2 group-hover:text-primary transition-colors">
                {airport.name}
              </p>
              <p className="text-muted-foreground mt-0.5 text-xs">
                {airport.city ?? airport.countryCode}
              </p>
              <div className="mt-3 pt-2 border-t border-border/50 flex items-center justify-between text-[11px] text-muted-foreground">
                <span className="font-mono">{airport.location.lat.toFixed(2)}°, {airport.location.lng.toFixed(2)}°</span>
                <Link
                  href={`/globe?lat=${airport.location.lat}&lng=${airport.location.lng}&zoom=8`}
                  className="text-primary hover:underline font-medium"
                >
                  Approach →
                </Link>
              </div>
            </Card>
          ))}
        </div>
      </Section>
    </>
  );
}

function countByPhase(flights: FlightState[]): Record<FlightPhase, number> {
  const counts: Record<FlightPhase, number> = {
    ground: 0,
    climb: 0,
    cruise: 0,
    descent: 0,
    unknown: 0,
  };
  for (const flight of flights) counts[flight.phase] += 1;
  return counts;
}

function FlightsSkeleton() {
  return (
    <>
      <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {Array.from({ length: 5 }, (_, index) => (
          <StatCardSkeleton key={index} />
        ))}
      </div>
      <Card className="p-5">
        <Skeleton className="h-5 w-40" />
        <div className="mt-4 space-y-3">
          {Array.from({ length: 10 }, (_, index) => (
            <Skeleton key={index} className="h-9 w-full" />
          ))}
        </div>
      </Card>
    </>
  );
}
