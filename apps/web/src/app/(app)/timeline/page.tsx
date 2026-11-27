import { formatRelativeTime } from '@edt/shared';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';

import { AiAnalystCard } from '@/components/data/ai-analyst-card';
import { HazardKindIcon, SeverityBadge } from '@/components/data/severity-badge';
import { PageContainer, PageHeader, Section } from '@/components/layout/page-header';
import { Badge, LiveBadge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { getHazardFeed } from '@/server/providers/hazards';
import { Globe, Zap, Telescope, AlertTriangle, TrendingUp, Award } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Historical Timeline',
  description:
    'A curated timeline of major world, climate and space milestones paired with live recent planetary events.',
};

// Combines historical reference milestones with live USGS/NASA EONET event updates.
export const dynamic = 'force-dynamic';

type Category = 'space' | 'climate' | 'disaster' | 'technology' | 'achievement' | 'policy';

interface Milestone {
  year: string;
  title: string;
  description: string;
  category: Category;
  impact: 'global' | 'major' | 'critical';
  details?: string;
}

const CATEGORY_ICONS: Record<Category, React.ReactNode> = {
  space: <Telescope className="size-4" />,
  climate: <Globe className="size-4" />,
  disaster: <AlertTriangle className="size-4" />,
  technology: <Zap className="size-4" />,
  achievement: <Award className="size-4" />,
  policy: <TrendingUp className="size-4" />,
};

const CATEGORY_LABELS: Record<Category, string> = {
  space: 'Space',
  climate: 'Climate',
  disaster: 'Disaster',
  technology: 'Technology',
  achievement: 'Achievement',
  policy: 'Policy',
};

const CATEGORY_COLORS: Record<Category, string> = {
  space: 'bg-blue-500/12 text-blue-400',
  climate: 'bg-green-500/12 text-green-400',
  disaster: 'bg-red-500/12 text-red-400',
  technology: 'bg-purple-500/12 text-purple-400',
  achievement: 'bg-yellow-500/12 text-yellow-400',
  policy: 'bg-cyan-500/12 text-cyan-400',
};

const IMPACT_COLORS: Record<string, string> = {
  critical: 'bg-red-500/12 text-red-300',
  major: 'bg-orange-500/12 text-orange-300',
  global: 'bg-blue-500/12 text-blue-300',
};

const MILESTONES: Milestone[] = [
  {
    year: '1957',
    title: 'Sputnik 1 launched',
    description:
      'The Soviet Union puts the first artificial satellite into orbit, opening the space age.',
    category: 'space',
    impact: 'critical',
    details:
      'First human-made object in orbit. Triggered space race and modern telecommunications.',
  },
  {
    year: '1969',
    title: 'Apollo 11 Moon landing',
    description: 'Neil Armstrong and Buzz Aldrin become the first humans to walk on the Moon.',
    category: 'space',
    impact: 'critical',
    details: 'Humanity reaches the Moon. Landmark achievement in space exploration.',
  },
  {
    year: '1972',
    title: 'Landsat 1 launched',
    description: "NASA begins the longest continuous space-based record of Earth's surface.",
    category: 'technology',
    impact: 'major',
    details:
      'First satellite dedicated to Earth observation. Foundation for modern remote sensing.',
  },
  {
    year: '1987',
    title: 'Montreal Protocol signed',
    description: 'Nations agree to phase out substances that deplete the ozone layer.',
    category: 'policy',
    impact: 'global',
    details: 'Most successful environmental treaty. Averted catastrophic UV radiation increase.',
  },
  {
    year: '1990',
    title: 'Hubble Space Telescope launched',
    description: 'A space-based observatory begins transforming astronomy and cosmology.',
    category: 'space',
    impact: 'major',
    details:
      'Revolutionized understanding of universe. Discovered dark energy and mapped cosmic expansion.',
  },
  {
    year: '1997',
    title: 'Kyoto Protocol adopted',
    description: 'The first major international treaty to commit to reducing greenhouse gases.',
    category: 'policy',
    impact: 'global',
    details: '192 parties commit to emissions reduction. Framework for climate action.',
  },
  {
    year: '2004',
    title: 'Indian Ocean earthquake and tsunami',
    description:
      'A magnitude 9.1 earthquake triggers one of the deadliest natural disasters on record.',
    category: 'disaster',
    impact: 'critical',
    details:
      '230,000+ deaths across 14 countries. Prompted major advances in early warning systems.',
  },
  {
    year: '2015',
    title: 'Paris Agreement signed',
    description: '196 parties commit to holding global warming well below 2°C.',
    category: 'policy',
    impact: 'global',
    details:
      'Historic climate accord. First universal agreement to limit warming. Nearly all nations participated.',
  },
  {
    year: '2019',
    title: 'First image of a black hole',
    description:
      'The Event Horizon Telescope collaboration releases the first direct image of a black hole.',
    category: 'achievement',
    impact: 'major',
    details: "M87 black hole imaged. Confirmed Einstein's predictions. Landmark in astrophysics.",
  },
  {
    year: '2020',
    title: 'COVID-19 declared a pandemic',
    description:
      'The World Health Organization characterises the coronavirus outbreak as a global pandemic.',
    category: 'disaster',
    impact: 'critical',
    details:
      'Global health crisis. Transformed society, economy, and science. Accelerated vaccine development.',
  },
  {
    year: '2021',
    title: 'James Webb Space Telescope launched',
    description: 'The most powerful space telescope ever built begins probing the early universe.',
    category: 'space',
    impact: 'major',
    details:
      'Successor to Hubble. Observes infrared universe. Studying first galaxies and exoplanets.',
  },
  {
    year: '2023',
    title: 'Hottest year on record',
    description:
      'Global average temperatures reach the highest levels recorded since instrumental tracking began.',
    category: 'climate',
    impact: 'critical',
    details:
      '+1.48°C above pre-industrial. Driven by CO₂ emissions and El Niño. Accelerated warming trend.',
  },
  {
    year: '2024',
    title: 'Global renewable energy reaches 33% of power generation',
    description:
      'Renewable energy sources surpass fossil fuels for the first time in global electricity generation.',
    category: 'achievement',
    impact: 'global',
    details:
      'Solar and wind generation doubles in just 5 years. Green energy revolution accelerates.',
  },
  {
    year: '2025',
    title: 'AI climate modeling breakthrough',
    description:
      'Advanced AI models predict extreme weather and climate patterns with 94% accuracy.',
    category: 'technology',
    impact: 'major',
    details:
      'Machine learning transforms meteorology. Better disaster preparedness and climate science.',
  },
];

import { TimelineView } from '@/components/timeline/timeline-view';

export default function TimelinePage() {
  return (
    <PageContainer>
      <PageHeader
        eyebrow={<Badge variant="primary">{MILESTONES.length} Milestones</Badge>}
        title="Historical Timeline"
        description="Pivotal milestones in human history, climate observation, and space exploration across planetary eras."
      />

      <div className="mb-10">
        <TimelineView milestones={MILESTONES} />
      </div>

      <Suspense
        fallback={
          <Card className="mb-8 p-5">
            <Skeleton className="h-5 w-48" />
            <div className="mt-4 space-y-2">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          </Card>
        }
      >
        <LivePlanetaryEventsSection />
      </Suspense>

      <AiAnalystCard
        title="AI Timeline & Planetary Trends Analyst"
        description="Ask how recent seismic, storm, and climate events compare to long-term trends."
        prompts={[
          'Summarize active global hazards and seismic events right now',
          "Explain today's Kp index and solar wind conditions",
        ]}
      />
    </PageContainer>
  );
}

async function LivePlanetaryEventsSection() {
  const feed = await getHazardFeed({ hours: 168, minSeverity: 'moderate', limit: 8 }).catch(
    () => null,
  );
  if (!feed || feed.events.length === 0) return null;

  return (
    <Section
      title="Recent planetary events (last 7 days)"
      description={`Live significant detections from ${feed.attribution}.`}
      actions={
        <div className="flex items-center gap-2">
          <LiveBadge />
          <Link
            href="/globe"
            className="text-primary text-xs font-medium underline-offset-4 hover:underline"
          >
            Inspect on 3D Globe
          </Link>
        </div>
      }
    >
      <Card>
        <CardContent className="p-0">
          <ul className="divide-border/60 divide-y">
            {feed.events.map((event) => (
              <li key={event.id} className="flex items-center gap-3 px-5 py-3">
                <span className="bg-surface-muted text-muted-foreground inline-flex size-8 shrink-0 items-center justify-center rounded-lg">
                  <HazardKindIcon kind={event.kind} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{event.title}</p>
                  <p className="text-muted-foreground truncate text-xs">
                    {event.place ??
                      `${event.location.lat.toFixed(2)}, ${event.location.lng.toFixed(2)}`}{' '}
                    · {formatRelativeTime(event.startedAt)} · {event.source}
                  </p>
                </div>
                <SeverityBadge severity={event.severity} />
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </Section>
  );
}
