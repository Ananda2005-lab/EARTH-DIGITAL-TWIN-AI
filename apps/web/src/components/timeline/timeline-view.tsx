'use client';

import * as React from 'react';
import { motion, AnimatePresence, useScroll, useSpring, useTransform } from 'framer-motion';
import {
  Search,
  Telescope,
  Globe,
  AlertTriangle,
  Zap,
  Award,
  TrendingUp,
  Sparkles,
  Layers,
  ChevronRight,
  X,
  ExternalLink,
  Clock,
  ShieldAlert,
  Compass,
  Radio,
  Sliders,
  Maximize2,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

export type Category = 'space' | 'climate' | 'disaster' | 'technology' | 'achievement' | 'policy';

export interface Milestone {
  year: string;
  title: string;
  description: string;
  category: Category;
  impact: 'global' | 'major' | 'critical';
  details?: string;
}

const CATEGORY_ICONS: Record<Category, React.ReactNode> = {
  space: <Telescope className="size-3.5" />,
  climate: <Globe className="size-3.5" />,
  disaster: <AlertTriangle className="size-3.5" />,
  technology: <Zap className="size-3.5" />,
  achievement: <Award className="size-3.5" />,
  policy: <TrendingUp className="size-3.5" />,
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
  space: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
  climate: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  disaster: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
  technology: 'bg-purple-500/15 text-purple-400 border-purple-500/30',
  achievement: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  policy: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30',
};

const IMPACT_COLORS: Record<string, string> = {
  critical: 'bg-rose-500/20 text-rose-300 border-rose-500/40 shadow-[0_0_15px_rgba(244,63,94,0.3)]',
  major: 'bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-[0_0_15px_rgba(245,158,11,0.3)]',
  global: 'bg-sky-500/20 text-sky-300 border-sky-500/40 shadow-[0_0_15px_rgba(14,165,233,0.3)]',
};

type Era = 'all' | 'space_age' | 'digital_earth' | 'climate_ai';

const ERAS: { id: Era; label: string; range: string; desc: string }[] = [
  { id: 'all', label: 'All Eras', range: '1957–Present', desc: 'From Sputnik and early orbital flights to contemporary planetary AI models.' },
  { id: 'space_age', label: 'Space Age', range: '1957–1979', desc: 'The dawn of satellite telemetry, lunar exploration, and Earth observation.' },
  { id: 'digital_earth', label: 'Digital Earth', range: '1980–2010', desc: 'Global environmental pacts, the Internet revolution, and orbital observatories.' },
  { id: 'climate_ai', label: 'Climate & AI', range: '2011–2026', desc: 'Accelerating planetary boundaries, deep space imaging, and real-time digital twins.' },
];

export function TimelineView({ milestones }: { milestones: Milestone[] }) {
  const [query, setQuery] = React.useState('');
  const [selectedCategory, setSelectedCategory] = React.useState<Category | 'all'>('all');
  const [selectedEra, setSelectedEra] = React.useState<Era>('all');
  const [activeMilestone, setActiveMilestone] = React.useState<Milestone | null>(null);

  const containerRef = React.useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: containerRef, offset: ['start start', 'end end'] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });

  const filtered = React.useMemo(() => {
    return milestones.filter((m) => {
      const yearNum = parseInt(m.year, 10);
      if (selectedEra === 'space_age' && (yearNum < 1957 || yearNum > 1979)) return false;
      if (selectedEra === 'digital_earth' && (yearNum < 1980 || yearNum > 2010)) return false;
      if (selectedEra === 'climate_ai' && yearNum < 2011) return false;

      if (selectedCategory !== 'all' && m.category !== selectedCategory) return false;

      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          m.title.toLowerCase().includes(q) ||
          m.description.toLowerCase().includes(q) ||
          m.year.includes(q) ||
          (m.details && m.details.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [milestones, query, selectedCategory, selectedEra]);

  const currentEraObj = ERAS.find((e) => e.id === selectedEra) ?? ERAS[0]!;

  return (
    <div ref={containerRef} className="relative space-y-8">
      {/* Interactive Controls Bar with Glassmorphic HUD styling & layout animations */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="relative overflow-hidden rounded-2xl border border-primary/30 bg-gradient-to-r from-surface/95 via-surface/80 to-surface-muted/50 p-5 shadow-2xl backdrop-blur-xl"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-xs">
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search milestones, missions, treaties…"
              leading={<Search className="text-muted-foreground size-4" />}
              className="h-9.5 text-xs transition-all focus:border-primary/50 bg-surface/50"
            />
          </div>

          {/* Era selector tabs with animated layout pills */}
          <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-surface-muted/50 border border-border/50">
            <Layers className="text-muted-foreground ml-1.5 mr-1 size-3.5" />
            {ERAS.map((era) => {
              const active = selectedEra === era.id;
              return (
                <button
                  key={era.id}
                  type="button"
                  onClick={() => setSelectedEra(era.id)}
                  className={`relative rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-200 z-10 ${
                    active ? 'text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {active && (
                    <motion.div
                      layoutId="activeEraPill"
                      className="absolute inset-0 rounded-lg bg-primary shadow-lg shadow-primary/30 -z-10"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                  {era.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Era Context Hint */}
        <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-t border-border/60 pt-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-2">
            <Sparkles className="size-3.5 text-primary animate-pulse" />
            <strong className="text-foreground font-semibold">{currentEraObj.label} ({currentEraObj.range}):</strong>{' '}
            {currentEraObj.desc}
          </span>
          <span className="shrink-0 font-mono text-xs px-2 py-0.5 rounded-md bg-surface border border-border/60">
            {filtered.length} of {milestones.length} milestones
          </span>
        </div>
      </motion.div>

      {/* Category Filter Pills */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1, duration: 0.4 }}
        className="flex flex-wrap items-center gap-2"
      >
        <button
          type="button"
          onClick={() => setSelectedCategory('all')}
          className={`rounded-full px-3.5 py-1 text-xs font-semibold transition-all duration-200 ${
            selectedCategory === 'all'
              ? 'bg-primary/20 text-primary border-primary/50 border shadow-sm'
              : 'bg-surface-muted hover:bg-surface-strong text-muted-foreground border-border/50 border'
          }`}
        >
          All Categories ({milestones.length})
        </button>
        {(Object.keys(CATEGORY_LABELS) as Category[]).map((cat) => {
          const count = milestones.filter((m) => m.category === cat).length;
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-semibold transition-all duration-200 ${
                active
                  ? `${CATEGORY_COLORS[cat]} border-current shadow-md scale-105`
                  : 'border-border/50 bg-surface-muted text-muted-foreground hover:bg-surface-strong'
              }`}
            >
              {CATEGORY_ICONS[cat]}
              <span>{CATEGORY_LABELS[cat]}</span>
              <span className="opacity-70 text-[10px]">({count})</span>
            </button>
          );
        })}
      </motion.div>

      {/* Milestones Flow with Dynamic Scroll Fill Line */}
      {filtered.length === 0 ? (
        <Card className="p-10 text-center border-dashed">
          <p className="text-sm font-medium">No planetary milestones match your criteria.</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSelectedCategory('all');
              setSelectedEra('all');
            }}
            className="text-primary mt-3 text-xs hover:underline font-semibold"
          >
            Reset all filters
          </button>
        </Card>
      ) : (
        <div className="relative ml-4 sm:ml-8 pl-8 sm:pl-10 space-y-8">
          {/* Static Track Line */}
          <div className="absolute left-0 top-3 bottom-6 w-[2px] bg-border/40" />

          {/* Dynamic Glowing Scroll Beam */}
          <motion.div
            style={{ scaleY, originY: 0 }}
            className="absolute left-0 top-3 bottom-6 w-[2px] bg-gradient-to-b from-primary via-sky-400 to-indigo-500 shadow-[0_0_12px_rgba(56,189,248,0.8)]"
          />

          <AnimatePresence mode="popLayout">
            {filtered.map((milestone, idx) => (
              <TimelineCardItem
                key={milestone.year + milestone.title}
                milestone={milestone}
                idx={idx}
                onSelect={() => setActiveMilestone(milestone)}
              />
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Expanded Modal with High-End Backdrop Blur and Framer Motion Spring Pop */}
      <AnimatePresence>
        {activeMilestone && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/75 backdrop-blur-md"
              onClick={() => setActiveMilestone(null)}
            />

            {/* Modal Dialog */}
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 20 }}
              transition={{ type: 'spring', stiffness: 350, damping: 25 }}
              className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-primary/40 bg-surface/95 p-6 sm:p-8 shadow-2xl backdrop-blur-2xl z-10"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Radial ambient glow */}
              <div className="absolute -right-20 -top-20 size-64 rounded-full bg-primary/20 blur-3xl pointer-events-none" />

              <button
                type="button"
                onClick={() => setActiveMilestone(null)}
                className="absolute right-4 top-4 rounded-full p-2 text-muted-foreground hover:bg-surface-strong hover:text-foreground transition-colors"
                aria-label="Close dialog"
              >
                <X className="size-4" />
              </button>

              <div className="flex items-center gap-3">
                <span className="text-2xl font-mono font-extrabold text-primary tracking-tight">
                  {activeMilestone.year}
                </span>
                <Badge
                  variant="outline"
                  className={`inline-flex items-center gap-1 text-xs px-2.5 py-0.5 ${CATEGORY_COLORS[activeMilestone.category]}`}
                >
                  {CATEGORY_ICONS[activeMilestone.category]}
                  {CATEGORY_LABELS[activeMilestone.category]}
                </Badge>
                <Badge
                  variant="outline"
                  className={`text-[10px] font-bold uppercase tracking-wider ${IMPACT_COLORS[activeMilestone.impact]}`}
                >
                  {activeMilestone.impact} impact
                </Badge>
              </div>

              <h3 className="mt-4 text-xl font-bold text-foreground leading-snug">
                {activeMilestone.title}
              </h3>

              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {activeMilestone.description}
              </p>

              <div className="mt-5 rounded-xl border border-border/80 bg-surface-muted/80 p-4 text-xs space-y-2.5">
                <div className="font-semibold text-foreground flex items-center gap-2 text-sm">
                  <Compass className="size-4 text-primary" />
                  Planetary System & Scientific Significance
                </div>
                <p className="text-foreground/85 leading-relaxed text-xs">
                  {activeMilestone.details || 'This historic event fundamentally transformed scientific observation, orbital infrastructure, and planetary-scale monitoring.'}
                </p>
              </div>

              <div className="mt-6 flex items-center justify-end gap-3 pt-4 border-t border-border/60">
                <button
                  type="button"
                  onClick={() => setActiveMilestone(null)}
                  className="rounded-xl border border-border/80 bg-surface px-5 py-2 text-xs font-semibold text-foreground hover:bg-surface-strong transition-colors"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function TimelineCardItem({
  milestone,
  idx,
  onSelect,
}: {
  milestone: Milestone;
  idx: number;
  onSelect: () => void;
}) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 30, scale: 0.98 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.5, delay: Math.min(idx * 0.05, 0.3), ease: [0.22, 1, 0.36, 1] }}
      className="group relative"
    >
      {/* Interactive Pulsing Node on Timeline Axis */}
      <div className="absolute -left-[calc(2rem+9px)] sm:-left-[calc(2.5rem+9px)] top-4 size-5 rounded-full border-2 border-background bg-slate-900 flex items-center justify-center">
        <span className="size-2.5 rounded-full bg-primary shadow-[0_0_12px_rgba(56,189,248,0.9)] transition-transform duration-300 group-hover:scale-150" />
      </div>

      <motion.div
        whileHover={{ y: -4, scale: 1.01 }}
        transition={{ type: 'spring', stiffness: 350, damping: 25 }}
      >
        <Card
          onClick={onSelect}
          className="cursor-pointer border-border/80 bg-gradient-to-br from-surface/95 via-surface/75 to-surface-muted/50 hover:border-primary/60 overflow-hidden p-6 sm:p-7 transition-all duration-300 shadow-lg hover:shadow-[0_12px_40px_rgba(56,189,248,0.18)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-border/50">
            <div className="flex items-center gap-3">
              <span className="text-primary font-mono text-base font-extrabold tracking-tight">
                {milestone.year}
              </span>
              <Badge
                variant="outline"
                className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-0.5 font-medium ${CATEGORY_COLORS[milestone.category]}`}
              >
                {CATEGORY_ICONS[milestone.category]}
                {CATEGORY_LABELS[milestone.category]}
              </Badge>
            </div>
            <div className="flex items-center gap-2.5">
              <Badge
                variant="outline"
                className={`text-[10px] font-bold uppercase tracking-wider ${IMPACT_COLORS[milestone.impact]}`}
              >
                {milestone.impact} impact
              </Badge>
              <div className="size-6 rounded-full bg-surface-muted/60 flex items-center justify-center text-muted-foreground group-hover:text-primary group-hover:bg-primary/10 transition-colors">
                <ChevronRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
              </div>
            </div>
          </div>

          <h4 className="display-tight text-foreground text-lg font-bold group-hover:text-primary transition-colors mt-3">
            {milestone.title}
          </h4>
          <p className="text-muted-foreground mt-2 text-xs sm:text-sm leading-relaxed">
            {milestone.description}
          </p>

          {milestone.details ? (
            <div className="mt-4 rounded-xl border border-border/70 bg-surface-muted/60 p-3 text-xs leading-relaxed text-foreground/85 flex items-start gap-2.5">
              <Compass className="size-4 text-primary shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-foreground">Planetary Insight: </span>
                {milestone.details}
              </div>
            </div>
          ) : null}
        </Card>
      </motion.div>
    </motion.div>
  );
}
