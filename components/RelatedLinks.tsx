'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { relatedLinksFor } from '@/lib/internal-links';

/** Related areas, routes and services for the current /services page (rendered on the server too, so crawlers see the links). */
export default function RelatedLinks() {
  const pathname = usePathname() ?? '';
  const groups = relatedLinksFor(pathname);
  if (!groups.length) return null;

  return (
    <nav aria-label="Related pages" className="bg-brand-offwhite py-12 border-t border-brand-light">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
        {groups.map((group) => (
          <div key={group.heading}>
            <h2 className="font-serif text-xl font-semibold text-brand-black mb-5">{group.heading}</h2>
            <ul className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
              {group.links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="block h-full bg-brand-white border border-brand-light hover:border-brand-black transition-colors p-3 sm:p-4 text-[13px] sm:text-sm font-medium text-brand-black"
                  >
                    {link.title} →
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </nav>
  );
}
