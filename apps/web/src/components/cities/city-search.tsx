'use client';

import { countryCodeToFlagEmoji, formatCompact } from '@edt/shared';
import { ArrowUpRight, Search } from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';

import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { fuzzyMatch } from '@/lib/utils';
import type { CityLite } from '@/server/providers/cities';

/**
 * Client-side filter over the curated city list. The dataset is tiny so
 * there is no debouncing or async lookup — every keystroke just re-filters
 * the array in memory.
 */
export function CitySearch({ cities }: { cities: CityLite[] }) {
  const [query, setQuery] = React.useState('');

  const filtered = React.useMemo(() => {
    if (query.trim().length === 0) return cities;
    return cities.filter(
      (city) => fuzzyMatch(city.name, query) || fuzzyMatch(city.countryCode, query),
    );
  }, [cities, query]);

  return (
    <div>
      <div className="mb-6 max-w-sm">
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          leading={<Search />}
          placeholder="Search cities or country codes…"
          aria-label="Search cities"
        />
      </div>

      {filtered.length === 0 ? (
        <Card className="p-10 text-center">
          <p className="display-tight text-base">No cities match &ldquo;{query}&rdquo;</p>
          <p className="text-muted-foreground mt-2 text-sm">
            Try a different city name or a two-letter country code.
          </p>
        </Card>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((city) => (
            <CityTile key={city.id} city={city} />
          ))}
        </div>
      )}
    </div>
  );
}

function CityTile({ city }: { city: CityLite }) {
  const coord = `${city.center.lat.toFixed(1)}°, ${city.center.lng.toFixed(1)}°`;

  return (
    <Link
      href={`/cities/${city.id}`}
      className="focus-visible:ring-ring group rounded-2xl outline-none focus-visible:ring-2"
    >
      <Card
        interactive
        className="border-border/80 from-surface/90 via-surface/70 to-surface-muted/60 hover:border-primary/50 relative h-full overflow-hidden bg-gradient-to-b p-4 transition-all duration-300 hover:shadow-[0_0_24px_rgba(56,189,248,0.14)]"
      >
        <div className="from-primary/10 absolute right-0 top-0 h-16 w-16 bg-gradient-to-bl via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        <div className="flex items-start gap-3">
          <span
            className="text-3xl leading-none drop-shadow-sm transition-transform duration-300 group-hover:scale-110"
            aria-hidden
          >
            {countryCodeToFlagEmoji(city.countryCode)}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <p className="text-foreground group-hover:text-primary truncate text-sm font-semibold tracking-tight transition-colors">
                {city.name}
              </p>
              <span className="bg-surface-muted/80 text-muted-foreground rounded px-1.5 py-0 font-mono text-[10px]">
                {city.countryCode}
              </span>
            </div>
            <p className="text-muted-foreground mt-0.5 truncate font-mono text-xs">{coord}</p>
          </div>
          <ArrowUpRight
            className="text-muted-foreground/60 group-hover:text-primary size-4 shrink-0 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            aria-hidden
          />
        </div>

        <div className="border-border/50 mt-3.5 flex items-center justify-between border-t pt-3 text-xs">
          <div>
            <span className="stat-label block text-[10px]">Urban Population</span>
            <span className="numeric text-foreground mt-0.5 text-sm font-medium">
              {formatCompact(city.population)}
            </span>
          </div>
          <span className="border-primary/30 bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors">
            Explore Twin →
          </span>
        </div>
      </Card>
    </Link>
  );
}
