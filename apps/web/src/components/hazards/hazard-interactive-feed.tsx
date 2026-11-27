'use client';

import {
  formatCompact,
  formatNumber,
  formatRelativeTime,
  type HazardEvent,
  type HazardKind,
} from '@edt/shared';
import {
  ExternalLink,
  Search,
  Filter,
  Flame,
  Activity,
  AlertTriangle,
  Globe,
  ArrowUpRight,
  Radio,
  SlidersHorizontal,
  Zap,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import * as React from 'react';

import { HazardKindIcon, SeverityBadge } from '@/components/data/severity-badge';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

const KIND_LABEL: Record<HazardKind, string> = {
  earthquake: 'Earthquakes',
  wildfire: 'Wildfires',
  volcano: 'Volcanoes',
  flood: 'Floods',
  cyclone: 'Cyclones',
  drought: 'Droughts',
  landslide: 'Landslides',
  tsunami: 'Tsunamis',
};

export function HazardInteractiveFeed({
  events,
  attribution,
  fetchedAt,
}: {
  events: HazardEvent[];
  attribution: string;
  fetchedAt: string;
}) {
  const [query, setQuery] = React.useState('');
  const [selectedKind, setSelectedKind] = React.useState<HazardKind | 'all'>('all');
  const [selectedSeverity, setSelectedSeverity] = React.useState<'all' | 'severe' | 'moderate' | 'minor'>('all');
  const [minMagnitude, setMinMagnitude] = React.useState<number>(0);

  const filtered = React.useMemo(() => {
    return events.filter((e) => {
      if (selectedKind !== 'all' && e.kind !== selectedKind) return false;
      if (selectedSeverity === 'severe' && !(e.severity === 'high' || e.severity === 'extreme')) return false;
      if (selectedSeverity === 'moderate' && e.severity !== 'moderate') return false;
      if (selectedSeverity === 'minor' && e.severity !== 'low') return false;

      if (minMagnitude > 0 && e.kind === 'earthquake' && (e.magnitude ?? 0) < minMagnitude) {
        return false;
      }

      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          e.title.toLowerCase().includes(q) ||
          (e.place && e.place.toLowerCase().includes(q)) ||
          e.kind.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [events, query, selectedKind, selectedSeverity, minMagnitude]);

  const totalSevere = events.filter((e) => e.severity === 'high' || e.severity === 'extreme').length;
  const totalWildfires = events.filter((e) => e.kind === 'wildfire').length;
  const totalQuakes = events.filter((e) => e.kind === 'earthquake').length;

  return (
    <div className="space-y-6">
      {/* Top Telemetry KPI Row */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <Card className="p-5 border-border/80 bg-gradient-to-br from-surface/95 via-rose-500/[0.05] to-surface-muted/50 hover:border-rose-500/50 transition-all duration-300 shadow-md hover:shadow-xl">
          <div className="flex items-center justify-between">
            <span className="stat-label">Critical & High</span>
            <AlertTriangle className="size-4 text-rose-400" />
          </div>
          <p className="stat-value mt-2 text-rose-400 font-extrabold">{formatNumber(totalSevere)}</p>
          <p className="text-muted-foreground mt-1 text-xs">Immediate global alert level</p>
        </Card>

        <Card className="p-5 border-border/80 bg-gradient-to-br from-surface/95 via-amber-500/[0.05] to-surface-muted/50 hover:border-amber-500/50 transition-all duration-300 shadow-md hover:shadow-xl">
          <div className="flex items-center justify-between">
            <span className="stat-label">Earthquakes</span>
            <Activity className="size-4 text-amber-400" />
          </div>
          <p className="stat-value mt-2 text-foreground font-extrabold">{formatNumber(totalQuakes)}</p>
          <p className="text-muted-foreground mt-1 text-xs">USGS seismic network 72h</p>
        </Card>

        <Card className="p-5 border-border/80 bg-gradient-to-br from-surface/95 via-orange-500/[0.05] to-surface-muted/50 hover:border-orange-500/50 transition-all duration-300 shadow-md hover:shadow-xl">
          <div className="flex items-center justify-between">
            <span className="stat-label">Active Wildfires</span>
            <Flame className="size-4 text-orange-400" />
          </div>
          <p className="stat-value mt-2 text-foreground font-extrabold">{formatNumber(totalWildfires)}</p>
          <p className="text-muted-foreground mt-1 text-xs">NASA FIRMS thermal anomalies</p>
        </Card>

        <Card className="p-5 border-border/80 bg-gradient-to-br from-surface/95 via-sky-500/[0.05] to-surface-muted/50 hover:border-sky-500/50 transition-all duration-300 shadow-md hover:shadow-xl">
          <div className="flex items-center justify-between">
            <span className="stat-label">Fused Feed Total</span>
            <Radio className="size-4 text-sky-400" />
          </div>
          <p className="stat-value mt-2 text-foreground font-extrabold">{formatNumber(events.length)}</p>
          <p className="text-muted-foreground mt-1 text-xs">Updated {formatRelativeTime(fetchedAt)}</p>
        </Card>
      </motion.div>

      {/* Interactive Filter Bar */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="rounded-2xl border border-primary/30 bg-gradient-to-r from-surface/95 via-surface/85 to-surface-muted/50 p-5 shadow-2xl backdrop-blur-xl space-y-4"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-xs">
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search location, fault line, or title…"
              leading={<Search className="text-muted-foreground size-4" />}
              className="h-9.5 text-xs bg-surface/50"
            />
          </div>

          {/* Severity selector pills */}
          <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-surface-muted/50 border border-border/50">
            <SlidersHorizontal className="size-3.5 text-muted-foreground ml-1.5 mr-1" />
            <button
              type="button"
              onClick={() => setSelectedSeverity('all')}
              className={cn(
                'rounded-lg px-3 py-1 text-xs font-semibold transition-all duration-200',
                selectedSeverity === 'all'
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              All Severities
            </button>
            <button
              type="button"
              onClick={() => setSelectedSeverity('severe')}
              className={cn(
                'rounded-lg px-3 py-1 text-xs font-semibold transition-all duration-200',
                selectedSeverity === 'severe'
                  ? 'bg-rose-500 text-white shadow-md shadow-rose-500/30'
                  : 'text-rose-400 hover:bg-rose-500/10',
              )}
            >
              Critical & High ({totalSevere})
            </button>
            <button
              type="button"
              onClick={() => setSelectedSeverity('moderate')}
              className={cn(
                'rounded-lg px-3 py-1 text-xs font-semibold transition-all duration-200',
                selectedSeverity === 'moderate'
                  ? 'bg-amber-500 text-white shadow-md'
                  : 'text-amber-400 hover:bg-amber-500/10',
              )}
            >
              Moderate
            </button>
          </div>
        </div>

        {/* Kind selector pills & Magnitude Filter */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedKind('all')}
              className={cn(
                'rounded-full px-3.5 py-1 text-xs font-semibold transition-colors border',
                selectedKind === 'all'
                  ? 'bg-primary/20 text-primary border-primary/50'
                  : 'bg-surface-muted/60 text-muted-foreground border-border/50 hover:bg-surface-strong',
              )}
            >
              All Hazards ({events.length})
            </button>
            {(['earthquake', 'wildfire', 'volcano', 'cyclone', 'flood'] as HazardKind[]).map((kind) => {
              const count = events.filter((e) => e.kind === kind).length;
              if (count === 0) return null;
              return (
                <button
                  key={kind}
                  type="button"
                  onClick={() => setSelectedKind(kind)}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold transition-all duration-200 border',
                    selectedKind === kind
                      ? 'bg-primary/20 text-primary border-primary/50 shadow-sm scale-105'
                      : 'bg-surface-muted/60 text-muted-foreground border-border/50 hover:bg-surface-strong',
                  )}
                >
                  <HazardKindIcon kind={kind} className="size-3.5" />
                  <span>{KIND_LABEL[kind]}</span>
                  <span className="opacity-70 text-[10px]">({count})</span>
                </button>
              );
            })}
          </div>

          {/* Quick magnitude filter pills for quakes */}
          <div className="flex items-center gap-1 text-xs">
            <span className="text-muted-foreground text-[11px] mr-1">Magnitude:</span>
            {[0, 4.5, 5.5].map((mag) => (
              <button
                key={mag}
                type="button"
                onClick={() => setMinMagnitude(mag)}
                className={cn(
                  'px-2 py-0.5 rounded text-[10px] font-mono font-semibold border transition-all',
                  minMagnitude === mag
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-surface/80 border-border/50 text-muted-foreground hover:bg-surface-strong',
                )}
              >
                {mag === 0 ? 'All' : `M${mag}+`}
              </button>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Events List */}
      {filtered.length === 0 ? (
        <Card className="p-10 text-center border-dashed">
          <p className="text-sm font-medium">No hazard telemetry matches your filter criteria.</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSelectedKind('all');
              setSelectedSeverity('all');
              setMinMagnitude(0);
            }}
            className="text-primary mt-3 text-xs hover:underline font-semibold"
          >
            Reset all filters
          </button>
        </Card>
      ) : (
        <Card className="border-border/80 overflow-hidden shadow-2xl">
          <CardContent className="p-0">
            <ul className="divide-border/60 divide-y">
              {filtered.slice(0, 50).map((event) => (
                <HazardItem key={event.id} event={event} />
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      <p className="text-muted-foreground text-xs text-right font-mono">
        Showing top {Math.min(filtered.length, 50)} of {filtered.length} incidents · Source: {attribution}
      </p>
    </div>
  );
}

function HazardItem({ event }: { event: HazardEvent }) {
  const isSevere = event.severity === 'high' || event.severity === 'extreme';

  const metrics = [
    event.magnitude !== undefined ? `M${event.magnitude.toFixed(1)}` : null,
    event.depthKm !== undefined ? `${formatNumber(event.depthKm)} km deep` : null,
    event.frpMw !== undefined ? `${formatNumber(event.frpMw)} MW radiated` : null,
    event.affectedPopulation !== undefined
      ? `${formatCompact(event.affectedPopulation)} affected`
      : null,
  ].filter((entry): entry is string => entry !== null);

  return (
    <li
      className={cn(
        'group flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 transition-all duration-200 hover:bg-surface-strong/70',
        isSevere && 'bg-rose-500/[0.03]',
      )}
    >
      <div className="flex items-start gap-3.5 min-w-0 flex-1">
        <span
          className={cn(
            'relative mt-0.5 inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-border/60 shadow-md transition-transform duration-200 group-hover:scale-110',
            isSevere ? 'bg-rose-500/15 text-rose-400 border-rose-500/40 shadow-[0_0_12px_rgba(244,63,94,0.3)]' : 'bg-surface-muted text-muted-foreground',
          )}
        >
          <HazardKindIcon kind={event.kind} className="size-4.5" />
          {isSevere && (
            <span className="absolute -top-1 -right-1 size-2.5 rounded-full bg-rose-500 animate-ping" />
          )}
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="truncate text-sm font-bold text-foreground group-hover:text-primary transition-colors">
              {event.title}
            </p>
          </div>
          <p className="text-muted-foreground mt-1 truncate text-xs">
            <span className="font-semibold text-foreground/90">
              {event.place ?? `${event.location.lat.toFixed(2)}, ${event.location.lng.toFixed(2)}`}
            </span>
            {' · '}
            {formatRelativeTime(event.startedAt)}
            {metrics.length > 0 ? (
              <span className="text-primary font-mono text-[11px] ml-2 font-bold bg-primary/10 px-2 py-0.5 rounded">
                {metrics.join(' · ')}
              </span>
            ) : null}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <SeverityBadge severity={event.severity} />

        {/* Quick jump to 3D Orbit */}
        <Link
          href={`/globe?lat=${event.location.lat}&lng=${event.location.lng}&zoom=7`}
          className="inline-flex items-center gap-1.5 rounded-lg border border-border/80 bg-surface-muted/80 px-3 py-1 text-xs font-semibold text-foreground hover:border-primary/50 hover:bg-surface-strong transition-all duration-200"
        >
          <Globe className="size-3.5 text-primary" />
          <span>Orbit</span>
        </Link>

        {event.sourceUrl ? (
          <a
            href={event.sourceUrl}
            target="_blank"
            rel="noreferrer noopener"
            className="text-muted-foreground hover:text-foreground rounded p-1.5 transition-colors"
            aria-label={`Open source report for ${event.title}`}
          >
            <ExternalLink className="size-3.5" aria-hidden />
          </a>
        ) : null}
      </div>
    </li>
  );
}
