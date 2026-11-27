'use client';

import { BASEMAPS, DEFAULT_BASEMAP, type HazardEvent, type LngLat } from '@edt/shared';
import {
  Compass,
  Globe,
  Maximize2,
  Minimize2,
  Play,
  Pause,
  RotateCw,
  Sparkles,
  Layers,
  Flame,
  Radio,
  Eye,
} from 'lucide-react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import * as React from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { CountryOutline } from '@/components/globe/country-geometry';
import type { FlyToTarget } from '@/components/globe/globe-camera';
import { textureForBasemap } from '@/components/globe/basemap-textures';
import { useLayerSelection } from '@/components/globe/layers';

const GlobeScene = dynamic(
  () => import('@/components/globe/globe-scene').then((mod) => mod.GlobeScene),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full flex-col items-center justify-center bg-slate-950/80 gap-3">
        <div className="relative size-12">
          <div className="absolute inset-0 rounded-full border-2 border-primary/20 animate-ping" />
          <div className="size-full rounded-full border-2 border-primary border-t-transparent animate-spin" />
        </div>
        <p className="text-xs font-mono text-muted-foreground animate-pulse">
          INITIALIZING 3D MISSION CONTROL TWIN…
        </p>
      </div>
    ),
  },
);

const PRESET_VIEWS: { label: string; coords: LngLat; distance?: number }[] = [
  { label: 'Global', coords: { lng: 20, lat: 15 }, distance: 2.6 },
  { label: 'Asia & Pacific', coords: { lng: 110, lat: 20 }, distance: 2.0 },
  { label: 'Americas', coords: { lng: -85, lat: 25 }, distance: 2.0 },
  { label: 'Europe & Africa', coords: { lng: 15, lat: 25 }, distance: 2.0 },
  { label: 'North Pole', coords: { lng: 0, lat: 85 }, distance: 2.1 },
];

export function MissionGlobeViewport({ hazards }: { hazards: HazardEvent[] }) {
  const [autoRotate, setAutoRotate] = React.useState(true);
  const [flyTo, setFlyTo] = React.useState<FlyToTarget | null>(null);
  const [hoveredCountry, setHoveredCountry] = React.useState<CountryOutline | null>(null);
  const [selectedCountry, setSelectedCountry] = React.useState<CountryOutline | null>(null);
  const [selectedHazard, setSelectedHazard] = React.useState<HazardEvent | null>(null);
  const { enabledIds, toggle, isEnabled } = useLayerSelection();
  const nonceRef = React.useRef(0);

  const flyToPreset = (coords: LngLat, distance?: number) => {
    nonceRef.current += 1;
    setAutoRotate(false);
    setFlyTo({ center: coords, distance, nonce: nonceRef.current });
  };

  return (
    <Card className="relative overflow-hidden border-primary/40 bg-slate-950 shadow-2xl backdrop-blur-2xl">
      {/* Top HUD Telemetry Bar */}
      <div className="absolute inset-x-0 top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-border/40 bg-slate-950/70 px-4 py-2.5 backdrop-blur-md">
        <div className="flex items-center gap-2.5">
          <div className="relative flex items-center justify-center">
            <span className="size-2 rounded-full bg-emerald-400 animate-ping absolute" />
            <span className="size-2 rounded-full bg-emerald-400" />
          </div>
          <span className="font-mono text-xs font-bold tracking-wider text-foreground">
            3D DIGITAL TWIN COMMAND VIEWPORT
          </span>
          <Badge variant="outline" className="hidden sm:inline-flex text-[10px] border-primary/40 text-primary font-mono">
            WEBGL 60 FPS
          </Badge>
        </div>

        {/* Camera Preset Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {PRESET_VIEWS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => flyToPreset(preset.coords, preset.distance)}
              className="rounded-lg border border-border/60 bg-surface/80 px-2.5 py-1 text-[11px] font-medium text-foreground hover:border-primary/50 hover:bg-surface-strong transition-all duration-200"
            >
              {preset.label}
            </button>
          ))}

          <button
            type="button"
            onClick={() => setAutoRotate((prev) => !prev)}
            aria-label={autoRotate ? 'Pause rotation' : 'Start rotation'}
            className="flex items-center gap-1 rounded-lg border border-border/60 bg-surface/80 px-2 py-1 text-[11px] font-medium text-foreground hover:bg-surface-strong transition-colors"
          >
            {autoRotate ? <Pause className="size-3 text-primary" /> : <Play className="size-3 text-emerald-400" />}
            <span className="hidden sm:inline">{autoRotate ? 'Pause' : 'Spin'}</span>
          </button>

          <Button asChild variant="outline" size="sm" className="h-7 text-xs px-2.5 ml-1">
            <Link href="/globe">
              <Maximize2 className="size-3 mr-1" />
              <span>Full Screen</span>
            </Link>
          </Button>
        </div>
      </div>

      {/* 3D WebGL Canvas Viewport */}
      <div className="relative h-[420px] sm:h-[480px] lg:h-[520px] w-full">
        <GlobeScene
          basemapUrl={textureForBasemap(DEFAULT_BASEMAP)}
          hazards={hazards}
          flyTo={flyTo}
          autoRotate={autoRotate}
          showBorders={true}
          showGraticule={false}
          showDayNight={true}
          liveLayers={[
            { id: 'flights', accent: '#38bdf8' },
            { id: 'iss', accent: '#34d399' },
            { id: 'satellites', accent: '#a78bfa' },
          ]}
          onHoverCountry={setHoveredCountry}
          onSelectCountry={(country, point) => {
            setSelectedCountry(country);
            flyToPreset(point, 1.8);
          }}
          onSelectHazard={(hazard) => {
            setSelectedHazard(hazard);
            flyToPreset(hazard.location, 1.6);
          }}
        />

        {/* Corner HUD coordinates & hover telemetry */}
        <div className="absolute bottom-3 left-3 z-20 pointer-events-none flex flex-col gap-1 rounded-xl border border-border/40 bg-slate-950/80 p-2.5 text-[11px] font-mono text-muted-foreground backdrop-blur-md">
          <div className="flex items-center gap-1.5 text-foreground font-semibold">
            <Radio className="size-3 text-emerald-400" />
            <span>Telemetry: Live Multi-Source Sync</span>
          </div>
          <div>Tracking {hazards.length} Active Planetary USGS/NASA Vectors</div>
          {hoveredCountry && (
            <div className="text-primary font-bold">
              Target: {hoveredCountry.name} ({hoveredCountry.code})
            </div>
          )}
        </div>

        {/* Selected Hazard Telemetry Overlay */}
        {selectedHazard && (
          <div className="absolute top-14 left-3 z-20 max-w-xs rounded-xl border border-rose-500/40 bg-slate-950/90 p-3 shadow-2xl backdrop-blur-xl">
            <div className="flex items-start justify-between gap-2">
              <span className="font-bold text-xs text-rose-400">{selectedHazard.title}</span>
              <button
                type="button"
                onClick={() => setSelectedHazard(null)}
                className="text-muted-foreground hover:text-foreground text-xs"
              >
                ✕
              </button>
            </div>
            <p className="text-[11px] text-muted-foreground mt-1">
              Location: {selectedHazard.place || `${selectedHazard.location.lat.toFixed(2)}, ${selectedHazard.location.lng.toFixed(2)}`}
            </p>
          </div>
        )}
      </div>
    </Card>
  );
}
