'use client';

import { Moon, Sun, Search, Globe, Clock, Compass, Sliders, RotateCcw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import * as React from 'react';

import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

export interface TimezoneEntry {
  tz: string;
  label: string;
  region: 'Americas' | 'Europe & Africa' | 'Asia & Pacific' | 'Atlantic & Other';
}

export const TIMEZONES: TimezoneEntry[] = [
  // Pacific / Americas
  { tz: 'Pacific/Midway', label: 'Midway Atoll', region: 'Asia & Pacific' },
  { tz: 'Pacific/Honolulu', label: 'Honolulu', region: 'Americas' },
  { tz: 'America/Anchorage', label: 'Anchorage', region: 'Americas' },
  { tz: 'America/Los_Angeles', label: 'Los Angeles', region: 'Americas' },
  { tz: 'America/Vancouver', label: 'Vancouver', region: 'Americas' },
  { tz: 'America/Denver', label: 'Denver', region: 'Americas' },
  { tz: 'America/Chicago', label: 'Chicago', region: 'Americas' },
  { tz: 'America/Mexico_City', label: 'Mexico City', region: 'Americas' },
  { tz: 'America/New_York', label: 'New York', region: 'Americas' },
  { tz: 'America/Toronto', label: 'Toronto', region: 'Americas' },
  { tz: 'America/Bogota', label: 'Bogotá', region: 'Americas' },
  { tz: 'America/Lima', label: 'Lima', region: 'Americas' },
  { tz: 'America/Sao_Paulo', label: 'São Paulo', region: 'Americas' },
  { tz: 'America/Argentina/Buenos_Aires', label: 'Buenos Aires', region: 'Americas' },

  // Atlantic & Europe
  { tz: 'Atlantic/Reykjavik', label: 'Reykjavík', region: 'Europe & Africa' },
  { tz: 'Europe/London', label: 'London', region: 'Europe & Africa' },
  { tz: 'Europe/Dublin', label: 'Dublin', region: 'Europe & Africa' },
  { tz: 'Europe/Lisbon', label: 'Lisbon', region: 'Europe & Africa' },
  { tz: 'Africa/Casablanca', label: 'Casablanca', region: 'Europe & Africa' },
  { tz: 'Europe/Paris', label: 'Paris', region: 'Europe & Africa' },
  { tz: 'Europe/Berlin', label: 'Berlin', region: 'Europe & Africa' },
  { tz: 'Europe/Amsterdam', label: 'Amsterdam', region: 'Europe & Africa' },
  { tz: 'Europe/Rome', label: 'Rome', region: 'Europe & Africa' },
  { tz: 'Europe/Madrid', label: 'Madrid', region: 'Europe & Africa' },
  { tz: 'Africa/Lagos', label: 'Lagos', region: 'Europe & Africa' },
  { tz: 'Africa/Cairo', label: 'Cairo', region: 'Europe & Africa' },
  { tz: 'Africa/Johannesburg', label: 'Johannesburg', region: 'Europe & Africa' },
  { tz: 'Europe/Athens', label: 'Athens', region: 'Europe & Africa' },
  { tz: 'Europe/Istanbul', label: 'Istanbul', region: 'Europe & Africa' },
  { tz: 'Europe/Moscow', label: 'Moscow', region: 'Europe & Africa' },

  // Asia & Pacific
  { tz: 'Asia/Dubai', label: 'Dubai', region: 'Asia & Pacific' },
  { tz: 'Asia/Kolkata', label: 'New Delhi & Mumbai', region: 'Asia & Pacific' },
  { tz: 'Asia/Bangkok', label: 'Bangkok', region: 'Asia & Pacific' },
  { tz: 'Asia/Jakarta', label: 'Jakarta', region: 'Asia & Pacific' },
  { tz: 'Asia/Singapore', label: 'Singapore', region: 'Asia & Pacific' },
  { tz: 'Asia/Hong_Kong', label: 'Hong Kong', region: 'Asia & Pacific' },
  { tz: 'Asia/Shanghai', label: 'Shanghai & Beijing', region: 'Asia & Pacific' },
  { tz: 'Asia/Tokyo', label: 'Tokyo', region: 'Asia & Pacific' },
  { tz: 'Asia/Seoul', label: 'Seoul', region: 'Asia & Pacific' },
  { tz: 'Australia/Perth', label: 'Perth', region: 'Asia & Pacific' },
  { tz: 'Australia/Sydney', label: 'Sydney', region: 'Asia & Pacific' },
  { tz: 'Australia/Melbourne', label: 'Melbourne', region: 'Asia & Pacific' },
  { tz: 'Pacific/Auckland', label: 'Auckland', region: 'Asia & Pacific' },
  { tz: 'Pacific/Fiji', label: 'Fiji', region: 'Asia & Pacific' },
];

interface TimeDetails {
  time: string;
  date: string;
  offsetLabel: string;
  offsetMinutes: number;
  isDaytime: boolean;
  hours: number;
  minutes: number;
  seconds: number;
}

export function WorldClockGrid() {
  const [mounted, setMounted] = React.useState(false);
  const [now, setNow] = React.useState<Date | null>(null);
  const [search, setSearch] = React.useState('');
  const [regionFilter, setRegionFilter] = React.useState<string>('All');
  const [offsetHours, setOffsetHours] = React.useState<number>(0);

  React.useEffect(() => {
    setMounted(true);
    setNow(new Date());
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const simulatedDate = React.useMemo(() => {
    if (!now) return null;
    if (offsetHours === 0) return now;
    return new Date(now.getTime() + offsetHours * 3600 * 1000);
  }, [now, offsetHours]);

  const entries = React.useMemo(() => {
    if (!mounted || !simulatedDate) return TIMEZONES.map((entry) => ({ entry, details: null as TimeDetails | null }));
    return TIMEZONES.map((entry) => ({ entry, details: describeTime(simulatedDate, entry.tz) })).sort(
      (a, b) => (a.details?.offsetMinutes ?? 0) - (b.details?.offsetMinutes ?? 0),
    );
  }, [simulatedDate, mounted]);

  const filtered = React.useMemo(() => {
    return entries.filter(({ entry }) => {
      if (regionFilter !== 'All' && entry.region !== regionFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return entry.label.toLowerCase().includes(q) || entry.tz.toLowerCase().includes(q);
      }
      return true;
    });
  }, [entries, search, regionFilter]);

  const daytimeCount = entries.filter((e) => e.details?.isDaytime).length;
  const daylightPct = Math.round((daytimeCount / entries.length) * 100);

  const regions = ['All', 'Americas', 'Europe & Africa', 'Asia & Pacific'];

  return (
    <div className="space-y-6">
      {/* Planetary Solar Illuminator Bar with Time Simulator Controls */}
      <motion.div
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        className="overflow-hidden rounded-2xl border border-primary/30 bg-gradient-to-r from-surface/95 via-surface/80 to-surface-muted/50 p-5 shadow-2xl backdrop-blur-xl"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-xs">
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search city, hub or timezone…"
              leading={<Search className="text-muted-foreground size-4" />}
              className="h-9.5 text-xs bg-surface/50"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-surface-muted/50 border border-border/50">
            {regions.map((reg) => (
              <button
                key={reg}
                type="button"
                onClick={() => setRegionFilter(reg)}
                className={`relative rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-200 ${
                  regionFilter === reg
                    ? 'bg-primary text-primary-foreground shadow-md'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {reg}
              </button>
            ))}
          </div>
        </div>

        {/* Time Simulator Scrub Bar */}
        <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-border/60 pt-3">
          <div className="flex items-center gap-2">
            <Sliders className="size-3.5 text-primary" />
            <span className="text-xs font-semibold text-foreground">Interactive Time Simulator:</span>
            <span className="text-xs font-mono px-2 py-0.5 rounded bg-primary/10 text-primary font-bold">
              {offsetHours === 0 ? 'LIVE NOW' : `${offsetHours > 0 ? '+' : ''}${offsetHours} Hours`}
            </span>
            {offsetHours !== 0 && (
              <button
                type="button"
                onClick={() => setOffsetHours(0)}
                className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-primary transition-colors"
              >
                <RotateCcw className="size-3" />
                Reset
              </button>
            )}
          </div>

          {/* Quick hour scrub pills */}
          <div className="flex items-center gap-1.5">
            {[-6, -3, 0, 3, 6, 12].map((hrs) => (
              <button
                key={hrs}
                type="button"
                onClick={() => setOffsetHours(hrs)}
                className={cn(
                  'px-2 py-0.5 rounded text-[10px] font-mono font-semibold border transition-all',
                  offsetHours === hrs
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-surface/80 border-border/50 text-muted-foreground hover:bg-surface-strong',
                )}
              >
                {hrs === 0 ? 'Live' : `${hrs > 0 ? '+' : ''}${hrs}h`}
              </button>
            ))}
          </div>
        </div>

        {/* Daylight Solar Indicator Bar */}
        <div className="mt-4 border-t border-border/50 pt-3">
          <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
            <span className="flex items-center gap-2 font-semibold text-foreground">
              <Sun className="size-4 text-amber-400 animate-spin-slow" />
              Planetary Daylight Coverage: {daylightPct}%
            </span>
            <span className="flex items-center gap-1.5 font-medium">
              <Moon className="size-3.5 text-sky-400" />
              {100 - daylightPct}% Night Twilight
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-950/80 p-0.5 border border-border/60">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-400 via-sky-400 to-indigo-600 transition-all duration-700 shadow-[0_0_12px_rgba(56,189,248,0.5)]"
              style={{ width: `${daylightPct}%` }}
            />
          </div>
        </div>
      </motion.div>

      {/* Grid of Ticking World Clock Cards with Stagger Animation */}
      <motion.div
        layout
        className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5"
      >
        <AnimatePresence>
          {filtered.map(({ entry, details }) => (
            <ClockTile key={entry.tz + entry.label} entry={entry} details={details} />
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

function ClockTile({ entry, details }: { entry: TimezoneEntry; details: TimeDetails | null }) {
  const isDay = details?.isDaytime ?? true;

  // Compute analog hand angles
  const secondDeg = details ? details.seconds * 6 : 0;
  const minuteDeg = details ? details.minutes * 6 + details.seconds * 0.1 : 0;
  const hourDeg = details ? (details.hours % 12) * 30 + details.minutes * 0.5 : 0;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -4, scale: 1.02 }}
      transition={{ duration: 0.25 }}
    >
      <Card
        className={cn(
          'group relative overflow-hidden p-5 transition-all duration-300 shadow-md hover:shadow-2xl border-border/80',
          isDay
            ? 'bg-gradient-to-br from-surface/95 via-amber-500/[0.04] to-surface-muted/50 hover:border-amber-400/50'
            : 'bg-gradient-to-br from-surface/95 via-sky-500/[0.04] to-surface-muted/50 hover:border-sky-400/50',
        )}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-foreground group-hover:text-primary transition-colors">
              {entry.label}
            </p>
            <p className="text-muted-foreground truncate text-xs font-mono mt-0.5">{entry.tz}</p>
          </div>

          {/* Live Mini Analog Clock Dial */}
          <div className="relative size-11 shrink-0">
            <svg className="size-full filter drop-shadow-sm" viewBox="0 0 100 100">
              {/* Outer Ring */}
              <circle
                cx="50"
                cy="50"
                r="46"
                className={cn(
                  'stroke-2 fill-slate-950/80',
                  isDay ? 'stroke-amber-400/50' : 'stroke-sky-400/50',
                )}
              />
              {/* Hour markers */}
              <circle cx="50" cy="12" r="2.5" className="fill-muted-foreground" />
              <circle cx="88" cy="50" r="2.5" className="fill-muted-foreground" />
              <circle cx="50" cy="88" r="2.5" className="fill-muted-foreground" />
              <circle cx="12" cy="50" r="2.5" className="fill-muted-foreground" />

              {/* Hour hand */}
              <line
                x1="50"
                y1="50"
                x2="50"
                y2="26"
                className="stroke-[3.5] stroke-foreground stroke-linecap-round"
                transform={`rotate(${hourDeg} 50 50)`}
              />
              {/* Minute hand */}
              <line
                x1="50"
                y1="50"
                x2="50"
                y2="18"
                className="stroke-[2.5] stroke-primary stroke-linecap-round"
                transform={`rotate(${minuteDeg} 50 50)`}
              />
              {/* Second hand */}
              <line
                x1="50"
                y1="54"
                x2="50"
                y2="14"
                className="stroke-[1.5] stroke-amber-400 stroke-linecap-round"
                transform={`rotate(${secondDeg} 50 50)`}
              />
              {/* Center pin */}
              <circle cx="50" cy="50" r="3" className="fill-amber-400 shadow-md" />
            </svg>
          </div>
        </div>

        {/* Digital Readout */}
        <div className="mt-3.5 flex items-baseline justify-between">
          <p className="font-mono text-2xl font-black tabular-nums tracking-tight text-foreground">
            {details?.time ?? '--:--:--'}
          </p>
          <span
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold border',
              isDay
                ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                : 'bg-sky-500/15 text-sky-400 border-sky-500/30',
            )}
          >
            {isDay ? <Sun className="size-3" /> : <Moon className="size-3" />}
            {isDay ? 'Daylight' : 'Night'}
          </span>
        </div>

        <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground border-t border-border/40 pt-2">
          <span>{details?.date ?? '—'}</span>
          <span className="font-mono text-xs font-semibold text-foreground/85">
            UTC{details?.offsetLabel ?? '+0'}
          </span>
        </div>
      </Card>
    </motion.div>
  );
}

function describeTime(now: Date, timeZone: string): TimeDetails {
  const timeFormatter = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
  const dateFormatter = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    weekday: 'short',
    day: '2-digit',
    month: 'short',
  });
  const hourFormatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour: 'numeric',
    hour12: false,
  });
  const minuteFormatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    minute: 'numeric',
  });
  const secondFormatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    second: 'numeric',
  });
  const offsetFormatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    timeZoneName: 'shortOffset',
  });

  const hour = Number(hourFormatter.format(now));
  const minutes = Number(minuteFormatter.format(now));
  const seconds = Number(secondFormatter.format(now));
  const offsetPart = offsetFormatter
    .formatToParts(now)
    .find((part) => part.type === 'timeZoneName')?.value;
  const offsetLabel = (offsetPart ?? 'UTC').replace('GMT', '').replace('UTC', '') || '+0';
  const offsetMinutes = parseOffsetMinutes(offsetLabel);

  return {
    time: timeFormatter.format(now),
    date: dateFormatter.format(now),
    offsetLabel,
    offsetMinutes,
    isDaytime: hour >= 6 && hour < 18,
    hours: hour,
    minutes,
    seconds,
  };
}

function parseOffsetMinutes(label: string): number {
  const match = /^([+-])(\d{1,2})(?::(\d{2}))?$/.exec(label.trim());
  if (!match) return 0;
  const sign = match[1] === '-' ? -1 : 1;
  const hours = Number(match[2] ?? 0);
  const minutes = Number(match[3] ?? 0);
  return sign * (hours * 60 + minutes);
}
