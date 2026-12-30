import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { Plus } from 'lucide-react';
import AdminPager from '@/components/admin/shared/AdminPager';
import MonitorLoading from '@/components/monitor/MonitorLoading';
import { requireMonitorPage } from '@/lib/admin-auth';
import { ADMIN_PAGE_SIZE, parseListParams } from '@/lib/admin-data';
import { listMonitorReports } from '@/lib/monitor-data';
import { formatDate } from '@/lib/format';

export const metadata: Metadata = { title: 'My reports | SeoulGlow' };
type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

async function MonitorReportsContent({ searchParams }: Props) {
  const monitor = await requireMonitorPage();
  const { page, offset } = parseListParams(await searchParams);
  const { rows, total } = await listMonitorReports(monitor.user_id, offset);
  return (
    <section className="rounded-2xl border border-divider bg-surface p-5 shadow-sm sm:p-6" aria-labelledby="my-monitor-reports">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="my-monitor-reports" className="text-xl font-bold">My reports</h2>
          <p className="mt-1 text-sm text-muted">Follow each issue after sending it to the admin.</p>
        </div>
        <Link href="/monitor/reports/new" className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-hover"><Plus size={16} aria-hidden="true" /> New report</Link>
      </div>
      <div className="mt-5 space-y-3">
        {rows.length === 0 ? (
          <p className="rounded-xl border border-dashed border-divider px-5 py-12 text-center text-sm text-muted">You haven&apos;t submitted a report yet.</p>
        ) : rows.map((report) => (
          <article key={report.report_id} className="rounded-xl border border-divider bg-background/60 p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wider text-primary">{report.entity_type}{report.entity_id ? ` · #${report.entity_id}` : ''} · {report.issue_type.replaceAll('_', ' ')}</p>
                <h3 className="mt-1 text-base font-bold">{report.title}</h3>
                <p className="mt-1 text-xs text-muted">Sent {formatDate(report.created_at)}</p>
              </div>
              <span className="rounded-full bg-rose-blush/60 px-3 py-1 text-xs font-semibold capitalize">{report.status.replace('_', ' ')}</span>
            </div>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-muted">{report.description}</p>
            {report.resolution_note && <p className="mt-3 rounded-lg border border-divider bg-surface px-3 py-2 text-sm"><span className="font-semibold text-text">Admin update: </span><span className="text-muted">{report.resolution_note}</span></p>}
          </article>
        ))}
      </div>
      <AdminPager basePath="/monitor/reports" params={{}} page={page} total={total} pageSize={ADMIN_PAGE_SIZE} />
    </section>
  );
}

export default function MonitorReportsPage(props: Props) {
  return (
    <Suspense fallback={<MonitorLoading />}>
      <MonitorReportsContent {...props} />
    </Suspense>
  );
}
