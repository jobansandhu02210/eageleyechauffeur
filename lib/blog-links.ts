// Internal links for blog posts: related articles, previous/next posts, and the
// service, airport, area and route pages each article is about.

import { blogPosts, type BlogPost } from '@/lib/blog-data';
import { airportRoutes, cityRoutes, specialRoutes } from '@/lib/route-directory';
import { MAIN_PAGE_HREFS, type InternalLink } from '@/lib/internal-links';

const STOPWORDS = new Set(
  'a an and the to of for in on at vs your you is are best how what why guide car service services nyc new york black chauffeur ride rides 2026 2027 eagle eye with from by or your our'.split(' '),
);

function tokens(post: BlogPost): Set<string> {
  const text = [post.title, ...post.keywords].join(' ').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ');
  return new Set(text.split(/\s+/).filter((w) => w.length > 2 && !STOPWORDS.has(w)));
}

const TOKENS = new Map(blogPosts.map((p) => [p.slug, tokens(p)]));

function similarity(a: BlogPost, b: BlogPost): number {
  const ta = TOKENS.get(a.slug)!;
  const tb = TOKENS.get(b.slug)!;
  let shared = 0;
  ta.forEach((w) => {
    if (tb.has(w)) shared++;
  });
  return shared / (ta.size + tb.size - shared || 1);
}

/** The most similar posts; ties go to the nearest post in the list so links spread across the blog instead of piling onto the first few posts. */
export function relatedPosts(post: BlogPost, count = 3): BlogPost[] {
  const index = blogPosts.indexOf(post);
  const n = blogPosts.length;
  return blogPosts
    .filter((p) => p.slug !== post.slug)
    .map((p) => {
      const gap = Math.abs(blogPosts.indexOf(p) - index);
      return { p, score: similarity(post, p), distance: Math.min(gap, n - gap) };
    })
    .sort((a, b) => b.score - a.score || a.distance - b.distance)
    .slice(0, count)
    .map((r) => r.p);
}

/** Previous and next posts in list order (wrapping), so every post is linked from two others. */
export function adjacentPosts(post: BlogPost): { previous: BlogPost; next: BlogPost } {
  const index = blogPosts.indexOf(post);
  const n = blogPosts.length;
  return { previous: blogPosts[(index - 1 + n) % n], next: blogPosts[(index + 1) % n] };
}

/** Pages a post's topic maps to; checked against the post's title and keywords. */
const TOPIC_PAGES: { match: RegExp; link: InternalLink }[] = [
  { match: /\bjfk\b|kennedy/, link: { href: '/services/airport/jfk', title: 'JFK Airport Car Service' } },
  { match: /\blga\b|laguardia/, link: { href: '/services/airport/lga', title: 'LaGuardia (LGA) Car Service' } },
  { match: /\bewr\b|newark/, link: { href: '/services/airport/ewr', title: 'Newark (EWR) Car Service' } },
  { match: /\bhpn\b|westchester airport/, link: { href: '/services/airport/hpn', title: 'Westchester (HPN) Car Service' } },
  { match: /teterboro|\bteb\b/, link: { href: '/services/areas/teb-airport', title: 'Teterboro (TEB) Car Service' } },
  { match: /hamptons|montauk/, link: { href: '/services/areas/hamptons', title: 'Hamptons Car Service' } },
  { match: /connecticut|greenwich|stamford/, link: { href: '/services/areas/connecticut', title: 'Connecticut Car Service' } },
  { match: /westchester/, link: { href: '/services/areas/westchester', title: 'Westchester Car Service' } },
  { match: /long island/, link: { href: '/services/areas/long-island', title: 'Long Island Car Service' } },
  { match: /brooklyn/, link: { href: '/services/areas/brooklyn', title: 'Brooklyn Car Service' } },
  { match: /\bqueens\b/, link: { href: '/services/areas/queens', title: 'Queens Car Service' } },
  { match: /\bbronx\b/, link: { href: '/services/areas/bronx', title: 'Bronx Car Service' } },
  { match: /staten island/, link: { href: '/services/areas/staten-island', title: 'Staten Island Car Service' } },
  { match: /wall street|financial district/, link: { href: '/services/areas/financial-district', title: 'Financial District Car Service' } },
  { match: /times square|midtown/, link: { href: '/services/areas/midtown-manhattan', title: 'Midtown Manhattan Car Service' } },
  { match: /roadshow/, link: { href: '/services/corporate-roadshow', title: 'Corporate Roadshows' } },
  { match: /corporate|executive|business travel|expense/, link: { href: '/services/corporate', title: 'Corporate Car Service' } },
  { match: /wedding|anniversary/, link: { href: '/services/wedding', title: 'Wedding Car Service' } },
  { match: /prom|night out|theater|special occasion|holiday|new year/, link: { href: '/services/special-events', title: 'Special Event Chauffeur' } },
  { match: /limo/, link: { href: '/services/limousine-service', title: 'Limousine Service' } },
  { match: /family|kids|group/, link: { href: '/services/sprinter-van-service', title: 'Sprinter Van Service' } },
  { match: /weekend|foliage|long distance|day trip/, link: { href: '/services/long-distance', title: 'Long-Distance Car Service' } },
  { match: /hourly|by the hour/, link: { href: '/services/hourly', title: 'Hourly Chauffeur' } },
  { match: /rideshare|uber|taxi|rental|first time|what to expect|tips|near me|cost|pricing/, link: { href: '/services/chauffeur-service', title: 'Chauffeur Service' } },
  { match: /airport transfer|airport/, link: { href: '/services/airport', title: 'NYC Airport Transfers' } },
];

/** Words in a route's two endpoints, e.g. "Staten Island to JFK" → [["staten","island"],["jfk"]]. */
const ROUTE_ENDS = [
  ...airportRoutes.map((r) => ({ href: r.href, title: r.name })),
  ...cityRoutes.map((r) => ({ href: r.href, title: r.name })),
  ...specialRoutes,
].map((r) => ({
  link: { href: r.href, title: r.title.replace(/ Car Service$/, '') },
  ends: r.title
    .toLowerCase()
    .replace(/\(.*?\)|car service|nyc to |, nj/g, ' ')
    .split(' to ')
    .map((side) => side.replace(/&/g, ' ').split(/\s+/).filter(Boolean)),
}));

/** Service/area pages and routes this post is about, most specific first. */
export function topicLinks(post: BlogPost, count = 6): InternalLink[] {
  const text = [post.title, post.description, ...post.keywords].join(' ').toLowerCase();
  // A route matches when both of its endpoints are named in the post; the most specific (most words) wins.
  const words = (r: (typeof ROUTE_ENDS)[number]) => r.ends.flat().length;
  const routes = ROUTE_ENDS.filter((r) => r.ends.length === 2 && r.ends.every((side) => side.length && side.every((w) => text.includes(w))))
    .sort((a, b) => words(b) - words(a))
    .slice(0, 2)
    .map((r) => r.link);
  const pages = TOPIC_PAGES.filter((t) => t.match.test(text)).map((t) => t.link);
  // Main pages are already linked on every page (components/MainServiceLinks).
  const out = [...routes, ...pages].filter((l, i, all) => all.findIndex((x) => x.href === l.href) === i && !MAIN_PAGE_HREFS.includes(l.href));
  if (!out.length) out.push({ href: '/services', title: 'All Car Services' });
  return out.slice(0, count);
}
