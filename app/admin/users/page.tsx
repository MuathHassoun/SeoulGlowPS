// app/admin/users/page.tsx
import Link from 'next/link';
import { Suspense } from 'react';
import { Plus } from 'lucide-react';
import AdminPager from '@/components/admin/shared/AdminPager';
import UserControls from '@/components/admin/users/UserControls';
import AdminLoading from '@/components/admin/shared/AdminLoading';
import { primaryButtonClass } from '@/components/admin/shared/fields';
import { requireAdminPage } from '@/lib/admin-auth';
import { ADMIN_PAGE_SIZE, listUsers, parseListParams } from '@/lib/admin-data';
import { formatDate } from '@/lib/format';

type PageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };

async function UsersContent({ searchParams }: PageProps) {
  const admin = await requireAdminPage();
  const { q, page, offset } = parseListParams(await searchParams);
  const { rows, total } = await listUsers(q, offset);

  return (
    <section aria-labelledby="users-heading" className="rounded-2xl border border-[var(--divider)] bg-surface p-5 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 id="users-heading" className="text-lg font-bold text-text">
            Users
          </h2>
          <p className="mt-1 text-sm text-[var(--muted)]">Change roles or deactivate accounts.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <form action="/admin/users" role="search" className="flex gap-2">
            <input
              type="search"
              name="q"
              defaultValue={q}
              placeholder="Search name or email"
              aria-label="Search users"
              className="w-48 rounded-lg border border-[var(--divider)] bg-[var(--background)] px-3 py-2 text-sm focus:border-primary focus:bg-surface focus:outline-none"
            />
            <button type="submit" className="cursor-pointer rounded-lg border border-[var(--divider)] px-4 py-2 text-sm font-semibold hover:bg-[var(--beige)]">
              Search
            </button>
          </form>
          <Link href="/admin/users/new" className={`${primaryButtonClass} flex items-center gap-2`}>
            <Plus size={16} aria-hidden="true" /> New user
          </Link>
        </div>
      </div>

      <div className="mt-4 space-y-3 md:hidden">
        {rows.length === 0 ? (
          <p className="rounded-xl border border-dashed border-divider px-3 py-8 text-center text-sm text-muted">No users found.</p>
        ) : rows.map((u) => (
          <article key={u.user_id} className="min-w-0 rounded-xl border border-divider bg-background/60 p-3">
            <div className="flex min-w-0 items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate font-semibold">{u.full_name}</p>
                <p className="break-all text-xs text-muted">{u.email}</p>
              </div>
              <Link href={`/admin/users/${u.user_id}`} className="shrink-0 rounded-lg border border-divider px-3 py-1.5 text-sm font-semibold hover:bg-beige">Edit</Link>
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-3 border-t border-divider pt-3 text-xs">
              <div><dt className="text-muted">Joined</dt><dd className="mt-1 font-medium">{formatDate(u.created_at)}</dd></div>
              <div><dt className="text-muted">Status</dt><dd className="mt-1"><span className={`inline-block rounded-full px-2 py-0.5 font-semibold ${u.is_active ? 'bg-success/10 text-success' : 'bg-error/10 text-error'}`}>{u.is_active ? 'Active' : 'Deactivated'}</span></dd></div>
            </dl>
            <div className="mt-3 border-t border-divider pt-3">
              <UserControls userId={u.user_id} role={u.role} isActive={u.is_active} isSelf={u.user_id === admin.user_id} />
            </div>
          </article>
        ))}
      </div>

      <div className="relative mt-4 hidden overflow-x-auto md:block">
        <table className="w-full text-left text-sm">
          <thead className="text-xs uppercase tracking-wider text-[var(--muted)]">
            <tr>
              <th className="px-3 py-2 font-semibold">User</th>
              <th className="px-3 py-2 font-semibold">Joined</th>
              <th className="px-3 py-2 font-semibold">Status</th>
              <th className="px-3 py-2 font-semibold">Manage</th>
              <th className="px-3 py-2"><span className="sr-only">Edit</span></th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-3 py-8 text-center text-[var(--muted)]">
                  No users found.
                </td>
              </tr>
            ) : (
              rows.map((u) => (
                <tr key={u.user_id} className="border-t border-[var(--divider)] align-top">
                  <td className="px-3 py-3">
                    <p className="font-medium">{u.full_name}</p>
                    <p className="text-xs text-[var(--muted)]">{u.email}</p>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 text-[var(--muted)]">{formatDate(u.created_at)}</td>
                  <td className="px-3 py-3">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        u.is_active ? 'bg-success/10 text-success' : 'bg-error/10 text-error'
                      }`}
                    >
                      {u.is_active ? 'Active' : 'Deactivated'}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <UserControls
                      userId={u.user_id}
                      role={u.role}
                      isActive={u.is_active}
                      isSelf={u.user_id === admin.user_id}
                    />
                  </td>
                  <td className="px-3 py-3 text-right">
                    <Link
                      href={`/admin/users/${u.user_id}`}
                      className="rounded-lg border border-[var(--divider)] px-3 py-1.5 text-sm font-semibold hover:bg-[var(--beige)]"
                    >
                      Edit
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <AdminPager basePath="/admin/users" params={{ q }} page={page} total={total} pageSize={ADMIN_PAGE_SIZE} />
    </section>
  );
}

export default function AdminUsersPage(props: PageProps) {
  return (
    <Suspense fallback={<AdminLoading />}>
      <UsersContent {...props} />
    </Suspense>
  );
}
