'use client';

import { formatArea, formatCompact, formatNumber, type AiComparisonResult } from '@edt/shared';
import { ArrowLeftRight, Bot, Loader2, LogIn, Search, Sparkles } from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';
import { toast } from 'sonner';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { MarkdownBlock } from '@/components/ui/markdown-block';
import { api, ApiError, describeError } from '@/lib/api/client';
import { countryByCode, findCountries, type CountryReference } from '@/lib/data/countries';
import { cn } from '@/lib/utils';

/**
 * Side-by-side comparison backed by the verified country reference dataset,
 * enriched on demand with AI cross-dimension comparison (`/api/ai/compare`)
 * pulling live World Bank indicators and Open-Meteo conditions.
 */
export function CountryCompare() {
  const [codeA, setCodeA] = React.useState('IN');
  const [codeB, setCodeB] = React.useState('BR');
  const [aiLoading, setAiLoading] = React.useState(false);
  const [aiResult, setAiResult] = React.useState<AiComparisonResult | null>(null);
  const [unauthorised, setUnauthorised] = React.useState(false);

  const countryA = countryByCode(codeA) ?? null;
  const countryB = countryByCode(codeB) ?? null;

  React.useEffect(() => {
    setAiResult(null);
    setUnauthorised(false);
  }, [codeA, codeB]);

  const runAiCompare = async () => {
    if (!countryA || !countryB || aiLoading) return;
    setAiLoading(true);
    setUnauthorised(false);
    try {
      const res = await api<AiComparisonResult>('/ai/compare', {
        method: 'POST',
        body: {
          targets: [
            { kind: 'country', id: countryA.code },
            { kind: 'country', id: countryB.code },
          ],
          dimensions: ['economy', 'demographics', 'climate'],
        },
      });
      setAiResult(res);
    } catch (error) {
      if (error instanceof ApiError && error.isUnauthorised) {
        setUnauthorised(true);
        return;
      }
      const { title, description } = describeError(error);
      toast.error(title, { description });
    } finally {
      setAiLoading(false);
    }
  };

  const rows: { label: string; a: React.ReactNode; b: React.ReactNode }[] = [
    { label: 'Continent', a: countryA?.continent ?? '—', b: countryB?.continent ?? '—' },
    { label: 'Subregion', a: countryA?.subregion ?? '—', b: countryB?.subregion ?? '—' },
    { label: 'Capital', a: countryA?.capital ?? '—', b: countryB?.capital ?? '—' },
    {
      label: 'Population',
      a: countryA ? formatCompact(countryA.population) : '—',
      b: countryB ? formatCompact(countryB.population) : '—',
    },
    {
      label: 'Area',
      a: countryA ? formatArea(countryA.areaKm2) : '—',
      b: countryB ? formatArea(countryB.areaKm2) : '—',
    },
    {
      label: 'Population density',
      a: countryA ? `${formatNumber(countryA.population / countryA.areaKm2, 1)} /km²` : '—',
      b: countryB ? `${formatNumber(countryB.population / countryB.areaKm2, 1)} /km²` : '—',
    },
    {
      label: 'Currencies',
      a: countryA ? formatCurrencies(countryA) : '—',
      b: countryB ? formatCurrencies(countryB) : '—',
    },
    {
      label: 'Languages',
      a: countryA ? formatLanguages(countryA) : '—',
      b: countryB ? formatLanguages(countryB) : '—',
    },
  ];

  return (
    <div>
      <Card className="mb-6 p-4">
        <div className="grid items-start gap-3 sm:grid-cols-[1fr_auto_1fr]">
          <CountryPicker label="Country A" value={countryA} onSelect={(c) => setCodeA(c.code)} />
          <span className="text-muted-foreground mx-auto mt-9 hidden sm:block" aria-hidden>
            <ArrowLeftRight className="size-4" />
          </span>
          <CountryPicker label="Country B" value={countryB} onSelect={(c) => setCodeB(c.code)} />
        </div>
      </Card>

      <Card>
        <CardHeader className="flex-row flex-wrap items-center justify-between gap-3">
          <CardTitle>
            {countryA?.flagEmoji ?? ''} {countryA?.name ?? 'Country A'} vs{' '}
            {countryB?.flagEmoji ?? ''} {countryB?.name ?? 'Country B'}
          </CardTitle>
          <Button
            size="sm"
            variant="secondary"
            disabled={!countryA || !countryB || aiLoading}
            onClick={() => void runAiCompare()}
          >
            {aiLoading ? <Loader2 className="animate-spin" /> : <Sparkles />}
            {aiResult ? 'Refresh AI Live Comparison' : 'Analyze Live & AI Metrics'}
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          <dl className="divide-border/60 divide-y">
            {rows.map((row) => (
              <div
                key={row.label}
                className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 px-5 py-3 sm:px-6"
              >
                <dd className="truncate text-right text-sm">{row.a}</dd>
                <dt className="stat-label text-center">{row.label}</dt>
                <dd className="truncate text-left text-sm">{row.b}</dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>

      {unauthorised ? (
        <Card className="mt-6 p-4">
          <p className="text-muted-foreground flex items-center gap-2 text-sm">
            <LogIn className="size-4" aria-hidden />
            <Link href="/login" className="text-primary underline-offset-4 hover:underline">
              Sign in
            </Link>{' '}
            to unlock live World Bank + Open-Meteo AI cross-country comparisons.
          </p>
        </Card>
      ) : null}

      {aiResult ? (
        <Card className="mt-6">
          <CardHeader className="flex-row flex-wrap items-center justify-between gap-2 pb-3">
            <div className="flex items-center gap-2">
              <Bot className="text-primary size-4" aria-hidden />
              <CardTitle className="text-base">Live Telemetry & AI Synthesis</CardTitle>
            </div>
            {aiResult.winnerByDimension ? (
              <div className="flex flex-wrap gap-1.5">
                {Object.entries(aiResult.winnerByDimension).map(([dim, winner]) => (
                  <Badge key={dim} variant="secondary">
                    {dim}: {winner}
                  </Badge>
                ))}
              </div>
            ) : null}
          </CardHeader>
          <CardContent className="space-y-5 pt-0">
            {aiResult.table && aiResult.table.length > 0 ? (
              <dl className="divide-border/60 rounded-xl border">
                {aiResult.table.map((entry) => (
                  <div
                    key={entry.dimension}
                    className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 px-4 py-2.5 text-sm"
                  >
                    <dd className="numeric text-right">
                      {countryA
                        ? (entry.values[countryA.name] ?? entry.values[countryA.code] ?? '—')
                        : '—'}
                    </dd>
                    <dt className="stat-label text-center">{entry.dimension}</dt>
                    <dd className="numeric text-left">
                      {countryB
                        ? (entry.values[countryB.name] ?? entry.values[countryB.code] ?? '—')
                        : '—'}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : null}
            <MarkdownBlock
              content={aiResult.narrative}
              className="bg-surface-muted/40 rounded-xl p-4 text-sm leading-relaxed"
            />
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}

function formatCurrencies(country: CountryReference): string {
  if (country.currencies.length === 0) return '—';
  return country.currencies.map((currency) => `${currency.name} (${currency.code})`).join(', ');
}

function formatLanguages(country: CountryReference): string {
  if (country.languages.length === 0) return '—';
  return country.languages.map((language) => language.name).join(', ');
}

/** Search box with a dropdown of fuzzy matches, backed by the bundled gazetteer. */
function CountryPicker({
  label,
  value,
  onSelect,
}: {
  label: string;
  value: CountryReference | null;
  onSelect: (country: CountryReference) => void;
}) {
  const id = React.useId();
  const [query, setQuery] = React.useState('');
  const [open, setOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  const results = React.useMemo(() => (query.trim() ? findCountries(query, 8) : []), [query]);

  React.useEffect(() => {
    const onClickOutside = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  return (
    <div ref={containerRef} className="relative">
      <label htmlFor={id} className="stat-label mb-1.5 block">
        {label}
      </label>
      <Input
        id={id}
        leading={<Search />}
        value={open ? query : (value?.name ?? '')}
        placeholder="Search countries…"
        onFocus={() => {
          setQuery('');
          setOpen(true);
        }}
        onChange={(event) => setQuery(event.target.value)}
      />
      {open && results.length > 0 ? (
        <div className="glass glass-highlight absolute z-10 mt-1.5 max-h-64 w-full overflow-y-auto rounded-xl p-1.5 shadow-lg">
          {results.map((country) => (
            <button
              key={country.code}
              type="button"
              onClick={() => {
                onSelect(country);
                setQuery('');
                setOpen(false);
              }}
              className={cn(
                'flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition-colors',
                'hover:bg-surface-muted',
              )}
            >
              <span aria-hidden>{country.flagEmoji}</span>
              <span className="min-w-0 flex-1 truncate">{country.name}</span>
              <span className="text-muted-foreground text-xs">{country.code}</span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
