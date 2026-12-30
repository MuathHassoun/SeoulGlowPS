// app/admin/users/[id]/page.tsx
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import AdminLoading from '@/components/admin/shared/AdminLoading';
import DeleteButton from '@/components/admin/shared/DeleteButton';
import UserForm from '@/components/admin/users/UserForm';
import { requireAdminPage } from '@/lib/admin-auth';
import { getUserAdmin } from '@/lib/admin-data';

type PageProps = { params: Promise<{ id: string }> };

async function Content({ params }: PageProps) {
  const admin = await requireAdminPage();
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();

  const user = await getUserAdmin(id);
  if (!user) notFound();
  const isSelf = user.user_id === admin.user_id;

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[var(--divider)] bg-surface p-5 shadow-sm sm:p-6">
        <h2 className="mb-5 text-lg font-bold text-text">Edit user</h2>
        <UserForm
          mode="edit"
          userId={user.user_id}
          isSelf={isSelf}
          initial={{
            full_name: user.full_name,
            email: user.email,
            phone: user.phone ?? '',
            role: user.role,
            is_active: user.is_active,
            password: '',
          }}
        />
      </section>

      <section className="rounded-2xl border border-error/20 bg-surface p-5 shadow-sm sm:p-6">
        <h2 className="text-lg font-bold text-text">Delete user</h2>
        <p className="mb-4 mt-1 text-sm text-[var(--muted)]">
          Deletes the account with its addresses, cart, wishlist and reviews. Users who have placed orders can’t be
          deleted; deactivate them instead.
        </p>
        <DeleteButton
          url={`/api/admin/users/${user.user_id}`}
          label="Delete user"
          confirmText={`Delete the account of ${user.full_name} (${user.email})? This cannot be undone.`}
          redirectTo="/admin/users"
          disabled={isSelf}
          disabledReason="You cannot delete your own account."
        />
      </section>
    </div>
  );
}

export default function EditUserPage(props: PageProps) {
  return (
    <Suspense fallback={<AdminLoading />}>
      <Content {...props} />
    </Suspense>
  );
}