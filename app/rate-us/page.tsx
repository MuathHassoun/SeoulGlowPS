import type { Metadata } from 'next';
import { PlatformRatingPage } from '@/components/platform/PlatformPages';

export const metadata: Metadata = {
    title: 'Rate Us | SeoulGlow',
    description: 'Rate SeoulGlow and read what other customers say.',
};

export default function RateUsPage() {
    return <PlatformRatingPage />;
}