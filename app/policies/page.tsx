import type { Metadata } from 'next';
import { PlatformContent } from '@/components/platform/PlatformPages';

export const metadata: Metadata = {
    title: 'Policies | SeoulGlow',
    description: 'Read the SeoulGlow store policies.',
};

export default function PoliciesPage() {
    return <PlatformContent kind="policies" />;
}