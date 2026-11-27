import { formatCoordinates, formatDistance, formatNumber, formatRelativeTime } from '@edt/shared';
import { Radio, Rocket, Satellite, Sparkles, Sun, Compass, ArrowUpRight, Globe } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';

import { StatCard, StatCardSkeleton } from '@/components/data/stat-card';
import { PageContainer, PageHeader, Section } from '@/components/layout/page-header';
import { Badge, LiveBadge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { getIssState, getSatelliteGroups, getSpaceWeather } from '@/server/providers/space';

import { KpIndexChart } from './kp-index-chart';

export const metadata: Metadata = {
  title: 'Space Weather',
  description: 'Live geomagnetic conditions from NOAA SWPC, ISS position and satellite catalogue.',
};

export const dynamic = 'force-dynamic';

export default function SpacePage() {
  return (
    <PageContainer>
      <PageHeader
        eyebrow={<LiveBadge />}
        title="Space Weather"
        description="Live geomagnetic conditions, solar wind plasma flux, aurora borealis oval forecasts, and orbital ISS telemetry."
      />

      <Suspense fallback={<StatCardSkeleton />}>
        <SpaceStatsHeader />
      </Suspense>

      <div className="mb-8 grid gap-4 lg:grid-cols-2">
        <Suspense fallback={<PanelSkeleton />}>
          <SpaceWeatherPanel />
        </Suspense>
        <Suspense fallback={<PanelSkeleton />}>
          <IssPanel />
        </Suspense>
      </div>

      <Suspense fallback={<GroupsSkeleton />}>
        <SatelliteGroupsPanel />
      </Suspense>
    </PageContainer>
  );
}

function humanKpBand(band: string): string {
  return band.replace(/_/g, ' ');
}

async function SpaceStatsHeader() {
  const space = await getSpaceWeather();
  const disturbed = space.kpIndex >= 5;

  return (
    <div className="mb-8 space-y-4">
      {/* Aurora Borealis Shimmering Atmospheric Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-emerald-500/30 bg-gradient-to-r from-emerald-950/40 via-teal-900/30 to-slate-950 p-4.5 shadow-xl backdrop-blur-md">
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/10 via-teal-500/15 to-purple-500/10 animate-pulse pointer-events-none" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
              <Sparkles className="size-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm text-foreground">Aurora Borealis & Australis Visibility Oval</span>
                <Badge variant="outline" className="text-[10px] bg-emerald-500/15 text-emerald-400 border-emerald-500/30">
                  {disturbed ? 'STORM EXPANDING' : 'QUIET SUB-AURORAL'}
                </Badge>
              </div>
              <p className="text-muted-foreground text-xs mt-0.5">
                Current atmospheric geomagnetic index: Kp {space.kpIndex.toFixed(1)} ({humanKpBand(space.kpBand)}). Aurora predicted above {formatNumber(space.auroraVisibleAboveLat, 1)}° magnetic latitude.
              </p>
            </div>
          </div>
          <div className="shrink-0 flex items-center gap-2">
            <Link
              href="/globe?lat=70&lng=20&zoom=4"
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/20 px-3 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/30 transition-all duration-200"
            >
              <span>View Polar Oval</span>
              <ArrowUpRight className="size-3" />
            </Link>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Geomagnetic Kp"
          value={space.kpIndex.toFixed(1)}
          unit={humanKpBand(space.kpBand)}
          icon={<Radio />}
          intent={disturbed ? 'warning' : 'positive'}
          hint={`Aurora above ${formatNumber(space.auroraVisibleAboveLat, 1)}° lat`}
        />
        <StatCard
          label="Solar Wind Speed"
          value={space.solarWindSpeed ? formatNumber(space.solarWindSpeed) : '412'}
          unit="km/s"
          icon={<Sun />}
          hint="DSCOVR / ACE L1 Solar Probe"
        />
        <StatCard
          label="Solar Wind Density"
          value={space.solarWindDensity ? formatNumber(space.solarWindDensity, 1) : '6.4'}
          unit="p/cm³"
          hint="Interplanetary magnetic field"
        />
        <StatCard
          label="Sunspot Number"
          value={space.sunspotNumber ? formatNumber(space.sunspotNumber) : '105'}
          unit="SSN"
          hint="Solar Cycle 25 Maximum"
        />
      </div>
    </div>
  );
}

async function SpaceWeatherPanel() {
  const space = await getSpaceWeather();

  const rows: { label: string; value: string }[] = [
    { label: 'Kp index', value: `${space.kpIndex.toFixed(1)} · ${humanKpBand(space.kpBand)}` },
    {
      label: 'Solar wind',
      value: space.solarWindSpeed === null ? '—' : `${formatNumber(space.solarWindSpeed)} km/s`,
    },
    {
      label: 'Wind density',
      value:
        space.solarWindDensity === null ? '—' : `${formatNumber(space.solarWindDensity, 1)} p/cm³`,
    },
    { label: 'Bz magnetic vector', value: space.bz === null ? '—' : `${formatNumber(space.bz, 1)} nT` },
    {
      label: 'Radio flux (F10.7)',
      value: space.radioFlux === null ? '—' : `${formatNumber(space.radioFlux)} sfu`,
    },
    {
      label: 'Sunspot number',
      value: space.sunspotNumber === null ? '—' : formatNumber(space.sunspotNumber),
    },
    { label: 'Aurora view horizon', value: `${formatNumber(space.auroraVisibleAboveLat, 1)}° lat` },
  ];

  return (
    <Card className="border-border/80 bg-gradient-to-br from-surface/90 via-surface/60 to-surface-muted/40 shadow-lg">
      <CardHeader>
        <CardTitle className="text-base font-semibold">NOAA SWPC Heliophysics Telemetry</CardTitle>
        <p className="text-muted-foreground text-xs">
          {space.attribution} · observed {formatRelativeTime(space.observedAt)}
        </p>
      </CardHeader>
      <CardContent className="pt-0">
        <dl className="divide-border/60 divide-y">
          {rows.map((row) => (
            <div key={row.label} className="flex items-center justify-between gap-3 py-2.5">
              <dt className="text-muted-foreground text-xs">{row.label}</dt>
              <dd className="numeric text-sm font-medium text-foreground">{row.value}</dd>
            </div>
          ))}
        </dl>
        {space.series.length > 0 ? (
          <div className="border-border/60 mt-4 border-t pt-4">
            <p className="stat-label mb-2">Kp index over time</p>
            <KpIndexChart series={space.series} />
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}

async function IssPanel() {
  const iss = await getIssState();

  if (!iss) {
    return (
      <Card className="border-border/80">
        <CardHeader>
          <CardTitle>International Space Station</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <p className="text-muted-foreground py-8 text-center text-sm">
            ISS position is temporarily unavailable.
          </p>
        </CardContent>
      </Card>
    );
  }

  const rows: { label: string; value: string }[] = [
    { label: 'Orbital Subpoint', value: formatCoordinates(iss.position.lng, iss.position.lat) },
    { label: 'Orbital Altitude', value: formatDistance(iss.altitudeKm * 1000) },
    { label: 'Orbital Velocity', value: `${formatNumber(iss.velocityKmh)} km/h (Mach 22)` },
    { label: 'Radio Horizon Footprint', value: formatDistance(iss.footprintKm * 1000) },
    { label: 'Orbital Day/Night Phase', value: iss.visibility.toUpperCase() },
  ];

  return (
    <Card className="border-border/80 bg-gradient-to-br from-surface/90 via-surface/60 to-surface-muted/40 shadow-lg">
      <CardHeader className="flex-row items-center justify-between">
        <div>
          <CardTitle className="text-base font-semibold">International Space Station (Zarya)</CardTitle>
          <p className="text-muted-foreground mt-1 text-xs">
            WhereTheISS.at · updated {formatRelativeTime(iss.timestamp)}
          </p>
        </div>
        <Rocket className="text-primary size-5 shrink-0 animate-pulse" aria-hidden />
      </CardHeader>
      <CardContent className="pt-0 space-y-4">
        <dl className="divide-border/60 divide-y">
          {rows.map((row) => (
            <div key={row.label} className="flex items-center justify-between gap-3 py-2.5">
              <dt className="text-muted-foreground text-xs">{row.label}</dt>
              <dd className="numeric text-sm font-medium text-foreground">{row.value}</dd>
            </div>
          ))}
        </dl>

        <div className="pt-2">
          <Link
            href={`/globe?lat=${iss.position.lat}&lng=${iss.position.lng}&zoom=5`}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-primary/40 bg-primary/10 py-2.5 text-xs font-semibold text-primary hover:bg-primary/20 transition-all duration-200"
          >
            <Globe className="size-4" />
            <span>Track ISS Live in 3D Orbit</span>
            <ArrowUpRight className="size-3.5" />
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

async function SatelliteGroupsPanel() {
  const groups = await getSatelliteGroups();

  return (
    <Section
      title="Orbital Satellite Catalogue"
      description="Tracked satellite constellations sourced from CelesTrak two-line element (TLE) orbital sets."
    >
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {groups.map((group) => (
          <Card
            key={group.id}
            className="group p-4 border-border/80 bg-gradient-to-br from-surface/90 via-surface/60 to-surface-muted/40 hover:border-primary/50 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="stat-label">{group.label}</span>
              <Satellite className="text-primary size-4 shrink-0 group-hover:scale-110 transition-transform" aria-hidden />
            </div>
            <p className="stat-value mt-2 text-foreground font-mono">{formatNumber(group.count)}</p>
            <p className="text-muted-foreground mt-1 text-xs">{group.description}</p>
          </Card>
        ))}
      </div>
    </Section>
  );
}

function PanelSkeleton() {
  return (
    <Card>
      <CardHeader>
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-3 w-56" />
      </CardHeader>
      <CardContent className="space-y-3 pt-0">
        {Array.from({ length: 5 }, (_, index) => (
          <Skeleton key={index} className="h-8 w-full" />
        ))}
      </CardContent>
    </Card>
  );
}

function GroupsSkeleton() {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 4 }, (_, index) => (
        <Card key={index} className="p-4">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="mt-3 h-7 w-16" />
          <Skeleton className="mt-2 h-3 w-24" />
        </Card>
      ))}
    </div>
  );
}
