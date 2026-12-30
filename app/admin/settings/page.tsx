import PlatformSettingsForm from '@/components/admin/content/PlatformSettingsForm';

export default function AdminPlatformSettingsPage() {
  return (
    <section aria-labelledby="platform-settings-heading">
      <header className="mb-5">
        <h2 id="platform-settings-heading" className="text-xl font-bold">Platform settings</h2>
        <p className="mt-1 text-sm text-muted">Manage header navigation and branding, catalog controls, and support routing. Footer and page content have dedicated sections.</p>
      </header>
      <PlatformSettingsForm />
    </section>
  );
}
