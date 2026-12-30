import Link from 'next/link';
import AdminPager from '@/components/admin/shared/AdminPager';
import MonitorReportControls from '@/components/admin/reports/MonitorReportControls';
import { requireAdminPage } from '@/lib/admin-auth';
import { ADMIN_PAGE_SIZE, parseListParams } from '@/lib/admin-data';
import { formatDate } from '@/lib/format';
import { listAdminMonitorReports, MONITOR_REPORT_STATUSES } from '@/lib/monitor-data';

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export const instant = false;

export default async function AdminMonitorReportsPage({ searchParams }: Props) {
  await requireAdminPage();
  const { status, page, offset } = parseListParams(await searchParams);
  const activeStatus = (MONITOR_REPORT_STATUSES as readonly string[]).includes(status) ? status : '';
  const { rows, total } = await listAdminMonitorReports(activeStatus, offset);
  const statuses = ['', ...MONITOR_REPORT_STATUSES];
  return (
    <section className="rounded-2xl border border-divider bg-surface p-5 shadow-sm sm:p-6" aria-labelledby="admin-monitor-reports">
      <header>
        <h2 id="admin-monitor-reports" className="text-xl font-bold">Monitor reports</h2>
        <p className="mt-1 text-sm text-muted">Review reported store issues and leave an update for the monitor.</p>
      </header>
      <div className="mt-4 flex flex-wrap gap-2">
        {statuses.map((value) => (
          <Link key={value || 'all'} href={`/admin/reports${value ? `?status=${value}` : ''}`} aria-current={activeStatus === value ? 'page' : undefined} className={`rounded-full px-3 py-1.5 text-sm font-medium capitalize transition-colors ${activeStatus === value ? 'bg-text text-white' : 'bg-background text-muted hover:bg-beige'}`}>
            {value ? value.replace('_', ' ') : 'All reports'}
          </Link>
        ))}
      </div>
      <div className="mt-5 space-y-4">
        {rows.length === 0 ? (
          <p className="rounded-xl border border-dashed border-divider px-5 py-12 text-center text-sm text-muted">No monitor reports found.</p>
        ) : rows.map((report) => (
          <article key={report.report_id} className="rounded-xl border border-divider bg-background/60 p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wider text-primary">{report.entity_type}{report.entity_id ? ` · #${report.entity_id}` : ''} · {report.issue_type.replaceAll('_', ' ')}</p>
                <h3 className="mt-1 text-base font-bold">{report.title}</h3>
                <p className="mt-1 text-xs text-muted">From {report.monitor_name} · {formatDate(report.created_at)}</p>
              </div>
              <span className="rounded-full bg-rose-blush/60 px-3 py-1 text-xs font-semibold capitalize">{report.status.replace('_', ' ')}</span>
            </div>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-muted">{report.description}</p>
            <div className="mt-4 border-t border-divider pt-4">
              <MonitorReportControls reportId={report.report_id} status={report.status} resolutionNote={report.resolution_note} />
            </div>
          </article>
        ))}
      </div>
      <AdminPager basePath="/admin/reports" params={{ status: activeStatus }} page={page} total={total} pageSize={ADMIN_PAGE_SIZE} />
    </section>
  );
}
