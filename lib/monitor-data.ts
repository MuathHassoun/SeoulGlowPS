import 'server-only';
import { ADMIN_PAGE_SIZE } from '@/lib/admin-data';
import { query } from '@/lib/db';

export const MONITOR_REPORT_STATUSES = ['open', 'in_review', 'resolved', 'dismissed'] as const;

export type MonitorReport = {
  report_id: number;
  monitor_id: number;
  monitor_name: string;
  entity_type: 'product' | 'category' | 'order' | 'store';
  entity_id: number | null;
  issue_type: string;
  title: string;
  description: string;
  status: (typeof MONITOR_REPORT_STATUSES)[number];
  resolution_note: string | null;
  created_at: string;
  updated_at: string;
};

export async function getMonitorOverview(monitorId: number) {
  const [stats, recentOrders, reports] = await Promise.all([
    query<Record<string, number | string>>(
      `SELECT
         (SELECT COUNT(*) FROM products)::int AS products,
         (SELECT COUNT(*) FROM categories)::int AS categories,
         (SELECT COUNT(*) FROM orders WHERE status = 'pending')::int AS pending_orders,
         (SELECT COUNT(*) FROM product_variants WHERE is_active AND stock_quantity <= 5)::int AS low_stock,
         (SELECT COUNT(*) FROM monitor_reports WHERE status IN ('open', 'in_review'))::int AS open_reports`
    ),
    query<{ order_id: number; full_name: string; status: string; total_amount: string; created_at: string }>(
      `SELECT o.order_id::int AS order_id, u.full_name, o.status, o.total_amount, o.created_at
       FROM orders o JOIN users u ON u.user_id = o.user_id
       ORDER BY o.created_at DESC, o.order_id DESC
       LIMIT 6`
    ),
    query<{ report_id: number; title: string; status: string; created_at: string }>(
      `SELECT report_id::int AS report_id, title, status, created_at
       FROM monitor_reports WHERE monitor_id = $1
       ORDER BY created_at DESC, report_id DESC LIMIT 5`,
      [monitorId]
    ),
  ]);

  return {
    stats: {
      products: Number(stats[0]?.products ?? 0),
      categories: Number(stats[0]?.categories ?? 0),
      pendingOrders: Number(stats[0]?.pending_orders ?? 0),
      lowStock: Number(stats[0]?.low_stock ?? 0),
      openReports: Number(stats[0]?.open_reports ?? 0),
    },
    recentOrders: recentOrders.map((order) => ({
      ...order,
      total_amount: Number(order.total_amount),
      created_at: new Date(order.created_at).toISOString(),
    })),
    reports: reports.map((report) => ({
      ...report,
      created_at: new Date(report.created_at).toISOString(),
    })),
  };
}

export async function listMonitorProducts(q: string, offset: number) {
  const rows = await query<{
    product_id: number;
    name: string;
    category_name: string | null;
    is_active: boolean;
    variant_count: number;
    stock: number;
    total: number;
  }>(
    `SELECT p.product_id::int AS product_id, p.name, c.name AS category_name, p.is_active,
            COUNT(v.variant_id)::int AS variant_count,
            COALESCE(SUM(v.stock_quantity) FILTER (WHERE v.is_active), 0)::int AS stock,
            COUNT(*) OVER()::int AS total
     FROM products p
     LEFT JOIN categories c ON c.category_id = p.category_id
     LEFT JOIN product_variants v ON v.product_id = p.product_id
     WHERE ($1::text = '' OR p.name ILIKE '%' || $1::text || '%' OR c.name ILIKE '%' || $1::text || '%')
     GROUP BY p.product_id, p.name, c.name, p.is_active, p.created_at
     ORDER BY p.created_at DESC, p.product_id DESC
     LIMIT ${ADMIN_PAGE_SIZE} OFFSET $2`,
    [q, offset]
  );
  return { total: rows[0]?.total ?? 0, rows };
}

export async function listMonitorCategories(q: string, offset: number) {
  const rows = await query<{
    category_id: number;
    name: string;
    slug: string;
    parent_name: string | null;
    product_count: number;
    is_active: boolean;
    total: number;
  }>(
    `SELECT c.category_id::int AS category_id, c.name, c.slug, parent.name AS parent_name, c.is_active,
            COUNT(p.product_id)::int AS product_count, COUNT(*) OVER()::int AS total
     FROM categories c
     LEFT JOIN categories parent ON parent.category_id = c.parent_id
     LEFT JOIN products p ON p.category_id = c.category_id
     WHERE ($1::text = '' OR c.name ILIKE '%' || $1::text || '%' OR c.slug ILIKE '%' || $1::text || '%')
     GROUP BY c.category_id, c.name, c.slug, c.is_active, c.created_at, parent.name
     ORDER BY c.created_at DESC, c.category_id DESC
     LIMIT ${ADMIN_PAGE_SIZE} OFFSET $2`,
    [q, offset]
  );
  return { total: rows[0]?.total ?? 0, rows };
}

export async function listMonitorOrders(status: string, q: string, offset: number) {
  const activeStatus = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'].includes(status)
    ? status
    : '';
  const rows = await query<{
    order_id: number;
    full_name: string;
    status: string;
    payment_status: string;
    total_amount: string;
    created_at: string;
    total: number;
  }>(
    `SELECT o.order_id::int AS order_id, u.full_name, o.status, o.payment_status, o.total_amount,
            o.created_at, COUNT(*) OVER()::int AS total
     FROM orders o JOIN users u ON u.user_id = o.user_id
     WHERE ($1::text = '' OR o.status = $1::text)
       AND ($2::text = '' OR u.full_name ILIKE '%' || $2::text || '%' OR o.order_id::text = $2::text)
     ORDER BY o.created_at DESC, o.order_id DESC
     LIMIT ${ADMIN_PAGE_SIZE} OFFSET $3`,
    [activeStatus, q, offset]
  );
  return {
    total: rows[0]?.total ?? 0,
    rows: rows.map((order) => ({
      ...order,
      total_amount: Number(order.total_amount),
      created_at: new Date(order.created_at).toISOString(),
    })),
  };
}

export async function listMonitorReports(monitorId: number, offset: number) {
  const rows = await query<MonitorReport & { total: number }>(
    `SELECT r.report_id::int AS report_id, r.monitor_id::int AS monitor_id,
            u.full_name AS monitor_name, r.entity_type, r.entity_id::int AS entity_id,
            r.issue_type, r.title, r.description, r.status, r.resolution_note, r.created_at, r.updated_at,
            COUNT(*) OVER()::int AS total
     FROM monitor_reports r JOIN users u ON u.user_id = r.monitor_id
     WHERE r.monitor_id = $1
     ORDER BY r.created_at DESC, r.report_id DESC
     LIMIT ${ADMIN_PAGE_SIZE} OFFSET $2`,
    [monitorId, offset]
  );
  return {
    total: rows[0]?.total ?? 0,
    rows: rows.map((report) => ({
      ...report,
      created_at: new Date(report.created_at).toISOString(),
      updated_at: new Date(report.updated_at).toISOString(),
    })) as MonitorReport[],
  };
}

export async function listAdminMonitorReports(status: string, offset: number) {
  const activeStatus = (MONITOR_REPORT_STATUSES as readonly string[]).includes(status) ? status : '';
  const rows = await query<MonitorReport & { total: number }>(
    `SELECT r.report_id::int AS report_id, r.monitor_id::int AS monitor_id,
            u.full_name AS monitor_name, r.entity_type, r.entity_id::int AS entity_id,
            r.issue_type, r.title, r.description, r.status, r.resolution_note, r.created_at, r.updated_at,
            COUNT(*) OVER()::int AS total
     FROM monitor_reports r JOIN users u ON u.user_id = r.monitor_id
     WHERE ($1::text = '' OR r.status = $1::text)
     ORDER BY CASE WHEN r.status IN ('open', 'in_review') THEN 0 ELSE 1 END,
              r.created_at DESC, r.report_id DESC
     LIMIT ${ADMIN_PAGE_SIZE} OFFSET $2`,
    [activeStatus, offset]
  );
  return {
    total: rows[0]?.total ?? 0,
    rows: rows.map((report) => ({
      ...report,
      created_at: new Date(report.created_at).toISOString(),
      updated_at: new Date(report.updated_at).toISOString(),
    })) as MonitorReport[],
  };
}
