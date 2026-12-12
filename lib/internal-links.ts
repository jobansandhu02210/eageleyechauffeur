// Picks related internal links for area, route and service pages so every page
// is linked from several relevant pages (not just a hub or the sitemap).
// Picks are deterministic and spread evenly: each page takes a window of
// neighbours around its own position, so every page receives about as many
// inbound links as it gives out.

import {
  airports,
  boroughs,
  connecticutCities,
  longIslandCities,
  manhattanNeighborhoods,
  newJerseyCities,
  surrounding,
  westchesterCities,
} from '@/lib/area-directory';
import { airportRoutes, cityRoutes, specialRoutes } from '@/lib/route-directory';

export type InternalLink = { href: string; title: string };

/** Pages holding most backlinks. Every page links them via components/MainServiceLinks, so related-link blocks skip them to avoid duplicate links on one page. */
export const MAIN_PAGES: (InternalLink & { blurb: string })[] = [
  { href: '/', title: 'Eagle Eye Chauffeur', blurb: 'Premium black car & chauffeur service across New York City, 24/7.' },
  { href: '/services/airport/jfk', title: 'JFK Airport Car Service', blurb: 'Meet & greet at every terminal, flight tracking, door-to-door.' },
  { href: '/services/airport/lga', title: 'LaGuardia (LGA) Car Service', blurb: 'Terminals A, B & C — the fastest airport run to Manhattan.' },
  { href: '/services/airport/ewr', title: 'Newark (EWR) Car Service', blurb: 'Newark Airport transfers with tolls included in your quote.' },
  { href: '/services/corporate', title: 'Corporate Car Service NYC', blurb: 'Executive travel, roadshows and monthly corporate billing.' },
];
export const MAIN_PAGE_HREFS = MAIN_PAGES.map((p) => p.href);
const notMain = (l: InternalLink) => !MAIN_PAGE_HREFS.includes(l.href);
export type LinkGroup = { heading: string; links: InternalLink[] };

/** Area groups, in the order the /services/areas hub shows them. `parents` are the region pages each group belongs to. */
const AREA_GROUPS: { label: string; parents: string[]; items: InternalLink[] }[] = [
  { label: 'NYC Boroughs', parents: ['/services/areas/nyc'], items: boroughs },
  { label: 'Manhattan Neighborhoods', parents: ['/services/areas/manhattan'], items: manhattanNeighborhoods },
  { label: 'Surrounding Regions', parents: [], items: surrounding },
  { label: 'Westchester', parents: ['/services/areas/westchester'], items: westchesterCities },
  { label: 'New Jersey', parents: ['/services/areas/new-jersey'], items: newJerseyCities },
  { label: 'Connecticut', parents: ['/services/areas/connecticut'], items: connecticutCities },
  { label: 'Long Island', parents: ['/services/areas/long-island'], items: longIslandCities },
  { label: 'Airports', parents: [], items: airports },
];

const ROUTES: InternalLink[] = [
  ...airportRoutes.map((r) => ({ href: r.href, title: r.name })),
  ...cityRoutes.map((r) => ({ href: r.href, title: r.name })),
  ...specialRoutes,
].filter((r, i, all) => all.findIndex((x) => x.href === r.href) === i);

export const SERVICE_LINKS: InternalLink[] = [
  { href: '/services/airport', title: 'Airport Transfers' },
  { href: '/services/point-to-point', title: 'Point-to-Point Transfers' },
  { href: '/services/hourly', title: 'Hourly Chauffeur' },
  { href: '/services/corporate', title: 'Corporate Car Service' },
  { href: '/services/executive-vip', title: 'Executive & VIP Service' },
  { href: '/services/corporate-roadshow', title: 'Corporate Roadshows' },
  { href: '/services/chauffeur-service', title: 'Chauffeur Service' },
  { href: '/services/limousine-service', title: 'Limousine Service' },
  { href: '/services/sprinter-van-service', title: 'Sprinter Van Service' },
  { href: '/services/wedding', title: 'Wedding Car Service' },
  { href: '/services/special-events', title: 'Special Events' },
  { href: '/services/long-distance', title: 'Long-Distance Car Service' },
];

/** Booking-intent pages linked from every area and route page. */
const PLAN_YOUR_RIDE: LinkGroup = {
  heading: 'Plan Your Ride',
  links: [
    { href: '/black-car-service-nyc', title: 'NYC Black Car Service' },
    { href: '/pricing', title: 'Rates & Pricing' },
    { href: '/fleet', title: 'Our Fleet' },
    { href: '/corporate-accounts', title: 'Corporate Accounts' },
  ],
};

/** The neighbours on either side of `index` in `list` (wrapping around), skipping `index` itself. */
function windowAround<T>(list: T[], index: number, count: number): T[] {
  const out: T[] = [];
  const n = list.length;
  for (let step = 1; out.length < Math.min(count, n - 1); step++) {
    const after = list[(index + step) % n];
    out.push(after);
    if (out.length < Math.min(count, n - 1)) out.push(list[(index - step + n * step) % n]);
  }
  return out;
}

/** Place tokens in a route slug, e.g. "lga-to-brooklyn-black-car-service" → ["lga", "brooklyn"]. */
function routeEnds(href: string): string[] {
  const slug = href.split('/').pop() ?? '';
  return slug
    .replace(/-(black-)?car-service$/, '')
    .split('-to-')
    .map((s) => s.replace(/-bronx$/, ''));
}

/** Area or airport pages that match a route endpoint token. */
const END_TO_PAGE: Record<string, InternalLink> = {
  jfk: { href: '/services/airport/jfk', title: 'JFK Airport Car Service' },
  lga: { href: '/services/airport/lga', title: 'LaGuardia (LGA) Car Service' },
  ewr: { href: '/services/airport/ewr', title: 'Newark (EWR) Car Service' },
  teterboro: { href: '/services/areas/teb-airport', title: 'Teterboro (TEB) Car Service' },
  manhattan: { href: '/services/areas/manhattan', title: 'Manhattan' },
  midtown: { href: '/services/areas/midtown-manhattan', title: 'Midtown Manhattan' },
  'midtown-manhattan': { href: '/services/areas/midtown-manhattan', title: 'Midtown Manhattan' },
  'upper-east-side': { href: '/services/areas/upper-east-side', title: 'Upper East Side' },
  'wall-street': { href: '/services/areas/financial-district', title: 'Financial District' },
  brooklyn: { href: '/services/areas/brooklyn', title: 'Brooklyn' },
  queens: { href: '/services/areas/queens', title: 'Queens' },
  bronx: { href: '/services/areas/bronx', title: 'The Bronx' },
  'staten-island': { href: '/services/areas/staten-island', title: 'Staten Island' },
  'long-island': { href: '/services/areas/long-island', title: 'Long Island' },
  westchester: { href: '/services/areas/westchester', title: 'Westchester County' },
  connecticut: { href: '/services/areas/connecticut', title: 'Connecticut' },
  'new-jersey': { href: '/services/areas/new-jersey', title: 'New Jersey' },
  hamptons: { href: '/services/areas/hamptons', title: 'The Hamptons' },
  'princeton-nj': { href: '/services/areas/princeton-nj', title: 'Princeton, NJ' },
};

/** Route endpoint token(s) that an area page covers, for "popular routes" links. */
const AREA_TO_ENDS: Record<string, string[]> = {
  '/services/areas/manhattan': ['manhattan', 'midtown'],
  '/services/areas/midtown-manhattan': ['midtown', 'midtown-manhattan'],
  '/services/areas/upper-east-side': ['upper-east-side'],
  '/services/areas/financial-district': ['wall-street'],
  '/services/areas/lower-manhattan': ['wall-street'],
  '/services/areas/brooklyn': ['brooklyn'],
  '/services/areas/queens': ['queens'],
  '/services/areas/bronx': ['bronx'],
  '/services/areas/staten-island': ['staten-island'],
  '/services/areas/long-island': ['long-island'],
  '/services/areas/nassau-county': ['long-island'],
  '/services/areas/suffolk-county': ['long-island'],
  '/services/areas/westchester': ['westchester'],
  '/services/areas/connecticut': ['connecticut'],
  '/services/areas/greenwich-ct': ['connecticut'],
  '/services/areas/stamford-ct': ['connecticut'],
  '/services/areas/norwalk-ct': ['connecticut'],
  '/services/areas/new-jersey': ['new-jersey'],
  '/services/areas/hamptons': ['hamptons'],
  '/services/areas/princeton-nj': ['princeton-nj'],
  '/services/areas/teb-airport': ['teterboro'],
};

/** Long Island, Westchester, NJ and CT towns all link to the matching region's routes. */
function regionEnds(href: string): string[] {
  if (AREA_TO_ENDS[href]) return AREA_TO_ENDS[href];
  if (longIslandCities.some((a) => a.href === href)) return ['long-island'];
  if (westchesterCities.some((a) => a.href === href)) return ['westchester'];
  if (connecticutCities.some((a) => a.href === href)) return ['connecticut'];
  if (newJerseyCities.some((a) => a.href === href)) return ['new-jersey'];
  if (manhattanNeighborhoods.some((a) => a.href === href)) return ['manhattan'];
  return [];
}

function routesTouching(ends: string[], exclude: string, count: number): InternalLink[] {
  const matches = ROUTES.filter((r) => r.href !== exclude && routeEnds(r.href).some((e) => ends.includes(e)));
  return matches.slice(0, count);
}

export function relatedForArea(path: string): LinkGroup[] {
  const group = AREA_GROUPS.find((g) => g.items.some((a) => a.href === path));
  if (!group) return [];
  const index = group.items.findIndex((a) => a.href === path);
  const nearby = windowAround(group.items, index, 8).map(({ href, title }) => ({ href, title }));
  const parents = group.parents
    .filter((p) => p !== path)
    .map((p) => surrounding.find((s) => s.href === p) ?? boroughs.find((b) => b.href === p))
    .filter((p): p is (typeof surrounding)[number] => Boolean(p))
    .map(({ href, title }) => ({ href, title }));

  const groups: LinkGroup[] = [{ heading: `More ${group.label}`, links: [...parents, ...nearby] }];
  const routes = routesTouching(regionEnds(path), path, 6);
  if (routes.length) groups.push({ heading: 'Popular Routes', links: routes });
  if (group.items !== airports) {
    groups.push({
      heading: 'More Airports',
      links: airports.map(({ href, title }) => ({ href, title })).filter(notMain),
    });
  }
  groups.push(PLAN_YOUR_RIDE);
  return groups;
}

export function relatedForRoute(path: string): LinkGroup[] {
  const index = ROUTES.findIndex((r) => r.href === path);
  if (index < 0) return [];
  const ends = routeEnds(path);
  // Routes sharing an endpoint, taken as a window around this route so links spread evenly.
  const sharing = ROUTES.filter((r) => r.href === path || routeEnds(r.href).some((e) => ends.includes(e)));
  const self = sharing.findIndex((r) => r.href === path);
  const similar = windowAround(sharing, self, 6);
  const fill = windowAround(ROUTES, index, 12).filter((r) => !similar.some((s) => s.href === r.href));
  const routes = [...similar, ...fill].slice(0, 8);

  const places = ends
    .map((e) => END_TO_PAGE[e])
    .filter((p, i, all): p is InternalLink => Boolean(p) && all.findIndex((x) => x?.href === p?.href) === i)
    .filter(notMain);

  const groups: LinkGroup[] = [{ heading: 'Related Routes', links: routes }];
  if (places.length) groups.push({ heading: 'Areas & Airports on This Route', links: places });
  groups.push(PLAN_YOUR_RIDE);
  return groups;
}

export function relatedForService(path: string): LinkGroup[] {
  if (!SERVICE_LINKS.some((s) => s.href === path)) return [];
  return [{ heading: 'Other Services', links: SERVICE_LINKS.filter((s) => s.href !== path && notMain(s)) }];
}

export function relatedLinksFor(path: string): LinkGroup[] {
  const clean = path.replace(/\/+$/, '');
  if (clean.startsWith('/services/areas/')) return relatedForArea(clean);
  if (clean.startsWith('/services/routes/')) return relatedForRoute(clean);
  return relatedForService(clean);
}
