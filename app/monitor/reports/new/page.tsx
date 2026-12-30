import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import MonitorReportForm from '@/components/monitor/MonitorReportForm';
import MonitorLoading from '@/components/monitor/MonitorLoading';
import { requireMonitorPage } from '@/lib/admin-auth';

export const metadata: Metadata = { title: 'Report an issue | SeoulGlow' };
type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

async function NewMonitorReportContent({ searchParams }: Props) {
  await requireMonitorPage();
  const params = await searchParams;
  const typeValue = Array.isArray(params.entity_type) ? params.entity_type[0] : params.entity_type;
  const idValue = Array.isArray(params.entity_id) ? params.entity_id[0] : params.entity_id;
  const initialEntityType = ['product', 'category', 'order', 'store'].includes(typeValue ?? '')
    ? (typeValue as 'product' | 'category' | 'order' | 'store')
    : 'product';
  const initialEntityId = idValue && /^\d+$/.test(idValue) ? idValue : '';
  return (
    <div className="space-y-5">
      <header>
        <Link href="/monitor" className="text-sm font-semibold text-primary hover:underline">Monitor workspace</Link>
        <h2 className="mt-2 text-2xl font-bold">Report an issue</h2>
        <p className="mt-1 text-sm text-muted">Send the admin a clear note about something that needs attention.</p>
      </header>
      <MonitorReportForm initialEntityType={initialEntityType} initialEntityId={initialEntityId} />
    </div>
  );
}

export default function NewMonitorReportPage(props: Props) {
  return (
    <Suspense fallback={<MonitorLoading />}>
      <NewMonitorReportContent {...props} />
    </Suspense>
  );
}
