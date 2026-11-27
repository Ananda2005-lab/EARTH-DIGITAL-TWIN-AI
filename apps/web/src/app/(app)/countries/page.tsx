import { formatArea, formatCompact, type Continent, type CountrySummary } from '@edt/shared';
import { ArrowUpRight } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';

import { PageContainer, PageHeader } from '@/components/layout/page-header';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { getAllCountries } from '@/server/providers/countries';

export const metadata: Metadata = {
  title: 'Countries',
  description:
    'Deep profiles for every territory on Earth: population, economy, geography and live conditions.',
};

// The gazetteer is bundled reference data, so this page can be fully static.
export const revalidate = 86_400;

const CONTINENT_ORDER: Continent[] = [
  'Africa',
  'Asia',
  'Europe',
  'North America',
  'South America',
  'Oceania',
  'Antarctica',
];

export default async function CountriesPage() {
  const countries = await getAllCountries();

  const byContinent = CONTINENT_ORDER.map((continent) => ({
    continent,
    countries: countries
      .filter((country) => country.continent === continent)
      .sort((a, b) => b.population - a.population),
  })).filter((group) => group.countries.length > 0);

  const totalPopulation = countries.reduce((sum, country) => sum + country.population, 0);

  return (
    <PageContainer>
      <PageHeader
        eyebrow={<Badge variant="primary">{countries.length} territories</Badge>}
        title="Countries"
        description={`Every sovereign state and dependent territory, ordered by population within each continent. ${formatCompact(totalPopulation)} people in total.`}
      />

      {byContinent.map((group) => (
        <section key={group.continent} className="mb-10">
          <div className="mb-3 flex items-center gap-3">
            <h3 className="display-tight text-base sm:text-lg">{group.continent}</h3>
            <span className="bg-border/70 h-px flex-1" aria-hidden />
            <span className="text-muted-foreground text-xs">{group.countries.length}</span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {group.countries.map((country) => (
              <CountryTile key={country.code} country={country} />
            ))}
          </div>
        </section>
      ))}
    </PageContainer>
  );
}

function CountryTile({ country }: { country: CountrySummary }) {
  const density = country.areaKm2 > 0 ? (country.population / country.areaKm2).toFixed(0) : '—';

  return (
    <Link
      href={`/countries/${country.code.toLowerCase()}`}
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
            {country.flagEmoji}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <p className="text-foreground group-hover:text-primary truncate text-sm font-semibold tracking-tight transition-colors">
                {country.name}
              </p>
              <Badge variant="outline" className="px-1.5 py-0 font-mono text-[10px] opacity-80">
                {country.code}
              </Badge>
            </div>
            <p className="text-muted-foreground mt-0.5 truncate text-xs">
              {country.capital
                ? `Capital: ${country.capital}`
                : country.subregion || country.continent}
            </p>
          </div>
          <ArrowUpRight
            className="text-muted-foreground/60 group-hover:text-primary size-4 shrink-0 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            aria-hidden
          />
        </div>

        <div className="mt-3.5 flex flex-wrap gap-1.5">
          {country.subregion ? (
            <span className="border-border/60 bg-surface-muted/50 text-muted-foreground rounded-md border px-2 py-0.5 text-[11px] font-medium">
              {country.subregion}
            </span>
          ) : null}
          <span className="border-border/60 bg-surface-muted/50 text-muted-foreground rounded-md border px-2 py-0.5 text-[11px] font-medium">
            {density} /km²
          </span>
        </div>

        <dl className="border-border/50 mt-3.5 grid grid-cols-2 gap-2 border-t pt-3 text-xs">
          <div>
            <dt className="stat-label text-[10px]">Population</dt>
            <dd className="numeric text-foreground mt-0.5 text-sm font-medium">
              {formatCompact(country.population)}
            </dd>
          </div>
          <div>
            <dt className="stat-label text-[10px]">Territory Area</dt>
            <dd className="numeric text-foreground mt-0.5 text-sm font-medium">
              {formatArea(country.areaKm2)}
            </dd>
          </div>
        </dl>
      </Card>
    </Link>
  );
}
