'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { MAIN_PAGES } from '@/lib/internal-links';

const HIDDEN_ON = ['/admin', '/invoice', '/go/', '/lab'];

/**
 * In-content links from every page to the five pages that hold most of the
 * site's backlinks, so their authority flows through the whole site and back.
 * Rendered inside <main> (not the footer) so it counts as page content.
 */
export default function MainServiceLinks() {
  const pathname = (usePathname() ?? '/').replace(/\/+$/, '') || '/';
  if (HIDDEN_ON.some((p) => pathname.startsWith(p))) return null;
  const links = MAIN_PAGES.filter((l) => l.href !== pathname);

  return (
    <section aria-label="Most booked services" className="bg-brand-white py-12 border-t border-brand-light">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="font-serif text-xl font-semibold text-brand-black mb-5">Most Booked with Eagle Eye</h2>
        <ul className={`grid sm:grid-cols-2 gap-3 ${links.length === 5 ? 'lg:grid-cols-5' : 'lg:grid-cols-4'}`}>
          {links.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className="block h-full border border-brand-light hover:border-brand-black transition-colors p-4"
              >
                <span className="block text-sm font-semibold text-brand-black">{l.title} →</span>
                <span className="mt-1 block text-xs text-brand-grey leading-relaxed">{l.blurb}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
