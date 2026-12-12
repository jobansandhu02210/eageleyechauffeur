import type { Metadata } from 'next';
import Link from 'next/link';
import { getSiteUrl } from '@/lib/site';
import { BreadcrumbJsonLd } from '@/components/JsonLd';
import { ogDefaults } from '@/lib/og';
import { WHATSAPP_URL } from '@/lib/contact';
import { airportRoutes, cityRoutes, specialRoutes } from '@/lib/route-directory';

export const metadata: Metadata = {
  title: 'NYC Black Car Routes | Airport & City Transfers',
  description:
    'All Eagle Eye Chauffeur routes — JFK, LGA, EWR airport transfers, borough-to-borough rides, Westchester, Hamptons, Long Island. Flat rates, TLC.',
  alternates: { canonical: `${getSiteUrl()}/services/routes` },
  openGraph: { ...ogDefaults, url: `${getSiteUrl()}/services/routes` },
};

const trustPoints = [
  {
    heading: 'Flat rates confirmed at booking',
    body: 'Your price is locked in before the car rolls. No surge, no meter, no surprises.',
  },
  {
    heading: 'TLC licensed & insured',
    body: 'Every driver holds a New York TLC license. Fully insured, commercially registered.',
  },
  {
    heading: 'Flight tracking on all airport routes',
    body: 'We monitor your flight live and adjust pickup automatically — no extra charge for delays.',
  },
  {
    heading: '24/7 availability',
    body: 'Early morning departures, late-night arrivals, and everything in between.',
  },
];

export default function RoutesIndexPage() {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: getSiteUrl() },
          { name: 'Services', url: `${getSiteUrl()}/services` },
          { name: 'Routes', url: `${getSiteUrl()}/services/routes` },
        ]}
      />

      {/* Hero */}
      <section className="bg-brand-black py-20 lg:py-28">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-brand-silver text-sm font-medium uppercase tracking-widest mb-4">
            Eagle Eye Chauffeur — All Routes
          </p>
          <h1 className="font-serif text-4xl lg:text-5xl font-semibold text-brand-white mb-6">
            Black Car Service Routes — NYC &amp; Tri-State
          </h1>
          <p className="text-lg text-brand-silver max-w-2xl">
            Eagle Eye Chauffeur serves all five NYC boroughs, three major airports, Westchester,
            the Hamptons, and Long Island. Every route is flat-rate, TLC licensed, and available
            around the clock. Browse by route below or book directly.
          </p>
        </div>
      </section>

      {/* Airport Routes */}
      <section className="bg-brand-offwhite py-16 lg:py-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-10">
            <h2 className="font-serif text-3xl font-semibold text-brand-black mb-3">
              Airport Transfer Routes
            </h2>
            <p className="text-brand-grey text-lg">
              From/to JFK, LGA, EWR, and HPN — flat-rate, flight tracking included.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {airportRoutes.map((route) => (
              <Link
                key={route.href}
                href={route.href}
                className="group bg-brand-white border border-brand-light p-5 hover:border-brand-dark transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-semibold text-brand-black group-hover:text-brand-charcoal transition-colors">
                    {route.name}
                  </span>
                  <span className="text-brand-grey mt-0.5 shrink-0 text-lg leading-none">→</span>
                </div>
                <p className="text-sm text-brand-grey mt-2">{route.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* City & Long-Distance Routes */}
      <section className="bg-brand-white py-16 lg:py-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-10">
            <h2 className="font-serif text-3xl font-semibold text-brand-black mb-3">
              City &amp; Long-Distance Routes
            </h2>
            <p className="text-brand-grey text-lg">
              Borough-to-borough, NYC to Westchester, and luxury transfers to the Hamptons.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {cityRoutes.map((route) => (
              <Link
                key={route.href}
                href={route.href}
                className="group bg-brand-offwhite border border-brand-light p-5 hover:border-brand-dark transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-semibold text-brand-black group-hover:text-brand-charcoal transition-colors">
                    {route.name}
                  </span>
                  <span className="text-brand-grey mt-0.5 shrink-0 text-lg leading-none">→</span>
                </div>
                <p className="text-sm text-brand-grey mt-2">{route.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section className="bg-brand-offwhite py-16 lg:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-serif text-2xl font-semibold text-brand-black mb-8 text-center">
            Why Every Route Is Handled the Same Way
          </h2>
          <div className="grid sm:grid-cols-2 gap-6">
            {trustPoints.map((point) => (
              <div key={point.heading} className="bg-brand-white border border-brand-light p-6">
                <h3 className="font-semibold text-brand-black mb-2">{point.heading}</h3>
                <p className="text-sm text-brand-grey">{point.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Long-Distance Routes */}
      <section className="bg-brand-offwhite py-12 border-t border-brand-light">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-serif text-xl font-semibold text-brand-black mb-6">Long-Distance & Special Routes</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {specialRoutes.map((l) => (
              <Link key={l.href} href={l.href} className="group bg-brand-white border border-brand-light hover:border-brand-black transition-colors p-4 text-sm font-medium text-brand-black">
                {l.title} →
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Related Articles */}
      <section className="bg-brand-white py-12 border-t border-brand-light">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-serif text-xl font-semibold text-brand-black mb-6">Route Guides & Articles</h2>
          <div className="grid sm:grid-cols-3 gap-4">
            {[
              { href: '/blog/hamptons-car-service-from-nyc-best-way', title: 'NYC to Hamptons: Best Way Guide' },
              { href: '/blog/nyc-to-connecticut-car-service-greenwich-stamford', title: 'NYC to Connecticut Car Service Guide' },
              { href: '/blog/black-car-vs-rental-car-nyc', title: 'Black Car vs Rental Car NYC' },
              { href: '/blog/how-to-get-from-manhattan-to-westchester', title: 'Manhattan to Westchester Guide' },
              { href: '/blog/nyc-to-montauk-car-service-guide', title: 'NYC to Montauk Car Service Guide' },
              { href: '/blog/summer-hamptons-nyc-transportation-guide-2026', title: 'Summer 2026 Hamptons Transport Guide' },
            ].map((l) => (
              <Link key={l.href} href={l.href} className="group bg-brand-offwhite border border-brand-light hover:border-brand-black transition-colors p-4 text-sm font-medium text-brand-black">
                {l.title} →
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-brand-black py-16 lg:py-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-serif text-3xl font-semibold text-brand-white mb-4">
            Ready to Book Your Route?
          </h2>
          <p className="text-brand-silver mb-8">
            All routes, flat rates. Book online or reach us on WhatsApp — 24/7.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/book"
              className="inline-block py-3 px-8 bg-brand-white text-brand-black font-medium hover:bg-brand-offwhite transition-colors"
            >
              Book Now
            </Link>
            <Link
              href={WHATSAPP_URL}
              className="inline-block py-3 px-8 border border-brand-silver text-brand-white font-medium hover:border-brand-white transition-colors"
            >
              WhatsApp Us
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
