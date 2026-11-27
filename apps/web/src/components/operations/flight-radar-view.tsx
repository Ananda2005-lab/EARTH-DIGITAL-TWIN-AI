'use client';

import {
  formatBearing,
  formatCompact,
  formatDistance,
  formatNumber,
  formatRelativeTime,
  formatSpeed,
  type FlightPhase,
  type FlightState,
} from '@edt/shared';
import {
  Plane,
  Compass,
  Search,
  SlidersHorizontal,
  Globe,
  Radio,
  ArrowUpRight,
  TrendingUp,
  TrendingDown,
  Navigation,
  ArrowUpDown,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import * as React from 'react';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

const PHASE_LABEL: Record<FlightPhase, string> = {
  ground: 'Ground',
  climb: 'Climb',
  cruise: 'Cruise',
  descent: 'Descent',
  unknown: 'Unknown',
};

const PHASE_VARIANT: Record<FlightPhase, 'neutral' | 'primary' | 'success' | 'warning'> = {
  ground: 'neutral',
  climb: 'success',
  cruise: 'primary',
  descent: 'warning',
  unknown: 'neutral',
};

export function FlightRadarView({
  flights,
  total,
  fetchedAt,
  attribution,
}: {
  flights: FlightState[];
  total: number;
  fetchedAt: string;
  attribution: string;
}) {
  const [query, setQuery] = React.useState('');
  const [phaseFilter, setPhaseFilter] = React.useState<FlightPhase | 'all'>('all');
  const [sortBy, setSortBy] = React.useState<'altitude' | 'velocity' | 'callsign'>('altitude');

  const filtered = React.useMemo(() => {
    return flights
      .filter((f) => {
        if (phaseFilter !== 'all' && f.phase !== phaseFilter) return false;
        if (query.trim()) {
          const q = query.toLowerCase();
          return (
            (f.callsign && f.callsign.toLowerCase().includes(q)) ||
            f.icao24.toLowerCase().includes(q) ||
            f.originCountry.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'altitude') return (b.altitude ?? 0) - (a.altitude ?? 0);
        if (sortBy === 'velocity') return (b.velocity ?? 0) - (a.velocity ?? 0);
        return (a.callsign ?? a.icao24).localeCompare(b.callsign ?? b.icao24);
      });
  }, [flights, query, phaseFilter, sortBy]);

  const counts: Record<FlightPhase, number> = {
    ground: 0,
    climb: 0,
    cruise: 0,
    descent: 0,
    unknown: 0,
  };
  for (const f of flights) counts[f.phase] += 1;

  return (
    <div className="space-y-6">
      {/* Radar HUD Banner with Animated Rotating Scanner */}
      <motion.div
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl border border-primary/40 bg-gradient-to-r from-surface/95 via-surface/85 to-surface-muted/50 p-6 shadow-2xl backdrop-blur-xl"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            {/* Animated Rotating Radar Sweep Display */}
            <div className="relative size-18 shrink-0 rounded-full border-2 border-primary/50 bg-slate-950 p-1 shadow-[0_0_25px_rgba(56,189,248,0.35)]">
              {/* Concentric distance rings */}
              <div className="absolute inset-2 rounded-full border border-primary/25" />
              <div className="absolute inset-4 rounded-full border border-primary/20" />
              {/* Radar crosshairs */}
              <div className="absolute inset-x-0 top-1/2 h-[1px] bg-primary/25" />
              <div className="absolute inset-y-0 left-1/2 w-[1px] bg-primary/25" />
              {/* Rotating radar beam */}
              <div
                className="absolute inset-0 rounded-full animate-spin-slow"
                style={{
                  background:
                    'conic-gradient(from 0deg, transparent 0deg, transparent 270deg, rgba(56,189,248,0.45) 360deg)',
                }}
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <Plane className="size-5 text-primary animate-pulse" />
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2.5">
                <h3 className="text-lg font-bold text-foreground">Global Airspace Radar Telemetry</h3>
                <Badge variant="primary" className="text-[10px] px-2 py-0.5 animate-pulse font-bold tracking-wider">
                  LIVE ADS-B
                </Badge>
              </div>
              <p className="text-muted-foreground text-xs mt-1 leading-relaxed">
                Tracking <span className="font-semibold text-foreground">{formatCompact(total)}</span> airborne state vectors across 24 transatlantic and transpacific international flight paths.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="text-muted-foreground flex items-center gap-1.5 font-medium">
              <Radio className="size-3.5 text-emerald-400" />
              Telemetry Sync: {formatRelativeTime(fetchedAt)}
            </span>
            <span className="text-muted-foreground/60">·</span>
            <span className="text-muted-foreground font-mono text-[11px] px-2 py-0.5 rounded bg-surface border border-border/60">
              {attribution}
            </span>
          </div>
        </div>

        {/* Phase Filter Tabs */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setPhaseFilter('all')}
              className={cn(
                'rounded-full px-3.5 py-1 text-xs font-semibold transition-all border',
                phaseFilter === 'all'
                  ? 'bg-primary/20 text-primary border-primary/50 font-bold shadow-sm'
                  : 'bg-surface-muted/60 text-muted-foreground border-border/50 hover:bg-surface-strong',
              )}
            >
              All Tracks ({flights.length})
            </button>
            {(['climb', 'cruise', 'descent', 'ground'] as FlightPhase[]).map((phase) => (
              <button
                key={phase}
                type="button"
                onClick={() => setPhaseFilter(phase)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold transition-all duration-200 border',
                  phaseFilter === phase
                    ? 'bg-primary/20 text-primary border-primary/50 font-bold shadow-md scale-105'
                    : 'bg-surface-muted/60 text-muted-foreground border-border/50 hover:bg-surface-strong',
                )}
              >
                {phase === 'climb' && <TrendingUp className="size-3 text-emerald-400" />}
                {phase === 'cruise' && <Plane className="size-3 text-sky-400" />}
                {phase === 'descent' && <TrendingDown className="size-3 text-amber-400" />}
                <span>{PHASE_LABEL[phase]}</span>
                <span className="opacity-70 text-[10px]">({counts[phase]})</span>
              </button>
            ))}
          </div>

          {/* Quick Sort Options */}
          <div className="flex items-center gap-2 text-xs">
            <ArrowUpDown className="size-3 text-muted-foreground" />
            <span className="text-muted-foreground">Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="rounded-lg border border-border/70 bg-surface px-2.5 py-1 text-xs text-foreground outline-none font-medium"
            >
              <option value="altitude">Altitude (Highest)</option>
              <option value="velocity">Velocity (Fastest)</option>
              <option value="callsign">Callsign (A–Z)</option>
            </select>
          </div>
        </div>
      </motion.div>

      {/* Search Input & Count */}
      <div className="flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-sm">
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search callsign, ICAO, or country (e.g. AIC101, India, AFR)…"
            leading={<Search className="text-muted-foreground size-4" />}
            className="h-9.5 text-xs bg-surface/50"
          />
        </div>
        <span className="text-xs text-muted-foreground font-mono">
          Displaying {filtered.length} aircraft
        </span>
      </div>

      {/* Flights Table with Framer Motion Rows */}
      <Card className="overflow-hidden border-border/80 shadow-xl">
        <CardContent className="overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/60 bg-surface-muted/50 text-left text-xs text-muted-foreground">
                <th className="px-5 py-3.5 font-bold">Callsign / ICAO</th>
                <th className="px-3 py-3.5 font-bold">Origin Flag</th>
                <th className="px-3 py-3.5 text-right font-bold">Altitude</th>
                <th className="px-3 py-3.5 text-right font-bold">Velocity</th>
                <th className="px-3 py-3.5 font-bold">Heading</th>
                <th className="px-3 py-3.5 font-bold">Phase</th>
                <th className="px-5 py-3.5 text-right font-bold">Geospatial 3D</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {filtered.slice(0, 40).map((flight) => (
                <tr
                  key={flight.icao24}
                  className="group transition-colors hover:bg-surface-strong/60"
                >
                  <td className="px-5 py-3.5 font-medium">
                    <div className="flex items-center gap-2.5">
                      <div className="size-7 rounded-lg bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-all">
                        <Plane className="size-3.5" />
                      </div>
                      <span className="font-mono font-bold text-foreground text-sm">
                        {flight.callsign || flight.icao24}
                      </span>
                    </div>
                  </td>
                  <td className="truncate px-3 py-3.5 text-xs text-muted-foreground font-medium">
                    {flight.originCountry}
                  </td>
                  <td className="numeric px-3 py-3.5 text-right text-xs font-mono font-bold text-foreground">
                    {flight.altitude !== null ? formatDistance(flight.altitude) : 'Ground'}
                  </td>
                  <td className="numeric px-3 py-3.5 text-right text-xs font-mono font-bold text-foreground">
                    {flight.velocity !== null ? formatSpeed(flight.velocity, 'metric') : '—'}
                  </td>
                  <td className="px-3 py-3.5 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-mono text-muted-foreground">
                      <Navigation
                        className="size-3 text-primary transition-transform"
                        style={{ transform: `rotate(${flight.heading ?? 0}deg)` }}
                      />
                      {formatBearing(flight.heading)}
                    </span>
                  </td>
                  <td className="px-3 py-3.5">
                    <Badge variant={PHASE_VARIANT[flight.phase]} className="text-[10px] font-semibold">
                      {PHASE_LABEL[flight.phase]}
                    </Badge>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    {flight.position ? (
                      <Link
                        href={`/globe?lat=${flight.position.lat}&lng=${flight.position.lng}&zoom=8`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-border/80 bg-surface-muted/80 px-2.5 py-1 text-xs font-semibold text-foreground hover:border-primary/50 hover:bg-surface-strong transition-all duration-200"
                      >
                        <Globe className="size-3 text-primary" />
                        <span>Track</span>
                      </Link>
                    ) : (
                      <span className="text-muted-foreground text-xs">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
