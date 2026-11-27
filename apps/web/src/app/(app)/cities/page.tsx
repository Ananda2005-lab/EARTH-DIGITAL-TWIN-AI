import type { Metadata } from 'next';

import { CitySearch } from '@/components/cities/city-search';
import { PageContainer, PageHeader } from '@/components/layout/page-header';
import { Badge } from '@/components/ui/badge';
import { getGazetteerCities } from '@/server/providers/cities';

export const metadata: Metadata = {
  title: 'Cities',
  description:
    'Urban intelligence for major cities worldwide with live data on population, geography, climate and economy.',
};

// Reads live from the backend gazetteer API (with offline reference fallback).
export const dynamic = 'force-dynamic';

export default async function CitiesPage() {
  const cities = await getGazetteerCities();

  return (
    <PageContainer>
      <PageHeader
        eyebrow={<Badge variant="primary">{cities.length} cities</Badge>}
        title="Cities"
        description="Major urban centers and capital cities worldwide, ordered by population. Search by name or country code."
      />

      <CitySearch cities={cities} />
    </PageContainer>
  );
}
