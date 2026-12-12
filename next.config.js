/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'placehold.co' },
    ],
  },
  async redirects() {
    return [
      // Past-event guides (World Cup 2026 / US Open 2026 ended): consolidate into the evergreen hubs
      {
        source: '/blog/world-cup-2026-nyc-metlife-stadium-transportation-guide',
        destination: '/world-cup-2026',
        permanent: true,
      },
      {
        source: '/blog/best-way-to-get-from-jfk-to-metlife-stadium-world-cup-2026',
        destination: '/world-cup-2026/jfk-to-metlife',
        permanent: true,
      },
      {
        source: '/blog/ewr-to-metlife-world-cup-2026-transportation',
        destination: '/world-cup-2026/newark-to-metlife',
        permanent: true,
      },
      {
        source: '/blog/best-way-to-get-to-metlife-stadium-world-cup-2026',
        destination: '/world-cup-2026',
        permanent: true,
      },
      {
        source: '/blog/us-open-tennis-nyc-transportation-guide-2026',
        destination: '/us-open-2026',
        permanent: true,
      },
      {
        source: '/bookings',
        destination: '/book',
        permanent: true,
      },
      {
        source: '/sitemap',
        destination: '/site-map',
        permanent: true,
      },
      // Fix 4xx: TEB linked as /services/airport/teb, canonical page is /services/areas/teb-airport
      {
        source: '/services/airport/teb',
        destination: '/services/areas/teb-airport',
        permanent: true,
      },
      // World Cup 2026 Final page retired after the event — fold into the evergreen MetLife hub
      {
        source: '/world-cup-2026/final',
        destination: '/world-cup-2026',
        permanent: true,
      },
      // Wedding car service had two competing pages — consolidate into the fuller /services/wedding page
      {
        source: '/services/wedding-car-service',
        destination: '/services/wedding',
        permanent: true,
      },
      // Consolidate near-duplicate airport pages (areas/*-airport vs airport/*) that were
      // cannibalizing each other's rankings for the same head term — one canonical page per airport.
      {
        source: '/services/areas/jfk-airport',
        destination: '/services/airport/jfk',
        permanent: true,
      },
      {
        source: '/services/areas/lga-airport',
        destination: '/services/airport/lga',
        permanent: true,
      },
      {
        source: '/services/areas/ewr-airport',
        destination: '/services/airport/ewr',
        permanent: true,
      },
      {
        source: '/services/areas/hpn-airport',
        destination: '/services/airport/hpn',
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              // Google Analytics 4 + Google Ads conversion tags (gtag) + Stripe.js
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com https://*.google-analytics.com https://www.googleadservices.com https://googleads.g.doubleclick.net https://www.google.com https://pagead2.googlesyndication.com https://connect.facebook.net https://js.stripe.com",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "font-src 'self' https://fonts.gstatic.com",
              "img-src 'self' data: blob: https://*.google-analytics.com https://*.googletagmanager.com https://www.google.com https://www.googleadservices.com https://googleads.g.doubleclick.net https://stats.g.doubleclick.net https://*.stripe.com https://images.unsplash.com https://placehold.co",
              // GA4 sends hits to *.google-analytics.com, analytics.google.com (a wildcard does NOT match the bare
              // domain, so it is listed separately), stats.g.doubleclick.net (Google signals) and, for the
              // Google Ads conversion linker, www.google.com/measurement + /ccm. Blocking them silently drops
              // analytics and ad-conversion data (this was happening before).
              "connect-src 'self' https://*.google-analytics.com https://analytics.google.com https://*.analytics.google.com https://www.googletagmanager.com https://stats.g.doubleclick.net https://www.google.com https://googleads.g.doubleclick.net https://www.googleadservices.com https://pagead2.googlesyndication.com https://api.stripe.com https://js.stripe.com https://m.stripe.network https://r.stripe.com https://q.stripe.com",
              "frame-src https://www.google.com https://td.doubleclick.net https://www.googletagmanager.com https://js.stripe.com https://hooks.stripe.com https://m.stripe.network",
              "object-src 'none'",
              "base-uri 'self'",
              "form-action 'self'",
            ].join('; '),
          },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
