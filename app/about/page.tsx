import type { Metadata } from 'next';
import { PlatformContent } from '@/components/platform/PlatformPages';

export const metadata: Metadata = {
    title: 'About | SeoulGlow',
    description: 'Learn more about SeoulGlow.',
};

export default function AboutPage() {
    return <PlatformContent kind="about" />;
}