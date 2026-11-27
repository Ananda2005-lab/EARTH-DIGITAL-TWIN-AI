'use client';

import type { FlightState, HazardEvent } from '@edt/shared';
import {
  Plane,
  Radio,
  Compass,
  ArrowUpRight,
  TrendingUp,
  Activity,
  Globe,
  Sun,
  ShieldAlert,
} from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { SeverityBadge } from '@/components/data/severity-badge';

export interface SpaceWeatherProps {
  kpIndex: number;
  kpBand: string;
}

interface MissionVisualOperationsProps {
  flights: FlightState[];
  hazards: HazardEvent[];
  spaceWeather: SpaceWeatherProps;
}

export function MissionVisualOperations({
  flights,
  hazards,
  spaceWeather,
}: MissionVisualOperationsProps) {
  const [selectedFlight, setSelectedFlight] = React.useState<FlightState | null>(
    flights[0] ?? null,
  );
  const [selectedHazard, setSelectedHazard] = React.useState<HazardEvent | null>(
    hazards[0] ?? null,
  );
  const [radarPhase, setRadarPhase] = React.useState<'all' | 'climb' | 'cruise' | 'descent'>('all');

  const filteredFlights = React.useMemo(() => {
    if (radarPhase === 'all') return flights.slice(0, 10);
    return flights.filter((f) => f.phase === radarPhase).slice(0, 10);
  }, [flights, radarPhase]);

  // Significant hazards (top 6)
  const topHazards = React.useMemo(() => {
    return hazards
      .filter((h) => h.magnitude !== undefined || h.severity !== 'low')
      .slice(0, 6);
  }, [hazards]);

  const flightCallsign = selectedFlight?.callsign?.trim() || selectedFlight?.icao24 || 'UNKNOWN';

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* ── Visual Airspace & Live Aircraft Radar ── */}
      <Card className="lg:col-span-7 border-border/80 bg-gradient-to-b from-surface/95 via-surface/80 to-surface-muted/30 shadow-2xl backdrop-blur-xl overflow-hidden">
        <CardHeader className="flex-row items-center justify-between pb-3 border-b border-border/40">
          <div className="flex items-center gap-2.5">
            <div className="size-8 rounded-lg bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400">
              <Plane className="size-4 animate-pulse" />
            </div>
            <div>
              <CardTitle className="text-base font-bold text-foreground flex items-center gap-2">
                <span>Live Airspace Tactical Radar</span>
                <span className="flex size-2 rounded-full bg-sky-400 animate-ping" />
              </CardTitle>
              <p className="text-muted-foreground text-xs font-mono">
                Real-time aircraft tracking · Click any vector to inspect flight telemetry
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <Button
              variant={radarPhase === 'all' ? 'primary' : 'ghost'}
              size="sm"
              className="h-7 text-xs px-2.5"
              onClick={() => setRadarPhase('all')}
            >
              All
            </Button>
            <Button
              variant={radarPhase === 'cruise' ? 'primary' : 'ghost'}
              size="sm"
              className="h-7 text-xs px-2.5"
              onClick={() => setRadarPhase('cruise')}
            >
              Cruise
            </Button>
            <Button
              variant={radarPhase === 'climb' ? 'primary' : 'ghost'}
              size="sm"
              className="h-7 text-xs px-2.5"
              onClick={() => setRadarPhase('climb')}
            >
              Climb
            </Button>
          </div>
        </CardHeader>

        <CardContent className="p-4 space-y-4">
          <div className="grid gap-4 sm:grid-cols-12">
            {/* Visual Radar Scope Screen */}
            <div className="sm:col-span-5 relative aspect-square rounded-2xl border border-sky-500/30 bg-slate-950/90 p-3 overflow-hidden flex items-center justify-center shadow-inner">
              {/* Radar Rings */}
              <div className="absolute inset-2 rounded-full border border-sky-500/20" />
              <div className="absolute inset-8 rounded-full border border-sky-500/20" />
              <div className="absolute inset-16 rounded-full border border-sky-500/15" />
              <div className="absolute inset-24 rounded-full border border-sky-500/10" />

              {/* Crosshairs */}
              <div className="absolute inset-x-0 top-1/2 h-px bg-sky-500/20" />
              <div className="absolute inset-y-0 left-1/2 w-px bg-sky-500/20" />

              {/* Rotating Radar Sweep */}
              <div
                className="absolute inset-0 origin-center pointer-events-none"
                style={{
                  background: 'conic-gradient(from 0deg, rgba(56, 189, 248, 0.25) 0deg, transparent 60deg, transparent 360deg)',
                  animation: 'spin 4s linear infinite',
                }}
              />

              {/* Radar Blips representing active aircraft */}
              {filteredFlights.map((flight, idx) => {
                const angle = (idx * 47) % 360;
                const dist = 28 + (idx * 8) % 45;
                const rad = (angle * Math.PI) / 180;
                const x = 50 + dist * Math.cos(rad);
                const y = 50 + dist * Math.sin(rad);
                const isSelected = selectedFlight?.icao24 === flight.icao24;
                const label = flight.callsign?.trim() || flight.icao24;

                return (
                  <button
                    key={flight.icao24}
                    type="button"
                    onClick={() => setSelectedFlight(flight)}
                    className={cn(
                      'absolute -translate-x-1/2 -translate-y-1/2 transition-transform duration-200 z-10 group',
                      isSelected && 'scale-125 z-20',
                    )}
                    style={{ left: `${x}%`, top: `${y}%` }}
                    title={`${label} (${flight.originCountry})`}
                  >
                    <div className="relative">
                      {isSelected && (
                        <div className="absolute -inset-1.5 rounded-full border border-sky-400 animate-ping" />
                      )}
                      <div
                        className={cn(
                          'size-3 rounded-full flex items-center justify-center transition-colors',
                          isSelected
                            ? 'bg-sky-400 text-slate-950 ring-2 ring-sky-300'
                            : 'bg-sky-500/80 hover:bg-sky-400 text-slate-950',
                        )}
                      >
                        <Plane className="size-2 -rotate-45" />
                      </div>
                      <span className="absolute left-4 top-0 text-[9px] font-mono whitespace-nowrap text-sky-300 opacity-80 group-hover:opacity-100 bg-slate-950/80 px-1 rounded border border-sky-500/30">
                        {label}
                      </span>
                    </div>
                  </button>
                );
              })}

              {/* Center Tower Marker */}
              <div className="relative z-10 size-2.5 rounded-full bg-emerald-400 ring-4 ring-emerald-500/20 shadow-lg shadow-emerald-500/50" />
              <div className="absolute bottom-2 left-2 text-[10px] font-mono text-sky-400/80">
                SWEEP: 360° · {filteredFlights.length} VECTORS
              </div>
            </div>

            {/* Selected Aircraft Tactical Inspector */}
            <div className="sm:col-span-7 flex flex-col justify-between rounded-2xl border border-border/60 bg-surface-muted/40 p-3.5">
              {selectedFlight ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-sky-400 font-semibold">
                        AIRCRAFT TELEMETRY
                      </span>
                      <h4 className="text-base font-bold text-foreground flex items-center gap-2">
                        <span>{flightCallsign}</span>
                        {selectedFlight.originCountry && (
                          <Badge variant="outline" className="text-[10px] border-sky-500/30 text-sky-300 font-normal">
                            {selectedFlight.originCountry}
                          </Badge>
                        )}
                      </h4>
                    </div>
                    <Badge variant="primary" className="uppercase text-[10px]">
                      {selectedFlight.phase}
                    </Badge>
                  </div>

                  {/* Route & Transponder Visualizer */}
                  <div className="rounded-xl border border-border/40 bg-surface/80 p-2.5 flex items-center justify-between text-xs">
                    <div className="text-left">
                      <p className="text-[10px] text-muted-foreground font-mono">COUNTRY</p>
                      <p className="font-bold text-foreground truncate max-w-[100px]">{selectedFlight.originCountry}</p>
                    </div>
                    <div className="flex flex-col items-center px-2">
                      <Plane className="size-3.5 text-sky-400 rotate-90 mb-0.5" />
                      <div className="w-16 h-0.5 bg-gradient-to-r from-sky-400 to-indigo-500 rounded-full" />
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] text-muted-foreground font-mono">TRANSPONDER</p>
                      <p className="font-bold font-mono text-foreground">{selectedFlight.icao24}</p>
                    </div>
                  </div>

                  {/* Flight Telemetry Gauges */}
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="rounded-xl border border-border/40 bg-surface/60 p-2">
                      <p className="text-[10px] text-muted-foreground font-mono">ALTITUDE</p>
                      <p className="font-bold font-mono text-sm text-foreground">
                        {selectedFlight.altitude !== null ? `${Math.round(selectedFlight.altitude).toLocaleString()} m` : 'N/A'}
                      </p>
                      <p className="text-[10px] text-muted-foreground">
                        {selectedFlight.altitude !== null ? `~${Math.round(selectedFlight.altitude * 3.28084).toLocaleString()} ft` : 'Ground'}
                      </p>
                    </div>
                    <div className="rounded-xl border border-border/40 bg-surface/60 p-2">
                      <p className="text-[10px] text-muted-foreground font-mono">GROUND SPEED</p>
                      <p className="font-bold font-mono text-sm text-foreground">
                        {selectedFlight.velocity !== null ? `${Math.round(selectedFlight.velocity)} km/h` : 'N/A'}
                      </p>
                      <p className="text-[10px] text-muted-foreground">
                        {selectedFlight.velocity !== null ? `~${Math.round(selectedFlight.velocity * 0.539957)} knots` : 'Stationary'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[11px] font-mono text-muted-foreground">
                      POS: {selectedFlight.position.lat.toFixed(2)}°, {selectedFlight.position.lng.toFixed(2)}°
                    </span>
                    <Button variant="outline" size="sm" asChild className="h-7 text-xs border-sky-500/40 text-sky-300 hover:bg-sky-500/10">
                      <Link href={`/flights?callsign=${flightCallsign}`}>
                        <span>Full Track</span>
                        <ArrowUpRight className="size-3 ml-1" />
                      </Link>
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
                  Select an aircraft on the radar to inspect.
                </div>
              )}
            </div>
          </div>

          {/* Airspace quick-select flight vector pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-1 scrollbar-none">
            {filteredFlights.map((flight) => {
              const isSelected = selectedFlight?.icao24 === flight.icao24;
              const label = flight.callsign?.trim() || flight.icao24;
              const altFeet = flight.altitude !== null ? Math.round(flight.altitude * 3.28084 / 1000) : 0;
              return (
                <button
                  key={flight.icao24}
                  type="button"
                  onClick={() => setSelectedFlight(flight)}
                  className={cn(
                    'flex items-center gap-1.5 shrink-0 rounded-lg border px-2.5 py-1 text-xs font-mono transition-all',
                    isSelected
                      ? 'border-sky-400 bg-sky-500/20 text-sky-200 shadow-sm shadow-sky-500/30'
                      : 'border-border/60 bg-surface/60 text-muted-foreground hover:border-sky-500/30 hover:text-foreground',
                  )}
                >
                  <Plane className="size-3 text-sky-400" />
                  <span className="font-semibold">{label}</span>
                  {altFeet > 0 && (
                    <span className="text-[10px] text-muted-foreground">
                      {altFeet}k ft
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* ── Visual Planetary Hazards & Seismic Spectrum ── */}
      <Card className="lg:col-span-5 border-border/80 bg-gradient-to-b from-surface/95 via-surface/80 to-surface-muted/30 shadow-2xl backdrop-blur-xl overflow-hidden flex flex-col justify-between">
        <CardHeader className="flex-row items-center justify-between pb-3 border-b border-border/40">
          <div className="flex items-center gap-2.5">
            <div className="size-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Activity className="size-4 animate-pulse" />
            </div>
            <div>
              <CardTitle className="text-base font-bold text-foreground">
                Seismic & Hazard Visualizer
              </CardTitle>
              <p className="text-muted-foreground text-xs font-mono">
                USGS & GDACS live earthquake fault feeds
              </p>
            </div>
          </div>

          <Button variant="ghost" size="sm" asChild className="h-7 text-xs">
            <Link href="/hazards">
              <span>Full Feed</span>
              <ArrowUpRight className="size-3 ml-1" />
            </Link>
          </Button>
        </CardHeader>

        <CardContent className="p-4 space-y-3.5 flex-1 flex flex-col justify-between">
          <div className="space-y-2.5">
            {topHazards.map((event) => {
              const isSelected = selectedHazard?.id === event.id;
              const mag = event.magnitude ?? 4.0;
              const magColor =
                mag >= 6.5 ? 'text-red-400 border-red-500/40 bg-red-500/10' :
                mag >= 5.5 ? 'text-orange-400 border-orange-500/40 bg-orange-500/10' :
                'text-amber-400 border-amber-500/40 bg-amber-500/10';

              return (
                <div
                  key={event.id}
                  onClick={() => setSelectedHazard(event)}
                  className={cn(
                    'group flex items-center justify-between gap-3 p-2.5 rounded-xl border transition-all cursor-pointer',
                    isSelected
                      ? 'border-primary bg-primary/10 shadow-md shadow-primary/10'
                      : 'border-border/60 bg-surface/50 hover:border-primary/40 hover:bg-surface-strong/60',
                  )}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className={cn('size-8 rounded-lg border flex flex-col items-center justify-center font-mono font-bold text-xs shrink-0', magColor)}>
                      <span>M{mag.toFixed(1)}</span>
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                        {event.title}
                      </p>
                      <div className="flex items-center gap-2 text-[10px] text-muted-foreground font-mono mt-0.5">
                        <span>{event.depthKm !== undefined ? `${event.depthKm}km depth` : 'Shallow focus'}</span>
                        <span>•</span>
                        <span className="truncate">{event.place ?? `${event.location.lat.toFixed(1)}°, ${event.location.lng.toFixed(1)}°`}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <SeverityBadge severity={event.severity} />
                    <Button variant="outline" size="sm" asChild className="h-6 text-[10px] px-2">
                      <Link href={`/globe?lat=${event.location.lat}&lng=${event.location.lng}&zoom=7`}>
                        <Globe className="size-2.5 mr-1 text-primary" />
                        <span>3D</span>
                      </Link>
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Heliophysics / Space Weather Real-Time Meter Banner */}
          <div className="rounded-2xl border border-border/70 bg-surface-muted/50 p-3 mt-2 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="size-8 rounded-lg bg-violet-500/10 border border-violet-500/30 flex items-center justify-center text-violet-400">
                <Sun className="size-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-foreground flex items-center gap-1.5">
                  <span>Geomagnetic Kp: {spaceWeather.kpIndex.toFixed(1)}</span>
                  <Badge variant="outline" className="text-[10px] border-violet-500/30 text-violet-300">
                    {spaceWeather.kpBand.replace(/_/g, ' ')}
                  </Badge>
                </p>
                <p className="text-[10px] font-mono text-muted-foreground">
                  Solar Wind: ~450 km/s · Aurora Oval Stable
                </p>
              </div>
            </div>

            <Button variant="ghost" size="sm" asChild className="h-7 text-xs">
              <Link href="/space">
                <span>Space HUD</span>
                <ArrowUpRight className="size-3 ml-1" />
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
