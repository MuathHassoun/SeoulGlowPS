// app/admin/layout.tsx
import type { Metadata } from 'next';
import { Suspense } from 'react';
import AdminLoading from '@/components/admin/shared/AdminLoading';
import AdminNav from '@/components/admin/navigation/AdminNav';
import WorkspaceHeader from '@/components/layout/WorkspaceHeader';
import { requireAdminPage } from '@/lib/admin-auth';

export const metadata: Metadata = {
  title: 'Admin | SeoulGlow',
  robots: { index: false, follow: false },
};

export const instant = false;

async function AdminShell({ children }: { children: React.ReactNode }) {
  const admin = await requireAdminPage();

  return (
    <div className="min-h-[60vh] w-full bg-background">
      <div className="mx-auto w-full max-w-screen-2xl px-4 py-5 pb-28 sm:px-6 sm:py-8 sm:pb-28 lg:px-8 lg:pb-10">
        <WorkspaceHeader role="admin" name={admin.full_name} />

        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
          <AdminNav />
          <div className="relative min-w-0 overflow-x-clip">{children}</div>
        </div>
      </div>
    </div>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<AdminLoading />}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}
