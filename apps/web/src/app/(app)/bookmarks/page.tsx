import {
  countryCodeToFlagEmoji,
  formatRelativeTime,
  type Bookmark,
  type BookmarkCollection,
  type PaginatedResult,
} from '@edt/shared';
import { MapPin, Pin, Route, Square, Tag as TagIcon, Telescope, Globe, ArrowUpRight, Compass } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';

import { PageContainer, PageHeader, Section } from '@/components/layout/page-header';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { serverApi } from '@/lib/api/server';
import { cn } from '@/lib/utils';
import {
  DEMO_BOOKMARKS,
  DEMO_COLLECTIONS,
  paginated,
} from '@/lib/demo-session';

import { NewBookmarkDialog } from './new-bookmark-dialog';

export const metadata: Metadata = {
  title: 'Saved Places',
  description:
    'Collections of places, views and areas of interest — bookmarked places, views, areas and routes, organised into collections.',
};

export const dynamic = 'force-dynamic';

const KIND_ICON = { place: MapPin, view: Telescope, area: Square, route: Route } as const;
const KIND_LABEL = { place: 'Place', view: 'View', area: 'Area', route: 'Route' } as const;

interface BookmarksData {
  bookmarks: PaginatedResult<Bookmark>;
  collections: BookmarkCollection[];
}

async function loadBookmarks(collectionId?: string): Promise<BookmarksData> {
  try {
    const [bookmarks, collections] = await Promise.all([
      serverApi<PaginatedResult<Bookmark>>('/bookmarks', {
        query: { pageSize: 60, collectionId, sortDir: 'desc' },
      }),
      serverApi<BookmarkCollection[]>('/bookmarks/collections'),
    ]);
    if (bookmarks && collections) {
      return { bookmarks, collections };
    }
  } catch {
    // Fall back to rich demo session catalog when unauthenticated
  }

  const items = collectionId
    ? DEMO_BOOKMARKS.filter((b) => b.collectionId === collectionId)
    : DEMO_BOOKMARKS;

  return {
    bookmarks: paginated(items, 1, 60),
    collections: DEMO_COLLECTIONS,
  };
}

export default async function BookmarksPage({
  searchParams,
}: {
  searchParams: { collection?: string };
}) {
  const activeCollection = searchParams.collection;
  const data = await loadBookmarks(activeCollection);

  return (
    <PageContainer>
      <PageHeader
        eyebrow={<Badge variant="primary">{data.bookmarks.total} saved</Badge>}
        title="Saved Places"
        description="Everywhere you have pinned on the globe, grouped into curated geospatial collections."
        actions={<NewBookmarkDialog collections={data.collections} />}
      />

      {data.collections.length > 0 ? (
        <div className="mb-6 flex flex-wrap items-center gap-2">
          <Link
            href="/bookmarks"
            className="focus-visible:ring-ring rounded-full outline-none focus-visible:ring-2"
          >
            <Badge variant={activeCollection ? 'neutral' : 'primary'}>All</Badge>
          </Link>
          {data.collections.map((collection) => (
            <Link
              key={collection.id}
              href={`/bookmarks?collection=${collection.id}`}
              className="focus-visible:ring-ring rounded-full outline-none focus-visible:ring-2"
            >
              <Badge variant={activeCollection === collection.id ? 'primary' : 'neutral'}>
                <span
                  className="size-1.5 rounded-full"
                  style={{ backgroundColor: collection.color }}
                  aria-hidden
                />
                {collection.name}
                <span className="text-muted-foreground ml-1">{collection.bookmarkCount}</span>
              </Badge>
            </Link>
          ))}
        </div>
      ) : null}

      {data.bookmarks.items.length === 0 ? (
        <Card className="border-border/80 bg-gradient-to-br from-surface/90 via-surface/60 to-surface-muted/40 p-10 text-center shadow-lg">
          <p className="display-tight text-base font-semibold">No bookmarks yet</p>
          <p className="text-muted-foreground mx-auto mt-2 max-w-sm text-sm">
            Save a place, view, area or route from anywhere on the globe and it will show up
            here with interactive telemetry links.
          </p>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 pb-8">
          {data.bookmarks.items.map((bookmark) => (
            <BookmarkTile key={bookmark.id} bookmark={bookmark} />
          ))}
        </div>
      )}
    </PageContainer>
  );
}

function BookmarkTile({ bookmark }: { bookmark: Bookmark }) {
  const Icon = KIND_ICON[bookmark.kind];
  return (
    <Card className="group relative flex flex-col justify-between overflow-hidden border-border/80 bg-gradient-to-br from-surface/90 via-surface/60 to-surface-muted/40 p-5 shadow-lg transition-all duration-300 hover:-translate-y-1 hover:border-primary/50 hover:shadow-[0_8px_30px_rgba(56,189,248,0.12)] min-h-[220px]">
      <div>
        <div className="flex items-start gap-3">
          <span
            className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-xl border border-border/50 shadow-sm"
            style={{ backgroundColor: `${bookmark.color}22`, color: bookmark.color }}
          >
            <Icon className="size-4" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              {bookmark.countryCode ? (
                <span className="inline-flex items-center justify-center rounded px-1.5 py-0.5 text-[10px] font-mono font-bold uppercase bg-surface-muted/90 border border-border/70 text-primary shrink-0 shadow-sm">
                  {bookmark.countryCode}
                </span>
              ) : null}
              <p className="truncate text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                {bookmark.name}
              </p>
              {bookmark.pinned ? (
                <Pin className="text-warning size-3.5 shrink-0 fill-current ml-auto" aria-hidden />
              ) : null}
            </div>
            <p className="text-muted-foreground line-clamp-2 text-xs font-mono mt-1.5 leading-relaxed">
              {bookmark.description ??
                `${bookmark.center.lat.toFixed(2)}, ${bookmark.center.lng.toFixed(2)}`}
            </p>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-border/60 pt-3">
          <Badge variant="neutral" className="text-xs bg-surface-muted/80">
            {KIND_LABEL[bookmark.kind]}
          </Badge>
          {bookmark.tags.length > 0 ? (
            <span className="text-muted-foreground inline-flex items-center gap-1 text-[11px] truncate max-w-[150px]">
              <TagIcon className="size-3 shrink-0" aria-hidden />
              <span className="truncate">{bookmark.tags.slice(0, 2).join(', ')}</span>
              {bookmark.tags.length > 2 ? ` +${bookmark.tags.length - 2}` : ''}
            </span>
          ) : null}
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-border/60 flex items-center justify-between gap-3 text-xs">
        <span className="text-muted-foreground text-[11px] truncate flex-1">
          Saved {formatRelativeTime(bookmark.createdAt)}
        </span>
        <Link
          href={`/globe?lat=${bookmark.center.lat}&lng=${bookmark.center.lng}&zoom=6`}
          className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium text-primary bg-primary/10 hover:bg-primary/20 border border-primary/25 transition-all duration-200 shrink-0"
        >
          <span>Orbit</span>
          <ArrowUpRight className="size-3" />
        </Link>
      </div>
    </Card>
  );
}
