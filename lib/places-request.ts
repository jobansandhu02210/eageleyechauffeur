import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { getSiteUrl } from '@/lib/site';

function siteUrlHostnames(): string[] {
  const hosts: string[] = [];
  try {
    const host = new URL(getSiteUrl()).hostname.toLowerCase();
    if (host) {
      hosts.push(host);
      if (host.startsWith('www.')) {
        hosts.push(host.slice(4));
      } else {
        hosts.push(`www.${host}`);
      }
    }
  } catch {
    /* ignore */
  }
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (raw) {
    try {
      const h = new URL(raw).hostname.toLowerCase();
      if (h && !hosts.includes(h)) hosts.push(h);
    } catch {
      /* ignore */
    }
  }
  return hosts;
}

export function hostnameAllowed(hostname: string): boolean {
  const h = hostname.toLowerCase();
  if (h === 'localhost' || h === '127.0.0.1') return true;
  if (h === 'vercel.app' || h.endsWith('.vercel.app')) return true;
  if (h === 'eagleeyechauffeur.com' || h.endsWith('.eagleeyechauffeur.com')) return true;

  for (const siteHost of siteUrlHostnames()) {
    if (h === siteHost) return true;
  }

  const raw = process.env.PLACES_ALLOWED_HOST_SUFFIXES;
  if (raw) {
    for (const suffix of raw
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean)) {
      if (h === suffix || h.endsWith(`.${suffix}`)) return true;
    }
  }
  return false;
}

function headerHostname(request: NextRequest, name: 'origin' | 'referer'): string | null {
  const value = request.headers.get(name);
  if (!value) return null;
  try {
    return new URL(value).hostname.toLowerCase();
  } catch {
    return null;
  }
}

/**
 * Guards the public API routes (/api/places/*, /api/booking/*, /api/contact, ...) so they are only
 * usable from our own pages. A request passes when:
 *  - the browser marks it same-origin / same-site (Sec-Fetch-Site — browsers set this and page
 *    JavaScript cannot forge it), or
 *  - its Origin header (sent on POSTs), or — when there is no Origin — its Referer, is an allowed host.
 *
 * NOTE: the previous version also allowed any request whose *Host* header matched this site. Every
 * request to this site has that Host, so the guard allowed everything (curl, bots, other websites).
 *
 * This is a speed bump, not authentication: a script can still send a fake Origin header. It is
 * combined with per-IP rate limiting (lib/rate-limit.ts) on every route that uses it.
 */
export function assertAllowedPlacesCaller(request: NextRequest): NextResponse | null {
  const secFetchSite = request.headers.get('sec-fetch-site');
  if (secFetchSite === 'same-origin' || secFetchSite === 'same-site') return null;

  const origin = headerHostname(request, 'origin');
  if (origin) {
    if (hostnameAllowed(origin)) return null;
  } else {
    const referer = headerHostname(request, 'referer');
    if (referer && hostnameAllowed(referer)) return null;
  }

  return NextResponse.json({ error: 'Request blocked.' }, { status: 403 });
}
