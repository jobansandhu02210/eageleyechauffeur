import type { Metadata } from 'next';
import Link from 'next/link';
import { getSiteUrl } from '@/lib/site';
import { siteKeywords } from '@/lib/seo';
import { BreadcrumbJsonLd } from '@/components/JsonLd';
import { ogDefaults } from '@/lib/og';
import { boroughs, manhattanNeighborhoods, surrounding, westchesterCities, newJerseyCities, connecticutCities, longIslandCities, airports } from '@/lib/area-directory';

export const metadata: Metadata = {
  title: {
    absolute: 'NYC Car Service Areas | Boroughs, LI, NJ & CT | Eagle Eye',
  },
  description:
    'Eagle Eye Chauffeur serves NYC boroughs, Long Island, Westchester, NJ, Connecticut & the Hamptons. Flat-rate black car & airport transfers, 24/7.',
  keywords: siteKeywords,
  alternates: { canonical: `${getSiteUrl()}/services/areas` },
  openGraph: {
    ...ogDefaults,
    url: `${getSiteUrl()}/services/areas`,
    title: 'NYC Service Areas | Manhattan, Brooklyn & Beyond | Eagle Eye',
    description:
      'Eagle Eye Chauffeur serves all NYC boroughs, Long Island, Westchester, NJ & CT. Premium black car service, flat rates, 24/7 availability.',
  },
};

export default function AreasIndexPage() {
  return (
    <>
      <BreadcrumbJsonLd items={[
        { name: 'Home', url: getSiteUrl() },
        { name: 'Services', url: `${getSiteUrl()}/services` },
        { name: 'Service Areas', url: `${getSiteUrl()}/services/areas` },
      ]} />

      <div className="bg-brand-offwhite">

        {/* Hero */}
        <section className="py-16 lg:py-24 bg-brand-black text-brand-white">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <h1 className="font-serif text-4xl lg:text-5xl font-semibold text-brand-white mb-4">
              NYC Black Car Service Areas
            </h1>
            <p className="text-lg text-brand-silver max-w-2xl leading-relaxed">
              Eagle Eye Chauffeur provides flat-rate black car service across New York City and the entire surrounding region — all five boroughs, Long Island, Westchester, New Jersey, Connecticut, and the Hamptons. Professional, licensed, 24/7.
            </p>
          </div>
        </section>

        {/* NYC Boroughs */}
        <section className="py-16 lg:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-serif text-2xl font-semibold text-brand-black mb-2">
              New York City Boroughs
            </h2>
            <p className="text-brand-grey text-sm mb-8">All five boroughs served with flat-rate black car service, 24/7 availability.</p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {boroughs.map((a) => (
                <Link
                  key={a.href}
                  href={a.href}
                  className="block bg-brand-white border border-brand-light p-6 hover:border-brand-dark transition-colors group"
                >
                  <h3 className="font-serif text-xl font-semibold text-brand-black group-hover:underline mb-2">{a.title}</h3>
                  <p className="text-sm text-brand-grey leading-relaxed">{a.blurb}</p>
                  <span className="mt-4 inline-block text-sm font-medium text-brand-black">View service page →</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Manhattan Neighborhoods */}
        <section className="pb-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-serif text-2xl font-semibold text-brand-black mb-2">
              Manhattan Neighborhoods
            </h2>
            <p className="text-brand-grey text-sm mb-8">Dedicated service pages for every major Manhattan neighborhood — corporate, residential, and event travel.</p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {manhattanNeighborhoods.map((a) => (
                <Link
                  key={a.href}
                  href={a.href}
                  className="block bg-brand-white border border-brand-light p-5 hover:border-brand-dark transition-colors group"
                >
                  <h3 className="font-semibold text-brand-black group-hover:underline mb-2 text-sm">{a.title}</h3>
                  <p className="text-xs text-brand-grey leading-relaxed">{a.blurb}</p>
                  <span className="mt-3 inline-block text-xs font-medium text-brand-black">View page →</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Airport Services */}
        <section className="pb-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-serif text-2xl font-semibold text-brand-black mb-2">
              NYC Airport Black Car Service
            </h2>
            <p className="text-brand-grey text-sm mb-8">Dedicated pages for JFK, LaGuardia, Newark, and Westchester airports — meet-and-greet, flight tracking, flat rates.</p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {airports.map((a) => (
                <Link
                  key={a.href}
                  href={a.href}
                  className="block bg-brand-white border border-brand-light p-6 hover:border-brand-dark transition-colors group"
                >
                  <h3 className="font-semibold text-brand-black group-hover:underline mb-2">{a.title}</h3>
                  <p className="text-sm text-brand-grey leading-relaxed">{a.blurb}</p>
                  <span className="mt-3 inline-block text-sm font-medium text-brand-black">Learn more →</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Surrounding Region */}
        <section className="pb-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-serif text-2xl font-semibold text-brand-black mb-2">
              NYC &amp; Surrounding Region
            </h2>
            <p className="text-brand-grey text-sm mb-8">Long Island, Westchester, New Jersey, Connecticut, the Hamptons, and upstate New York. Same professional service, same flat rates.</p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {surrounding.map((a) => (
                <Link
                  key={a.href}
                  href={a.href}
                  className="block bg-brand-white border border-brand-light p-6 hover:border-brand-dark transition-colors group"
                >
                  <h3 className="font-semibold text-brand-black group-hover:underline mb-2">{a.title}</h3>
                  <p className="text-sm text-brand-grey leading-relaxed">{a.blurb}</p>
                  <span className="mt-3 inline-block text-sm font-medium text-brand-black">Learn more →</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Westchester Cities */}
        <section className="pb-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-serif text-2xl font-semibold text-brand-black mb-2">Westchester Cities</h2>
            <p className="text-brand-grey text-sm mb-8">Dedicated pages for key Westchester communities — close to HPN airport, Metro-North corridor, and Manhattan.</p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {westchesterCities.map((a) => (
                <Link key={a.href} href={a.href} className="block bg-brand-white border border-brand-light p-5 hover:border-brand-dark transition-colors group">
                  <h3 className="font-semibold text-brand-black group-hover:underline mb-2 text-sm">{a.title}</h3>
                  <p className="text-xs text-brand-grey leading-relaxed">{a.blurb}</p>
                  <span className="mt-3 inline-block text-xs font-medium text-brand-black">View page →</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* New Jersey Cities */}
        <section className="pb-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-serif text-2xl font-semibold text-brand-black mb-2">New Jersey Cities</h2>
            <p className="text-brand-grey text-sm mb-8">Flat-rate black car service from Hoboken to Princeton — airport transfers, corporate travel, and door-to-door rides.</p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {newJerseyCities.map((a) => (
                <Link key={a.href} href={a.href} className="block bg-brand-white border border-brand-light p-5 hover:border-brand-dark transition-colors group">
                  <h3 className="font-semibold text-brand-black group-hover:underline mb-2 text-sm">{a.title}</h3>
                  <p className="text-xs text-brand-grey leading-relaxed">{a.blurb}</p>
                  <span className="mt-3 inline-block text-xs font-medium text-brand-black">View page →</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Connecticut Cities */}
        <section className="pb-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-serif text-2xl font-semibold text-brand-black mb-2">Connecticut Cities</h2>
            <p className="text-brand-grey text-sm mb-8">Fairfield County communities with direct service to all NYC airports and Manhattan — flat rates, no surprise charges.</p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {connecticutCities.map((a) => (
                <Link key={a.href} href={a.href} className="block bg-brand-white border border-brand-light p-5 hover:border-brand-dark transition-colors group">
                  <h3 className="font-semibold text-brand-black group-hover:underline mb-2 text-sm">{a.title}</h3>
                  <p className="text-xs text-brand-grey leading-relaxed">{a.blurb}</p>
                  <span className="mt-3 inline-block text-xs font-medium text-brand-black">View page →</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Long Island Communities */}
        <section className="pb-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-serif text-2xl font-semibold text-brand-black mb-2">Long Island Communities</h2>
            <p className="text-brand-grey text-sm mb-8">Dedicated pages for Nassau &amp; Suffolk County towns — flat-rate airport transfers and Manhattan car service.</p>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {longIslandCities.map((a) => (
                <Link key={a.href} href={a.href} className="block bg-brand-white border border-brand-light p-5 hover:border-brand-dark transition-colors group">
                  <h3 className="font-semibold text-brand-black group-hover:underline mb-2 text-sm">{a.title}</h3>
                  <p className="text-xs text-brand-grey leading-relaxed">{a.blurb}</p>
                  <span className="mt-3 inline-block text-xs font-medium text-brand-black">View page →</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Trust section */}
        <section className="pb-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-brand-white border border-brand-light p-8">
              <h2 className="font-serif text-2xl font-semibold text-brand-black mb-6">
                Why Eagle Eye Chauffeur in Every Area
              </h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[
                  { title: 'Flat Rates, No Surge', desc: 'Your quoted price is locked at booking. Traffic, weather, and demand never change it — no matter the area.' },
                  { title: 'TLC Licensed & Insured', desc: 'Every vehicle and driver is licensed and fully insured. We operate as a professional black car service under NYC regulations.' },
                  { title: 'Driver Confirmed in Advance', desc: 'You receive your driver\'s name, photo, and vehicle details the evening before your trip — not minutes before pickup.' },
                  { title: '24/7 Availability', desc: 'Early morning JFK flights, late-night returns from the Hamptons — we operate around the clock, every day of the year.' },
                  { title: 'Door-to-Door Service', desc: 'Your chauffeur comes to your building entrance — hotel lobbies, co-ops, doorman buildings, and private residences.' },
                  { title: '24/7 Support', desc: 'Call or WhatsApp any time before, during, or after your ride. A real person answers.' },
                ].map((item) => (
                  <div key={item.title}>
                    <h3 className="font-semibold text-brand-black mb-1 text-sm">{item.title}</h3>
                    <p className="text-brand-grey text-sm">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="pb-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-brand-black p-8 text-center">
              <h2 className="font-serif text-2xl font-semibold text-brand-white mb-3">
                Book Your Black Car — Any Area
              </h2>
              <p className="text-brand-silver mb-6">Flat rate. Professional chauffeur. No surge pricing — ever.</p>
              <Link href="/book" className="inline-block py-3 px-8 bg-brand-white text-brand-black font-medium hover:bg-brand-offwhite transition-colors">
                Get an Instant Quote
              </Link>
            </div>
          </div>
        </section>

      </div>
    </>
  );
}
