'use client';

import { useRouter } from 'next/navigation';
import * as React from 'react';

/**
 * Refreshes the active route periodically while a report is still generating
 * so status transitions from `queued` -> `generating` -> `ready` automatically.
 */
export function ReportsAutoRefresh({ active }: { active: boolean }) {
  const router = useRouter();

  React.useEffect(() => {
    if (!active) return;
    const timer = window.setInterval(() => {
      router.refresh();
    }, 2000);
    return () => window.clearInterval(timer);
  }, [active, router]);

  return null;
}
