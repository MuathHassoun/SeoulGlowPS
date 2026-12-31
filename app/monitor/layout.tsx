import type { Metadata } from 'next';
import { Suspense } from 'react';
import MonitorNav from '@/components/monitor/MonitorNav';
import AdminLoading from '@/components/admin/shared/AdminLoading';
import { requireMonitorPage } from '@/lib/admin-auth';
import WorkspaceHeader from '@/components/layout/WorkspaceHeader';

export const metadata: Metadata = {
  title: 'Monitor | SeoulGlow',
  robots: { index: false, follow: false },
};

async function MonitorShell({ children }: { children: React.ReactNode }) {
  const monitor = await requireMonitorPage();
  return (
    <div className="min-h-[60vh] w-full bg-background">
      <div className="mx-auto w-full max-w-screen-2xl px-4 py-5 pb-28 sm:px-6 sm:py-8 sm:pb-28 lg:px-8 lg:pb-10">
        <WorkspaceHeader role="monitor" name={monitor.full_name} />
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
          <MonitorNav />
          <div className="relative min-w-0 overflow-x-clip">{children}</div>
        </div>
      </div>
    </div>
  );
}

export default function MonitorLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<AdminLoading />}>
      <MonitorShell>{children}</MonitorShell>
    </Suspense>
  );
}
