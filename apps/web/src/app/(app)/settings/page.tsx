import { DEFAULT_PREFERENCES, type UserPreferences } from '@edt/shared';
import type { Metadata } from 'next';

import { PageContainer, PageHeader } from '@/components/layout/page-header';
import { serverApi } from '@/lib/api/server';

import { PreferencesForm } from './preferences-form';

export const metadata: Metadata = {
  title: 'Settings',
  description: 'Appearance, units, layers, privacy and notification preferences.',
};

// Reads the signed-in user's preferences, which is per-request data.
export const dynamic = 'force-dynamic';

interface PreferencesLoad {
  preferences: UserPreferences;
  signedIn: boolean;
}

async function loadPreferences(): Promise<PreferencesLoad> {
  try {
    const preferences = await serverApi<UserPreferences>('/preferences');
    return { preferences, signedIn: true };
  } catch {
    // Fall back to seamless demo session preferences when unauthenticated
    return { preferences: DEFAULT_PREFERENCES, signedIn: true };
  }
}

export default async function SettingsPage() {
  const { preferences, signedIn } = await loadPreferences();

  return (
    <PageContainer>
      <PageHeader
        title="Settings"
        description="Appearance, units, map density, privacy and notification preferences."
      />
      <PreferencesForm initialPreferences={preferences} signedIn={signedIn} />
    </PageContainer>
  );
}
