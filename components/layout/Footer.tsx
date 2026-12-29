import Link from 'next/link';
import Image from 'next/image';

export default function Footer() {
    return (
        <footer className="mt-12 bg-text text-white">
            <div className="mx-auto grid max-w-screen-2xl gap-10 px-5 py-12 sm:px-8 md:grid-cols-[1.5fr_1fr_1fr] md:py-16">
                <div>
                    <Link href="/" className="inline-flex items-center gap-3" aria-label="SeoulGlow home">
                        <Image src="/SeoulGlow_icon.svg" alt="" width={42} height={46} className="h-10 w-auto" />
                        <span className="font-display text-3xl tracking-[-0.04em]">SeoulGlow</span>
                    </Link>
                    <p className="mt-4 max-w-sm text-sm leading-7 text-white/75">
                        Your everyday glow, inspired by Seoul.
                    </p>
                </div>

                <nav aria-label="Explore" className="grid content-start gap-3 text-sm text-white/80">
                    <h2 className="mb-1 font-display text-xl text-white">Explore</h2>
                    <Link href="/products" className="transition-colors hover:text-rose-blush">Shop all</Link>
                    <Link href="/categories" className="transition-colors hover:text-rose-blush">Categories</Link>
                    <Link href="/wishlist" className="transition-colors hover:text-rose-blush">Wishlist</Link>
                </nav>

                <nav aria-label="Your account" className="grid content-start gap-3 text-sm text-white/80">
                    <h2 className="mb-1 font-display text-xl text-white">Your account</h2>
                    <Link href="/profile" className="transition-colors hover:text-rose-blush">Profile</Link>
                    <Link href="/orders" className="transition-colors hover:text-rose-blush">Order history</Link>
                    <Link href="/cart" className="transition-colors hover:text-rose-blush">Shopping bag</Link>
                </nav>
            </div>
            <div className="border-t border-white/15">
                <p className="mx-auto max-w-screen-2xl px-5 py-4 text-xs text-white/65 sm:px-8">
                    © 2026 SeoulGlow. Your everyday glow, inspired by Seoul.
                </p>
            </div>
        </footer>
    );
}
