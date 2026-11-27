'use client';

import { Loader2, LocateFixed, MapPin, Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import * as React from 'react';

import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

interface GeoResult {
  id: number;
  name: string;
  country_code?: string;
  admin1?: string;
  latitude: number;
  longitude: number;
  timezone?: string;
}

const POPULAR_LOCATIONS = [
  { name: 'London', lng: -0.1278, lat: 51.5074, tz: 'Europe/London' },
  { name: 'Delhi', lng: 77.209, lat: 28.6139, tz: 'Asia/Kolkata' },
  { name: 'Tokyo', lng: 139.6917, lat: 35.6895, tz: 'Asia/Tokyo' },
  { name: 'New York', lng: -74.006, lat: 40.7128, tz: 'America/New_York' },
  { name: 'Paris', lng: 2.3522, lat: 48.8566, tz: 'Europe/Paris' },
  { name: 'Singapore', lng: 103.8198, lat: 1.3521, tz: 'Asia/Singapore' },
  { name: 'São Paulo', lng: -46.6333, lat: -23.5505, tz: 'America/Sao_Paulo' },
  { name: 'Sydney', lng: 151.2093, lat: -33.8688, tz: 'Australia/Sydney' },
];

/** Location picker for the Environment air-quality & climate page. */
export function EnvironmentCitySelector({ currentLabel }: { currentLabel: string }) {
  const router = useRouter();
  const [query, setQuery] = React.useState('');
  const [results, setResults] = React.useState<GeoResult[]>([]);
  const [searching, setSearching] = React.useState(false);
  const [locating, setLocating] = React.useState(false);

  React.useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(trimmed)}&count=6&language=en&format=json`,
        );
        const json = (await res.json()) as { results?: GeoResult[] };
        setResults(json.results ?? []);
      } catch {
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 280);
    return () => clearTimeout(timer);
  }, [query]);

  const selectPoint = (name: string, lng: number, lat: number, tz: string) => {
    const params = new URLSearchParams({
      city: name,
      lng: lng.toFixed(4),
      lat: lat.toFixed(4),
      tz,
    });
    setQuery('');
    setResults([]);
    router.push(`/environment?${params.toString()}`);
  };

  const useMyLocation = () => {
    if (!('geolocation' in navigator) || locating) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        selectPoint('My location', pos.coords.longitude, pos.coords.latitude, 'auto');
      },
      () => setLocating(false),
      { timeout: 6000 },
    );
  };

  return (
    <div className="mb-8 space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[260px] flex-1 sm:max-w-sm">
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            leading={searching ? <Loader2 className="animate-spin" /> : <Search />}
            placeholder="Search any city for air quality & climate…"
            aria-label="Search environment location"
          />
          {results.length > 0 ? (
            <Card className="glass glass-highlight absolute z-20 mt-1.5 max-h-64 w-full overflow-y-auto p-1 shadow-lg">
              {results.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => selectPoint(r.name, r.longitude, r.latitude, r.timezone ?? 'auto')}
                  className="hover:bg-surface-muted flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors"
                >
                  <span className="truncate font-medium">
                    {r.name}
                    {r.admin1 ? `, ${r.admin1}` : ''}
                  </span>
                  <span className="text-muted-foreground text-xs">{r.country_code ?? ''}</span>
                </button>
              ))}
            </Card>
          ) : null}
        </div>

        <button
          type="button"
          onClick={useMyLocation}
          disabled={locating}
          className="border-border bg-surface-muted hover:bg-surface-strong inline-flex h-10 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors"
        >
          {locating ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <LocateFixed className="size-3.5" />
          )}
          My location
        </button>

        <span className="text-muted-foreground flex items-center gap-1 text-xs">
          <MapPin className="text-primary size-3.5" />
          Showing <strong className="text-foreground">{currentLabel}</strong>
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {POPULAR_LOCATIONS.map((loc) => (
          <button
            key={loc.name}
            type="button"
            onClick={() => selectPoint(loc.name, loc.lng, loc.lat, loc.tz)}
            className={
              currentLabel === loc.name
                ? 'bg-primary/15 text-primary border-primary/30 rounded-full border px-3 py-1 text-xs font-medium'
                : 'border-border bg-surface-muted hover:bg-surface-strong text-muted-foreground hover:text-foreground rounded-full border px-3 py-1 text-xs font-medium transition-colors'
            }
          >
            {loc.name}
          </button>
        ))}
      </div>
    </div>
  );
}
