// app/login/page.tsx
import type { Metadata } from 'next';
import AuthShell from '@/components/auth/AuthShell';
import RedirectAuthenticated from '@/components/auth/RedirectAuthenticated';
import LoginForm from '@/components/auth/LoginForm';
import LoginIllustration from '@/components/auth/LoginIllustration';

export const metadata: Metadata = { title: 'Login | SeoulGlow' };

export default function LoginPage() {
  return (
    <>
      <RedirectAuthenticated />
      <AuthShell
        eyebrow="SeoulGlow account"
        title="Welcome back"
        subtitle="Sign in to continue your skincare routine and see your saved favorites."
        illustration={<LoginIllustration />}
      >
        <LoginForm />
      </AuthShell>
    </>
  );
}
