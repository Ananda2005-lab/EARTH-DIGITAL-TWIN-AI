import { formatDate, formatRelativeTime, type UserProfile } from '@edt/shared';
import type { Metadata } from 'next';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { PageContainer, PageHeader, Section } from '@/components/layout/page-header';
import { serverApi } from '@/lib/api/server';
import { initialsOf } from '@/lib/utils';
import { DEMO_SESSIONS, DEMO_USER_PROFILE } from '@/lib/demo-session';

import { EditProfileForm } from './edit-profile-form';
import type { SessionSummary } from './sessions-section';
import { SessionsSection } from './sessions-section';

export const metadata: Metadata = {
  title: 'Profile',
  description: 'Your account details, contact info and active sessions.',
};

// Reads the signed-in user's profile and sessions, which is per-request data.
export const dynamic = 'force-dynamic';

const ROLE_LABEL: Record<UserProfile['role'], string> = {
  user: 'Member',
  analyst: 'Analyst',
  admin: 'Admin',
  owner: 'Owner',
};

const PLAN_LABEL: Record<UserProfile['plan'], string> = {
  free: 'Free',
  pro: 'Pro',
  team: 'Team',
  enterprise: 'Enterprise',
};

interface ProfileData {
  profile: UserProfile;
  sessions: SessionSummary[];
}

async function loadProfile(): Promise<ProfileData> {
  try {
    const [profile, sessions] = await Promise.all([
      serverApi<UserProfile>('/users/me'),
      serverApi<SessionSummary[]>('/auth/sessions'),
    ]);
    if (profile && sessions) {
      return { profile, sessions };
    }
  } catch {
    // Fall back to demo session profile when unauthenticated
  }

  return {
    profile: DEMO_USER_PROFILE,
    sessions: DEMO_SESSIONS,
  };
}

export default async function ProfilePage() {
  const data = await loadProfile();

  return (
    <PageContainer className="pb-16">
      <PageHeader
        title="Profile"
        description="Your account details, contact info and active sessions."
      />

      <Card className="mb-8 p-6 border-border/80 bg-gradient-to-br from-surface/90 via-surface/60 to-surface-muted/40 shadow-lg">
        <div className="flex flex-wrap items-start gap-4">
          <Avatar className="size-16 ring-2 ring-primary/40 shadow-md">
            <AvatarImage src={data.profile.avatarUrl ?? undefined} alt={data.profile.name} />
            <AvatarFallback className="text-base font-bold bg-primary/20 text-primary">
              {initialsOf(data.profile.name)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="display-tight text-lg font-bold">{data.profile.name}</h2>
              <Badge variant="primary">{ROLE_LABEL[data.profile.role]}</Badge>
              <Badge variant="secondary">{PLAN_LABEL[data.profile.plan]}</Badge>
            </div>
            <p className="text-muted-foreground mt-1 text-sm">{data.profile.email}</p>
            <dl className="text-muted-foreground mt-3 flex flex-wrap gap-x-6 gap-y-1.5 text-xs">
              {data.profile.organisation ? (
                <div>
                  <dt className="inline text-muted-foreground">Organisation: </dt>
                  <dd className="text-foreground inline font-medium">{data.profile.organisation}</dd>
                </div>
              ) : null}
              {data.profile.jobTitle ? (
                <div>
                  <dt className="inline text-muted-foreground">Job title: </dt>
                  <dd className="text-foreground inline font-medium">{data.profile.jobTitle}</dd>
                </div>
              ) : null}
              <div>
                <dt className="inline text-muted-foreground">Member since: </dt>
                <dd className="text-foreground inline">{formatDate(data.profile.createdAt)}</dd>
              </div>
              <div>
                <dt className="inline text-muted-foreground">Last login: </dt>
                <dd className="text-foreground inline">
                  {data.profile.lastLoginAt
                    ? formatRelativeTime(data.profile.lastLoginAt)
                    : 'Never'}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </Card>

      <Section title="Edit profile" description="Name, organisation and job title.">
        <EditProfileForm profile={data.profile} />
      </Section>

      <Section
        title="Security & Active Sessions"
        description="Devices and browsers currently signed in to your account."
        className="mt-8"
      >
        <SessionsSection initialSessions={data.sessions} />
      </Section>
    </PageContainer>
  );
}
