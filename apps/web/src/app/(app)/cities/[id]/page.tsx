import {
  beaufortFor,
  countryCodeToFlagEmoji,
  formatCompact,
  formatCoordinates,
  formatNumber,
  formatPercent,
  formatTemperature,
  type WeatherCondition,
} from '@edt/shared';
import {
  ArrowLeft,
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  Droplets,
  MapPin,
  Globe,
  Navigation,
  Plane,
  Snowflake,
  Sun,
  Thermometer,
  Wind,
  type LucideIcon,
} from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import { AiAnalystCard } from '@/components/data/ai-analyst-card';
import { StatCard } from '@/components/data/stat-card';
import { PageContainer, PageHeader, Section } from '@/components/layout/page-header';
import { MapEmbed } from '@/components/map/map-embed';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { countryByCode } from '@/lib/data/countries';
import { getCityByIdentifier, getCityDetail, type CityDetail } from '@/server/providers/cities';
import { findNearestAirports } from '@/server/providers/flights';
import { getWeather } from '@/server/providers/open-meteo';

// Live weather from Open-Meteo is fetched per request.
export const dynamic = 'force-dynamic';

const CONDITION_ICON: Record<WeatherCondition, LucideIcon> = {
  clear: Sun,
  mostly_clear: Sun,
  partly_cloudy: Cloud,
  overcast: Cloud,
  fog: CloudFog,
  drizzle: CloudDrizzle,
  rain: CloudRain,
  freezing_rain: CloudRain,
  snow: Snowflake,
  snow_grains: Snowflake,
  showers: CloudRain,
  snow_showers: Snowflake,
  thunderstorm: CloudLightning,
  thunderstorm_hail: CloudLightning,
};

function conditionLabel(condition: string): string {
  return condition
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

async function resolveCity(id: string): Promise<CityDetail | null> {
  const curated = await getCityDetail(id);
  if (curated) return curated;

  const live = await getCityByIdentifier(id);
  if (!live) return null;

  return {
    id: live.id,
    name: live.name,
    countryCode: live.countryCode,
    population: live.population,
    center: live.center,
    timezone: 'UTC',
    isCapital: false,
  };
}

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const city = await resolveCity(params.id);
  if (!city) return { title: 'City not found' };
  return {
    title: city.name,
    description: `Population, location and live weather for ${city.name}.`,
  };
}

export default async function CityDetailPage({ params }: { params: { id: string } }) {
  const city = await resolveCity(params.id);
  if (!city) notFound();

  const country = countryByCode(city.countryCode);
  const airports = findNearestAirports(city.center, 3);
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${city.center.lat},${city.center.lng}`;
  const osmUrl = `https://www.openstreetmap.org/?mlat=${city.center.lat}&mlon=${city.center.lng}#map=12/${city.center.lat}/${city.center.lng}`;

  return (
    <PageContainer>
      <PageHeader
        eyebrow={
          <>
            <span className="text-lg leading-none" aria-hidden>
              {countryCodeToFlagEmoji(city.countryCode)}
            </span>
            <Badge variant="primary">{country?.name ?? city.countryCode}</Badge>
            {city.isCapital ? <Badge variant="warning">Capital</Badge> : null}
          </>
        }
        title={city.name}
        description={`${city.admin1 ? `${city.admin1}, ` : ''}${formatCompact(city.population)} people · ${formatCoordinates(
          city.center.lng,
          city.center.lat,
          2,
        )}`}
        actions={
          <>
            <Button asChild variant="outline" size="sm">
              <Link href="/cities">
                <ArrowLeft aria-hidden />
                All cities
              </Link>
            </Button>
            <Button asChild variant="primary" size="sm">
              <Link href={`/globe?lat=${city.center.lat}&lng=${city.center.lng}&zoom=8`}>
                <Globe className="size-3.5" aria-hidden />
                3D Digital Twin
              </Link>
            </Button>
            <Button asChild variant="glass" size="sm">
              <Link href={`/map?lat=${city.center.lat}&lng=${city.center.lng}&zoom=8`}>
                <MapPin className="size-3.5" aria-hidden />
                Open 2D Map
              </Link>
            </Button>
          </>
        }
      />

      <div className="mb-8 grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardContent className="p-0">
            <MapEmbed
              center={city.center}
              zoom={9}
              label={`${city.name} · ${country?.name ?? city.countryCode}`}
              className="h-[280px]"
            />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-5">
            <p className="stat-label mb-3">Overview</p>
            <dl className="flex flex-col gap-3">
              <Fact label="Country" value={country?.name ?? city.countryCode} />
              <Fact label="Population" value={`${formatCompact(city.population)} people`} />
              {city.metroPopulation ? (
                <Fact label="Metro area" value={formatCompact(city.metroPopulation)} />
              ) : null}
              {city.areaKm2 ? (
                <Fact
                  label="Area"
                  value={`${city.areaKm2.toLocaleString('en-US', { maximumFractionDigits: 0 })} km²`}
                />
              ) : null}
              {city.elevationM !== undefined && city.elevationM !== null ? (
                <Fact label="Elevation" value={`${city.elevationM.toLocaleString()} m`} />
              ) : null}
              <Fact label="Timezone" value={city.timezone} />
              <Fact label="Latitude" value={`${formatNumber(city.center.lat, 4)}°`} />
              <Fact label="Longitude" value={`${formatNumber(city.center.lng, 4)}°`} />
            </dl>
            <div className="mt-4 flex flex-wrap gap-2">
              {country ? (
                <Link
                  href={`/countries/${country.code.toLowerCase()}`}
                  className="text-primary inline-flex items-center gap-1 text-xs underline-offset-4 hover:underline"
                >
                  Visit {country.name}
                </Link>
              ) : null}
            </div>
          </CardContent>
        </Card>
      </div>

      <Suspense fallback={<WeatherSkeleton />}>
        <WeatherSection city={city} />
      </Suspense>

      <AiAnalystCard
        title={`AI Urban Brief · ${city.name}`}
        description={`Ask about ${city.name}'s live weather, air quality, infrastructure, or national context.`}
        prompts={[
          `Summarize current conditions and demographics in ${city.name}`,
          `What is ${city.name}'s air quality and weather today?`,
          `Plan a 3-day visit to ${city.name}`,
        ]}
        focus={{
          kind: 'city',
          label: city.name,
          countryCode: city.countryCode,
          cityId: city.id,
          center: city.center,
        }}
      />

      <Section
        title="Nearest airports"
        description="Closest major airports by great-circle proximity."
      >
        <div className="grid gap-3 sm:grid-cols-3">
          {airports.map((airport) => (
            <Card key={airport.icao} className="p-4">
              <div className="flex items-center gap-2">
                <Plane className="text-primary size-4 shrink-0" aria-hidden />
                <p className="min-w-0 flex-1 truncate text-sm font-medium">
                  {airport.city ?? airport.icao}
                </p>
                <Badge variant="neutral">{airport.iata ?? airport.icao}</Badge>
              </div>
              <p className="text-muted-foreground mt-2 truncate text-xs">{airport.name}</p>
            </Card>
          ))}
        </div>
      </Section>

      <Section
        title="External map links"
        description="Inspect coordinates and terrain directly on external map providers."
      >
        <Card>
          <CardContent className="flex flex-wrap gap-2 pt-5">
            <Button variant="outline" size="sm" asChild>
              <a href={googleMapsUrl} target="_blank" rel="noreferrer noopener">
                <MapPin />
                Google Maps
              </a>
            </Button>
            <Button variant="outline" size="sm" asChild>
              <a href={osmUrl} target="_blank" rel="noreferrer noopener">
                <Navigation />
                OpenStreetMap
              </a>
            </Button>
          </CardContent>
        </Card>
      </Section>
    </PageContainer>
  );
}

async function WeatherSection({ city }: { city: CityDetail }) {
  const weather = await getWeather(city.center, city.timezone).catch(() => null);
  if (!weather) return null;

  const beaufort = beaufortFor(weather.now.windSpeed);
  const ConditionIcon = CONDITION_ICON[weather.now.condition] ?? Cloud;
  const nextHours = weather.hourly
    .filter((hour) => new Date(hour.time).getTime() >= new Date(weather.now.observedAt).getTime())
    .slice(0, 12);

  return (
    <Section title="Current weather" description={`Live conditions in ${city.name}.`}>
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Temperature"
          value={formatTemperature(weather.now.temperature)}
          icon={<Thermometer />}
          hint={`Feels like ${formatTemperature(weather.now.apparentTemperature)}`}
        />
        <StatCard
          label="Condition"
          value={conditionLabel(weather.now.condition)}
          icon={<ConditionIcon />}
          hint={weather.attribution}
        />
        <StatCard
          label="Wind"
          value={`${formatNumber(weather.now.windSpeed)} km/h`}
          icon={<Wind />}
          hint={`${beaufort.label} · force ${beaufort.force}`}
        />
        <StatCard
          label="Humidity"
          value={formatPercent(weather.now.humidity, 0)}
          icon={<Droplets />}
        />
      </div>

      {nextHours.length > 0 && (
        <Card>
          <CardContent className="pt-5">
            <h4 className="mb-4 font-semibold">Next 12 hours</h4>
            <div className="scrollbar-none -mx-5 flex gap-3 overflow-x-auto px-5 pb-2">
              {nextHours.map((hour) => (
                <div key={hour.time} className="w-20 shrink-0 text-center text-xs">
                  <p className="text-muted-foreground">
                    {new Date(hour.time).toLocaleTimeString('en-GB', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                  <p className="mt-2 text-sm font-semibold">
                    {formatTemperature(hour.temperature)}
                  </p>
                  <p className="text-2xs text-muted-foreground mt-1">
                    {hour.precipitationProbability}%
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </Section>
  );
}

function WeatherSkeleton() {
  return (
    <div className="mb-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-24" />
        ))}
      </div>
    </div>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt className="stat-label">{label}</dt>
      <dd className="numeric text-right text-sm">{value}</dd>
    </div>
  );
}
