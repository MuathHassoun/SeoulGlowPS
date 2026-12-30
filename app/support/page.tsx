import type { Metadata } from 'next';
import { SupportPage } from '@/components/platform/PlatformPages';

export const metadata: Metadata = {
    title: 'Support | SeoulGlow',
    description: 'Contact the SeoulGlow store team and follow your support requests.',
};

export default function SupportRoute() {
    return <SupportPage />;
}