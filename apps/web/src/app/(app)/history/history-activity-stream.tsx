'use client';

import { formatRelativeTime, type HistoryEntry } from '@edt/shared';
import { Search, Sparkles, MapPin, Layers, FileText, Globe, ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { HistoryKindIcon, KIND_LABEL } from './history-kind-icon';

export function HistoryActivityStream({ items }: { items: HistoryEntry[] }) {
  const [query, setQuery] = React.useState('');
  const [filterKind, setFilterKind] = React.useState<HistoryEntry['kind'] | 'all'>('all');

  const filtered = React.useMemo(() => {
    return items.filter((item) => {
      if (filterKind !== 'all' && item.kind !== filterKind) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return item.label.toLowerCase().includes(q) || (item.detail && item.detail.toLowerCase().includes(q));
      }
      return true;
    });
  }, [items, query, filterKind]);

  return (
    <div className="space-y-6">
      {/* Search and Filter Pill Bar */}
      <div className="rounded-2xl border border-border/80 bg-gradient-to-r from-surface/90 via-surface/60 to-surface-muted/40 p-4 shadow-lg backdrop-blur-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 sm:max-w-xs">
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search previous queries or places…"
              leading={<Search className="text-muted-foreground size-4" />}
              className="h-9 text-xs"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setFilterKind('all')}
              className={cn(
                'rounded-lg px-2.5 py-1 text-xs font-medium transition-all duration-200',
                filterKind === 'all'
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'bg-surface/80 hover:bg-surface-strong text-muted-foreground',
              )}
            >
              All Activity ({items.length})
            </button>
            {(['ai', 'place', 'search', 'report', 'layer'] as HistoryEntry['kind'][]).map((kind) => {
              const count = items.filter((i) => i.kind === kind).length;
              if (count === 0) return null;
              return (
                <button
                  key={kind}
                  type="button"
                  onClick={() => setFilterKind(kind)}
                  className={cn(
                    'rounded-lg px-2.5 py-1 text-xs font-medium transition-all duration-200 border',
                    filterKind === kind
                      ? 'bg-primary/20 text-primary border-primary/50 font-semibold shadow-sm'
                      : 'bg-surface/80 hover:bg-surface-strong text-muted-foreground border-border/40',
                  )}
                >
                  {KIND_LABEL[kind]} ({count})
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Activity List */}
      {filtered.length === 0 ? (
        <Card className="p-8 text-center border-dashed">
          <p className="text-sm font-medium">No activity items match your search.</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setFilterKind('all');
            }}
            className="text-primary mt-2 text-xs hover:underline font-medium"
          >
            Reset filters
          </button>
        </Card>
      ) : (
        <Card className="border-border/80 shadow-xl overflow-hidden rounded-2xl">
          <CardContent className="p-0">
            <div className="max-h-[700px] overflow-y-auto overscroll-contain divide-y divide-border/60">
              <ul className="divide-border/60 divide-y pb-4">
                {filtered.map((entry) => (
                  <li
                    key={entry.id}
                    className="group flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 transition-colors hover:bg-surface-strong/60"
                  >
                    <div className="flex items-center gap-4 min-w-0 flex-1">
                      <span className="bg-surface-muted text-primary inline-flex size-10 shrink-0 min-w-10 items-center justify-center rounded-xl border border-border/60 shadow-sm group-hover:scale-105 group-hover:border-primary/40 transition-all">
                        <HistoryKindIcon kind={entry.kind} className="size-5 shrink-0" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                          {entry.label}
                        </p>
                        <p className="text-muted-foreground mt-1 truncate text-xs font-mono">
                          {entry.detail ? `${entry.detail} · ` : ''}
                          {formatRelativeTime(entry.createdAt)}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-3 pl-14 sm:pl-0">
                      <Badge variant="neutral" className="text-xs bg-surface-muted/90 shrink-0">
                        {KIND_LABEL[entry.kind]}
                      </Badge>

                      {entry.kind === 'ai' ? (
                        <Link
                          href="/ai"
                          className="inline-flex items-center gap-1 text-xs text-primary font-medium hover:underline shrink-0"
                        >
                          Ask again <ArrowUpRight className="size-3" />
                        </Link>
                      ) : (
                        <Link
                          href="/globe"
                          className="inline-flex items-center gap-1 text-xs text-primary font-medium hover:underline shrink-0"
                        >
                          Inspect <ArrowUpRight className="size-3" />
                        </Link>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
