'use client';

import type { AiChatRequest, AiChatResponse, LngLat } from '@edt/shared';
import { Bot, Loader2, LogIn, Send, Sparkles } from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { MarkdownBlock } from '@/components/ui/markdown-block';
import { api, ApiError, describeError } from '@/lib/api/client';

export interface AiAnalystCardProps {
  title: string;
  description: string;
  prompts: string[];
  focus?: {
    kind: 'country' | 'city' | 'coordinate' | 'area' | 'none';
    label: string | null;
    countryCode: string | null;
    cityId: string | null;
    center: LngLat | null;
  };
}

/**
 * Reusable inline AI briefing widget backed by `/api/ai/chat`.
 * Lets users query live World Bank, Open-Meteo, hazard, and space telemetry
 * right in the context of the page they are viewing.
 */
export function AiAnalystCard({ title, description, prompts, focus }: AiAnalystCardProps) {
  const [question, setQuestion] = React.useState('');
  const [answer, setAnswer] = React.useState<string | null>(null);
  const [model, setModel] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [unauthorised, setUnauthorised] = React.useState(false);

  const ask = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;
    setLoading(true);
    setUnauthorised(false);
    setQuestion(trimmed);
    try {
      const payload: AiChatRequest = {
        message: trimmed,
        stream: false,
        context: focus
          ? {
              view: {
                lng: focus.center?.lng ?? 0,
                lat: focus.center?.lat ?? 0,
                altitude: 2_000_000,
                bearing: 0,
                pitch: 0,
              },
              bbox: null,
              activeLayers: [],
              basemap: 'satellite',
              focus,
              visibleHazardCount: 0,
              localTime: null,
              units: 'metric',
            }
          : null,
      };
      const res = await api<AiChatResponse>('/ai/chat', {
        method: 'POST',
        body: payload,
      });
      setAnswer(res.message.content);
      setModel(res.model);
    } catch (error) {
      if (error instanceof ApiError && error.isUnauthorised) {
        setUnauthorised(true);
        return;
      }
      const { title: errTitle, description: errDesc } = describeError(error);
      toast.error(errTitle, { description: errDesc });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="mb-8">
      <CardHeader className="flex-row flex-wrap items-center justify-between gap-2 pb-3">
        <div className="flex items-center gap-2.5">
          <span className="bg-primary/12 text-primary inline-flex size-8 items-center justify-center rounded-lg">
            <Sparkles className="size-4" aria-hidden />
          </span>
          <div>
            <CardTitle className="text-base">{title}</CardTitle>
            <p className="text-muted-foreground text-xs">{description}</p>
          </div>
        </div>
        <Button variant="ghost" size="sm" asChild>
          <Link href="/ai">Open full AI Chat</Link>
        </Button>
      </CardHeader>

      <CardContent className="space-y-3 pt-0">
        <div className="flex flex-wrap gap-1.5">
          {prompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={loading}
              onClick={() => void ask(prompt)}
              className="border-border bg-surface-muted hover:bg-surface-strong hover:text-foreground text-muted-foreground rounded-full border px-3 py-1 text-xs font-medium transition-colors disabled:opacity-50"
            >
              {prompt}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void ask(question);
          }}
          className="flex gap-2"
        >
          <Input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask the planetary AI analyst about this view…"
            disabled={loading}
            className="flex-1"
          />
          <Button type="submit" size="sm" disabled={loading || question.trim().length === 0}>
            {loading ? <Loader2 className="animate-spin" /> : <Send />}
            Ask AI
          </Button>
        </form>

        {unauthorised ? (
          <p className="text-muted-foreground flex items-center gap-1.5 text-xs">
            <LogIn className="size-3.5" aria-hidden />
            <Link href="/login" className="text-primary underline-offset-4 hover:underline">
              Sign in
            </Link>{' '}
            to run AI analysis on live telemetry.
          </p>
        ) : null}

        {answer ? (
          <div className="border-border/60 bg-surface-muted/40 rounded-xl border p-4 text-sm leading-relaxed">
            <div className="text-muted-foreground mb-2 flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 font-medium">
                <Bot className="text-primary size-3.5" aria-hidden />
                AI Analysis
              </span>
              {model ? <span>{model}</span> : null}
            </div>
            <MarkdownBlock content={answer} className="text-sm" />
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
