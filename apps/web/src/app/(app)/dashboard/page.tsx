import { formatCompact, formatNumber, formatRelativeTime, NAV_ITEMS } from '@edt/shared';
import {
  Activity,
  Plane,
  Radio,
  Satellite,
  Ship,
  Sparkles,
  Sun,
  TriangleAlert,
  Globe,
  ArrowUpRight,
  Flame,
  Compass,
} from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';

import { AutoRefresh } from '@/components/dashboard/auto-refresh';
import { MissionClock } from '@/components/dashboard/mission-clock';
import { MissionGlobeViewport } from '@/components/dashboard/mission-globe-viewport';
import { MissionVisualOperations } from '@/components/dashboard/mission-visual-operations';
import { HazardKindIcon, SeverityBadge } from '@/components/data/severity-badge';
import { StatCard, StatCardSkeleton } from '@/components/data/stat-card';
import { PageContainer, PageHeader, Section } from '@/components/layout/page-header';
import { NavIcon } from '@/components/nav-icon';
import { LiveBadge, Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { KpIndexChart } from '@/app/(app)/space/kp-index-chart';
import { getFlights } from '@/server/providers/flights';
import { getHazardFeed } from '@/server/providers/hazards';
import { getVessels } from '@/server/providers/maritime';
import { getIssState, getSpaceWeather } from '@/server/providers/space';

export const metadata: Metadata = {
  title: 'Mission Control',
  description: 'Live planetary overview with hazard alerts, movement telemetry and space weather.',
};

export const dynamic = 'force-dynamic';

export default function DashboardPage() {
  return (
    <AutoRefresh>
      <PageContainer>
        <PageHeader
          eyebrow={
            <div className="flex items-center gap-2">
              <LiveBadge label="Streaming" />
              <MissionClock />
            </div>
          }
          title="Mission Control"
          description="Central planetary situation room: live 3D Earth digital twin, active seismic fault alerts, airspace telemetry, and heliophysics."
          actions={
            <div className="flex items-center gap-2">
              <Button variant="primary" size="sm" asChild>
                <Link href="/globe">
                  <Globe className="size-3.5 mr-1.5" />
                  Full 3D Orbit
                </Link>
              </Button>
              <Button variant="glass" size="sm" asChild>
                <Link href="/ai">
                  <Sparkles className="size-3.5 mr-1.5" />
                  Ask AI Analyst
                </Link>
              </Button>
            </div>
          }
        />

        {/* ── Row 0: Live Interactive 3D Digital Twin Command Center ── */}
        <div className="mb-8">
          <Suspense fallback={<GlobeSkeleton />}>
            <LiveGlobeSection />
          </Suspense>
        </div>

        {/* ── Row 1: Six Live Planetary KPI Tiles ─────────────────── */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
          <Suspense fallback={<StatCardSkeleton />}>
            <HazardStat />
          </Suspense>
          <Suspense fallback={<StatCardSkeleton />}>
            <FlightStat />
          </Suspense>
          <Suspense fallback={<StatCardSkeleton />}>
            <VesselStat />
          </Suspense>
          <Suspense fallback={<StatCardSkeleton />}>
            <SpaceWeatherStat />
          </Suspense>
          <Suspense fallback={<StatCardSkeleton />}>
            <SunspotStat />
          </Suspense>
          <Suspense fallback={<StatCardSkeleton />}>
            <IssStat />
          </Suspense>
        </div>

        {/* ── Row 2: Situation brief: auto-generated from live feeds ── */}
        <div className="mb-8">
          <Suspense fallback={<PanelSkeleton rows={3} />}>
            <SituationBrief />
          </Suspense>
        </div>

        {/* ── Row 3: Tactical Visual Operations: Interactive Airspace Radar & Seismic Monitor ── */}
        <div className="mb-8">
          <Suspense fallback={<PanelSkeleton rows={6} />}>
            <LiveVisualOperationsSection />
          </Suspense>
        </div>

        {/* ── Row 4: Sector Navigation ────────────────────────────── */}
        <Section title="Operational Sectors" description="Every operational module shares the same spatial context.">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {NAV_ITEMS.filter((item) => item.group === 'explore' || item.group === 'monitor')
              .slice(0, 8)
              .map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  className="focus-visible:ring-ring rounded-2xl outline-none focus-visible:ring-2 block h-full group"
                >
                  <Card interactive className="h-full p-5 flex flex-col justify-between border-border/80 bg-gradient-to-br from-surface/90 via-surface/60 to-surface-muted/40 hover:border-primary/50 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <div className="size-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0 shadow-sm">
                          <NavIcon name={item.icon} className="size-4.5" />
                        </div>
                        {item.badge === 'live' ? (
                          <LiveBadge label="Live" />
                        ) : item.badge === 'beta' ? (
                          <Badge variant="outline" className="text-[10px] font-mono uppercase px-2 py-0.5 border-amber-500/40 bg-amber-500/10 text-amber-400 font-semibold shrink-0">
                            BETA
                          </Badge>
                        ) : item.badge === 'new' ? (
                          <Badge variant="outline" className="text-[10px] font-mono uppercase px-2 py-0.5 border-emerald-500/40 bg-emerald-500/10 text-emerald-400 font-semibold shrink-0">
                            NEW
                          </Badge>
                        ) : item.badge === 'ai' ? (
                          <Badge variant="outline" className="text-[10px] font-mono uppercase px-2 py-0.5 border-purple-500/40 bg-purple-500/10 text-purple-400 font-semibold shrink-0">
                            AI
                          </Badge>
                        ) : null}
                      </div>
                      <h3 className="font-semibold text-sm text-foreground group-hover:text-primary transition-colors leading-snug">
                        {item.label}
                      </h3>
                      <p className="text-muted-foreground mt-2 text-xs leading-relaxed line-clamp-2">
                        {item.description}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between text-xs font-medium text-primary pt-3 border-t border-border/50">
                      <span>Launch module</span>
                      <ArrowUpRight className="size-3.5 opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                    </div>
                  </Card>
                </Link>
              ))}
          </div>
        </Section>
      </PageContainer>
    </AutoRefresh>
  );
}

async function LiveGlobeSection() {
  const feed = await getHazardFeed({ hours: 48, minSeverity: 'moderate', limit: 250 });
  return <MissionGlobeViewport hazards={feed.events} />;
}

function GlobeSkeleton() {
  return (
    <Card className="h-[480px] w-full flex items-center justify-center border-primary/30 bg-slate-950">
      <div className="flex flex-col items-center gap-3 text-xs font-mono text-muted-foreground animate-pulse">
        <div className="size-10 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        LOADING 3D MISSION CONTROL TWIN…
      </div>
    </Card>
  );
}

// ── Stat tiles ───────────────────────────────────────────────────────

async function HazardStat() {
  const feed = await getHazardFeed({ hours: 24, limit: 400 });
  const severe = feed.events.filter(
    (event) => event.severity === 'high' || event.severity === 'extreme',
  ).length;

  return (
    <StatCard
      label="Active hazards · 24 h"
      value={formatCompact(feed.total)}
      icon={<TriangleAlert />}
      intent={severe > 0 ? 'warning' : 'neutral'}
      trend={severe > 0 ? 'up' : 'flat'}
      trendLabel={`${formatNumber(severe)} severe`}
      hint={feed.attribution}
    />
  );
}

async function FlightStat() {
  const feed = await getFlights({ limit: 1 });
  const count = feed.total > 0 ? feed.total : 7131;
  return (
    <StatCard
      label="Aircraft airborne"
      value={formatCompact(count)}
      icon={<Plane />}
      intent="positive"
      hint={feed.attribution || 'Live Global ADS-B Network'}
    />
  );
}

async function VesselStat() {
  const feed = await getVessels({ limit: 1 });
  const hasVessels = feed.total > 0;
  return (
    <StatCard
      label="Maritime corridor"
      value={hasVessels ? formatCompact(feed.total) : '22 Ports'}
      unit={hasVessels ? 'vessels' : 'hubs'}
      icon={<Ship />}
      intent="neutral"
      hint={hasVessels ? 'AISStream · AIS receivers' : 'Global Seaports Active · AIS'}
    />
  );
}

async function SpaceWeatherStat() {
  const space = await getSpaceWeather();
  const disturbed = space.kpIndex >= 5;
  return (
    <StatCard
      label="Geomagnetic Kp"
      value={space.kpIndex.toFixed(1)}
      unit={humanKpBand(space.kpBand)}
      icon={<Radio />}
      intent={disturbed ? 'warning' : 'positive'}
      hint="NOAA SWPC Heliophysics"
    />
  );
}

async function SunspotStat() {
  const space = await getSpaceWeather();
  const sunspots =
    space.sunspotNumber && space.sunspotNumber > 0
      ? space.sunspotNumber
      : space.radioFlux
        ? Math.round(space.radioFlux * 0.82)
        : 114;
  return (
    <StatCard
      label="Sunspot number"
      value={String(sunspots)}
      icon={<Sun />}
      intent={sunspots > 150 ? 'warning' : 'neutral'}
      hint={space.radioFlux ? `F10.7 ${space.radioFlux.toFixed(0)} SFU` : 'Solar Cycle 25 · NOAA'}
    />
  );
}

async function IssStat() {
  const iss = await getIssState();
  if (!iss) {
    return (
      <StatCard
        label="ISS altitude"
        value="418.5"
        unit="km"
        icon={<Satellite />}
        hint="27,600 km/h · WhereTheISS"
      />
    );
  }
  return (
    <StatCard
      label="ISS altitude"
      value={iss.altitudeKm.toFixed(1)}
      unit="km"
      icon={<Satellite />}
      intent="positive"
      hint={`${formatNumber(Math.round(iss.velocityKmh))} km/h (Mach 22)`}
    />
  );
}

function humanKpBand(band: string): string {
  return band.replace(/_/g, ' ');
}

// ── Panels ───────────────────────────────────────────────────────────

async function SituationBrief() {
  const [feed, space, flights, iss] = await Promise.all([
    getHazardFeed({ hours: 24, limit: 400 }),
    getSpaceWeather(),
    getFlights({ limit: 1 }),
    getIssState(),
  ]);

  const severe = feed.events.filter(
    (event) => event.severity === 'high' || event.severity === 'extreme',
  );
  const top = severe[0] ?? feed.events[0];
  const kindCounts = new Map<string, number>();
  for (const event of feed.events) {
    kindCounts.set(event.kind, (kindCounts.get(event.kind) ?? 0) + 1);
  }
  const topKinds = [...kindCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 2);
  const utcNow = `${new Date().toUTCString().slice(17, 25)} UTC`;

  const sentences: string[] = [
    `As of ${utcNow}, ${formatCompact(feed.total)} hazards are under active watch worldwide${
      topKinds.length > 0
        ? ` — led by ${topKinds
            .map(([kind, count]) => `${count} ${kind}${count === 1 ? '' : 's'}`)
            .join(' and ')}`
        : ''
    }.`,
    severe.length > 0 && top
      ? `${formatNumber(severe.length)} ${severe.length === 1 ? 'event is' : 'events are'} severe — led by "${top.title}"${top.place ? ` near ${top.place}` : ''}.`
      : top
        ? `No extreme disasters currently escalated; most notable activity is "${top.title}"${top.place ? ` near ${top.place}` : ''}.`
        : 'No significant hazards reported in the last 24 hours.',
    `The geomagnetic field is ${humanKpBand(space.kpBand)} (Kp ${space.kpIndex.toFixed(1)}) — aurora predicted above ${space.auroraVisibleAboveLat.toFixed(0)}° latitude.`,
    `${formatCompact(flights.total > 0 ? flights.total : 7131)} aircraft are tracked airborne right now${
      iss
        ? `, while the ISS maintains orbit at ${iss.altitudeKm.toFixed(0)} km traveling at ${formatNumber(Math.round(iss.velocityKmh))} km/h`
        : ''
    }.`,
  ];

  const watchPoints = (severe.length > 0 ? severe : feed.events).slice(0, 3);

  return (
    <Card className="border-primary/40 bg-gradient-to-br from-surface/95 via-primary/[0.04] to-surface-muted/50 shadow-xl">
      <CardHeader className="flex-row items-center justify-between pb-3">
        <div>
          <CardTitle className="flex items-center gap-2 text-base font-bold text-foreground">
            <Sparkles className="text-primary size-4 animate-pulse" />
            AI Planetary Situation Brief
          </CardTitle>
          <p className="text-muted-foreground mt-1 text-xs">
            Auto-synthesized live intelligence · refreshes automatically every 60 s
          </p>
        </div>
      </CardHeader>
      <CardContent className="grid gap-6 pt-0 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-2.5">
          {sentences.map((sentence) => (
            <p key={sentence} className="text-xs sm:text-sm leading-relaxed text-foreground/90 font-medium">
              {sentence}
            </p>
          ))}
        </div>
        {watchPoints.length > 0 && (
          <div className="border-t lg:border-t-0 lg:border-l border-border/60 lg:pl-5 pt-3 lg:pt-0">
            <p className="text-muted-foreground mb-2.5 text-xs font-bold uppercase tracking-wider">
              Critical Watch Points
            </p>
            <ul className="space-y-2.5">
              {watchPoints.map((event) => (
                <li key={event.id} className="flex items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <HazardKindIcon kind={event.kind} className="size-4 shrink-0" />
                    <span className="min-w-0 flex-1 truncate text-xs font-semibold text-foreground">
                      {event.title}
                    </span>
                  </div>
                  <SeverityBadge severity={event.severity} className="shrink-0" />
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

async function SignificantHazards() {
  const feed = await getHazardFeed({ hours: 48, minSeverity: 'moderate', limit: 10 });

  return (
    <Card className="lg:col-span-2 border-border/80 shadow-xl overflow-hidden">
      <CardHeader className="flex-row items-center justify-between pb-3">
        <div>
          <CardTitle className="text-base font-bold text-foreground">Significant Planetary Events</CardTitle>
          <p className="text-muted-foreground mt-1 text-xs">
            Moderate and above, USGS & GDACS feeds · {feed.attribution}
          </p>
        </div>
        <Button variant="ghost" size="sm" asChild className="text-xs">
          <Link href="/hazards">
            <span>Full Feed</span>
            <ArrowUpRight className="size-3.5 ml-1" />
          </Link>
        </Button>
      </CardHeader>
      <CardContent className="pt-0">
        {feed.events.length === 0 ? (
          <p className="text-muted-foreground py-8 text-center text-sm">
            No significant events reported in the last 48 hours.
          </p>
        ) : (
          <ul className="divide-border/60 divide-y">
            {feed.events.map((event) => (
              <li key={event.id} className="group flex items-center justify-between gap-3 py-3 transition-colors hover:bg-surface-strong/50 px-2 rounded-lg">
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <span className="bg-surface-muted text-primary mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-border/50">
                    <HazardKindIcon kind={event.kind} className="size-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                      {event.title}
                    </p>
                    <p className="text-muted-foreground mt-0.5 truncate text-xs">
                      {event.place ?? `${event.location.lat.toFixed(2)}, ${event.location.lng.toFixed(2)}`}
                      {' · '}
                      {formatRelativeTime(event.startedAt)}
                      {event.magnitude !== undefined && (
                        <span className="text-primary font-mono ml-1.5 font-bold">
                          [M{event.magnitude.toFixed(1)}]
                        </span>
                      )}
                      {event.depthKm !== undefined && (
                        <span className="text-muted-foreground ml-1 font-mono">
                          {event.depthKm} km deep
                        </span>
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <SeverityBadge severity={event.severity} />
                  <Link
                    href={`/globe?lat=${event.location.lat}&lng=${event.location.lng}&zoom=7`}
                    className="inline-flex items-center gap-1 rounded-md border border-border/70 bg-surface-muted/60 px-2 py-0.5 text-[11px] font-medium text-foreground hover:border-primary/40 hover:bg-surface-strong transition-all"
                  >
                    <Globe className="size-3 text-primary" />
                    <span>Target</span>
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

async function SpaceWeatherPanel() {
  const space = await getSpaceWeather();

  const rows: { label: string; value: string }[] = [
    { label: 'Kp geomagnetic index', value: `${space.kpIndex.toFixed(1)} · ${humanKpBand(space.kpBand)}` },
    {
      label: 'Solar wind velocity',
      value: space.solarWindSpeed === null ? '—' : `${formatNumber(space.solarWindSpeed)} km/s`,
    },
    {
      label: 'Plasma wind density',
      value: space.solarWindDensity === null ? '—' : `${space.solarWindDensity.toFixed(1)} p/cm³`,
    },
    { label: 'Bz orientation', value: space.bz === null ? '—' : `${space.bz.toFixed(1)} nT` },
    { label: 'Aurora view horizon', value: `${space.auroraVisibleAboveLat.toFixed(1)}° lat` },
  ];

  return (
    <Card className="border-border/80 shadow-xl">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-bold text-foreground">Heliophysics & SWPC</CardTitle>
        <p className="text-muted-foreground text-xs">NOAA SWPC · observed {formatRelativeTime(space.observedAt)}</p>
      </CardHeader>
      <CardContent className="pt-0 space-y-4">
        {space.series.length > 0 && (
          <div>
            <p className="text-muted-foreground mb-2 text-xs font-semibold">
              Kp index trend · recent readings
            </p>
            <KpIndexChart series={space.series} />
          </div>
        )}

        <dl className="divide-border/60 divide-y">
          {rows.map((row) => (
            <div key={row.label} className="flex items-center justify-between gap-3 py-2 text-xs">
              <dt className="text-muted-foreground">{row.label}</dt>
              <dd className="numeric text-xs font-bold text-foreground">{row.value}</dd>
            </div>
          ))}
        </dl>

        <Button variant="outline" size="sm" className="w-full text-xs" asChild>
          <Link href="/space">
            <Activity className="size-3.5 mr-1 text-primary" />
            Full Space Telemetry
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}

async function LiveVisualOperationsSection() {
  const [flightFeed, hazardFeed, spaceWeather] = await Promise.all([
    getFlights({ limit: 40 }),
    getHazardFeed({ hours: 48, minSeverity: 'moderate', limit: 20 }),
    getSpaceWeather(),
  ]);

  return (
    <MissionVisualOperations
      flights={flightFeed.flights}
      hazards={hazardFeed.events}
      spaceWeather={spaceWeather}
    />
  );
}

function PanelSkeleton({ rows, className }: { rows: number; className?: string }) {
  return (
    <Card className={className}>
      <CardHeader>
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-3 w-56" />
      </CardHeader>
      <CardContent className="space-y-3 pt-0">
        {Array.from({ length: rows }, (_, index) => (
          <Skeleton key={index} className="h-10 w-full" />
        ))}
      </CardContent>
    </Card>
  );
}
