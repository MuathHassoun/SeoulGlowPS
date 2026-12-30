// app/signup/page.tsx
import type { Metadata } from 'next';
import AuthShell from '@/components/auth/AuthShell';
import RedirectAuthenticated from '@/components/auth/RedirectAuthenticated';
import SignupForm from '@/components/auth/SignupForm';
import SignupIllustration from '@/components/auth/SignupIllustration';

export const metadata: Metadata = { title: 'Sign up | SeoulGlow' };

export default function SignupPage() {
  return (
    <>
      <RedirectAuthenticated />
      <AuthShell
        eyebrow="A little glow goes a long way"
        title="Create your account"
        subtitle="Join SeoulGlow for a more personal way to discover your skincare favorites."
        illustration={<SignupIllustration />}
        layout="signup"
      >
        <SignupForm />
      </AuthShell>
    </>
  );
}
