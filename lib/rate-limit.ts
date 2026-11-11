import { NextResponse } from 'next/server';

/**
 * Lightweight sliding-window rate limiter for public API routes.
 *
 * It keeps counters in the memory of the running server instance. On Vercel (serverless) each
 * warm instance has its own counters, so this blunts floods and scripted abuse from one client
 * but is not a hard global cap. For a strict global limit add Vercel WAF rate limiting or a shared
 * store (e.g. Upstash Redis) later — the call sites here will not need to change.
 */
const store = new Map<string, number[]>();
let lastSweep = 0;

function sweep(now: number) {
  if (now - lastSweep < 60_000) return;
  lastSweep = now;
  store.forEach((hits, key) => {
    const fresh = hits.filter((t) => now - t < 3_600_000);
    if (fresh.length === 0) store.delete(key);
    else store.set(key, fresh);
  });
}

/** Best-effort client IP behind Vercel / proxies. */
export function clientIp(request: Request): string {
  const fwd = request.headers.get('x-forwarded-for');
  if (fwd) {
    const first = fwd.split(',')[0]?.trim();
    if (first) return first;
  }
  return request.headers.get('x-real-ip')?.trim() || 'unknown';
}

/** True when `key` has exceeded `limit` hits within `windowMs`; records the hit otherwise. */
export function isRateLimited(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  sweep(now);
  const hits = (store.get(key) ?? []).filter((t) => now - t < windowMs);
  if (hits.length >= limit) {
    store.set(key, hits);
    return true;
  }
  hits.push(now);
  store.set(key, hits);
  return false;
}

/** Record a hit without checking the limit (used for failed-login counting). */
export function recordHit(key: string): void {
  const now = Date.now();
  sweep(now);
  const hits = store.get(key) ?? [];
  hits.push(now);
  store.set(key, hits);
}

/** True when `key` already has `limit` or more hits in the window (does not record a hit). */
export function peekLimited(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  return (store.get(key) ?? []).filter((t) => now - t < windowMs).length >= limit;
}

/**
 * Per-IP limiter for an API route. Returns a 429 response when limited, otherwise null:
 *   const limited = rateLimitByIp(request, 'contact', 5, 15 * 60_000);
 *   if (limited) return limited;
 */
export function rateLimitByIp(
  request: Request,
  bucket: string,
  limit: number,
  windowMs: number
): NextResponse | null {
  if (!isRateLimited(`${bucket}:${clientIp(request)}`, limit, windowMs)) return null;
  return NextResponse.json(
    { error: 'Too many requests. Please wait a few minutes and try again, or call us.' },
    { status: 429, headers: { 'Retry-After': String(Math.ceil(windowMs / 1000)) } }
  );
}
