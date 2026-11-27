import { formatRelativeTime, type PaginatedResult, type Workspace } from '@edt/shared';
import { Globe2, Layers, Lock, Users, Sparkles, ArrowUpRight, Compass, ShieldCheck } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';

import { PageContainer, PageHeader } from '@/components/layout/page-header';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { initialsOf } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { serverApi } from '@/lib/api/server';
import { DEMO_WORKSPACES, paginated } from '@/lib/demo-session';

import { NewWorkspaceDialog } from './new-workspace-dialog';

export const metadata: Metadata = {
  title: 'Workspaces',
  description:
    'Collaborative scenes with annotations and shared layers — saved globe views with collaborators.',
};

export const dynamic = 'force-dynamic';

const VISIBILITY_LABEL = { private: 'Private', team: 'Team', public: 'Public' } as const;
const VISIBILITY_ICON = { private: Lock, team: Users, public: Globe2 } as const;

async function loadWorkspaces(): Promise<PaginatedResult<Workspace>> {
  try {
    const res = await serverApi<PaginatedResult<Workspace>>('/workspaces', { query: { pageSize: 60 } });
    if (res && res.items) {
      return res;
    }
  } catch {
    // Fall back to demo session workspaces when unauthenticated
  }

  return paginated(DEMO_WORKSPACES, 1, 60);
}

export default async function WorkspacePage() {
  const workspaces = await loadWorkspaces();

  return (
    <PageContainer>
      <PageHeader
        eyebrow={<Badge variant="primary">{workspaces.total} workspaces</Badge>}
        title="Workspaces"
        description="Saved globe scenes with camera coordinates, active telemetry layers, annotations and team collaborators."
        actions={<NewWorkspaceDialog />}
      />

      {workspaces.items.length === 0 ? (
        <Card className="border-border/80 bg-gradient-to-br from-surface/90 via-surface/60 to-surface-muted/40 p-10 text-center shadow-lg">
          <p className="display-tight text-base font-semibold">No workspaces yet</p>
          <p className="text-muted-foreground mx-auto mt-2 max-w-sm text-sm">
            Save the globe&apos;s current view, layers and annotations as a workspace to return to
            it later or share it with your team.
          </p>
        </Card>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 pb-8">
          {workspaces.items.map((workspace) => (
            <WorkspaceTile key={workspace.id} workspace={workspace} />
          ))}
        </div>
      )}
    </PageContainer>
  );
}

function WorkspaceTile({ workspace }: { workspace: Workspace }) {
  const VisibilityIcon = VISIBILITY_ICON[workspace.visibility];
  return (
    <Card className="group relative flex flex-col justify-between overflow-hidden border-border/80 bg-gradient-to-br from-surface/90 via-surface/60 to-surface-muted/40 p-5 shadow-lg transition-all duration-300 hover:-translate-y-1 hover:border-primary/50 hover:shadow-[0_8px_30px_rgba(56,189,248,0.12)] min-h-[250px]">
      <div>
        <div className="flex items-start justify-between gap-2">
          <p className="truncate text-sm font-semibold text-foreground group-hover:text-primary transition-colors flex-1 min-w-0">
            {workspace.name}
          </p>
          <Badge variant="neutral" className="shrink-0 text-xs">
            <VisibilityIcon className="size-3 mr-1" aria-hidden />
            {VISIBILITY_LABEL[workspace.visibility]}
          </Badge>
        </div>
        <p className="text-muted-foreground mt-2 line-clamp-2 text-xs leading-relaxed">
          {workspace.description ?? 'No description provided'}
        </p>

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-border/60 pt-3">
          {workspace.members && workspace.members.length > 0 ? (
            <div className="flex -space-x-1.5 shrink-0">
              {workspace.members.slice(0, 3).map((member) => (
                <Avatar key={member.userId} className="ring-surface size-7 ring-2 shrink-0">
                  <AvatarFallback className="text-[10px] bg-primary/20 text-primary font-semibold">
                    {initialsOf(member.name)}
                  </AvatarFallback>
                </Avatar>
              ))}
            </div>
          ) : (
            <div className="text-muted-foreground text-xs font-medium">1 collaborator</div>
          )}
          <Badge variant="outline" className="text-xs bg-surface/60 shrink-0">
            <Layers className="size-3 mr-1 text-primary" aria-hidden />
            {workspace.layers.length} layers
          </Badge>
        </div>
      </div>

      <div className="mt-5 pt-3 border-t border-border/60">
        <Link
          href={`/globe?workspace=${workspace.id}`}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-primary/30 bg-primary/10 py-2.5 text-xs font-semibold text-primary hover:bg-primary/20 hover:border-primary/50 transition-all duration-200"
        >
          <Globe2 className="size-3.5 shrink-0" />
          <span>Launch Globe Scene</span>
          <ArrowUpRight className="size-3 shrink-0" />
        </Link>
      </div>
    </Card>
  );
}
