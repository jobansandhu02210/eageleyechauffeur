import assert from 'node:assert/strict';
import { test } from 'node:test';
import { NextRequest } from 'next/server';
import { parseNycLocal, isWithinHours } from '../lib/nyc-time';
import { isRateLimited, peekLimited, recordHit } from '../lib/rate-limit';
import { checkBasicAuth } from '../lib/admin-auth';
import { assertAllowedPlacesCaller } from '../lib/places-request';
import { checkPaymentMatchesInvoice, sanitizeTipUsd, totalCents, subtotalUsd } from '../lib/invoice-payment';
import { honeypotTripped, num, str } from '../lib/api-utils';

test('NYC local time parsing (EST/EDT, DST edges)', () => {
  // Winter: 2026-01-15 14:30 NYC = 19:30 UTC (EST, UTC-5)
  assert.equal(parseNycLocal('2026-01-15', '14:30')!.toISOString(), '2026-01-15T19:30:00.000Z');
  // Summer: 2026-07-15 14:30 NYC = 18:30 UTC (EDT, UTC-4)
  assert.equal(parseNycLocal('2026-07-15', '14:30')!.toISOString(), '2026-07-15T18:30:00.000Z');
  // DST starts 2026-03-08 02:00 -> 03:00; 12:00 that day is EDT
  assert.equal(parseNycLocal('2026-03-08', '12:00')!.toISOString(), '2026-03-08T16:00:00.000Z');
  // DST ends 2026-11-01; 12:00 that day is EST
  assert.equal(parseNycLocal('2026-11-01', '12:00')!.toISOString(), '2026-11-01T17:00:00.000Z');
  assert.equal(parseNycLocal('garbage', '12:00'), null);
  assert.equal(parseNycLocal('2026-07-15', 'xx'), null);
});

test('isWithinHours uses NYC time, not UTC (the old bug)', () => {
  const now = new Date();
  // Build "NYC local now + 5 hours" as date/time strings, in NYC wall-clock terms.
  const fmt = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  const at = (h: number) => {
    const p = Object.fromEntries(fmt.formatToParts(new Date(now.getTime() + h * 3600_000)).map((x) => [x.type, x.value]));
    return [`${p.year}-${p.month}-${p.day}`, `${p.hour}:${p.minute}`] as const;
  };
  assert.equal(isWithinHours(...at(5), 2), false, 'pickup in 5h must NOT be flagged last-minute');
  assert.equal(isWithinHours(...at(1), 2), true, 'pickup in 1h must be flagged');
  assert.equal(isWithinHours(...at(-1), 2), true, 'pickup in the past is flagged');
});

test('rate limiter: blocks after the limit, window-based, peek/record', () => {
  const key = 'k' + Math.random();
  for (let i = 0; i < 3; i++) assert.equal(isRateLimited(key, 3, 60_000), false);
  assert.equal(isRateLimited(key, 3, 60_000), true);
  const k2 = 'p' + Math.random();
  assert.equal(peekLimited(k2, 2, 60_000), false);
  recordHit(k2); recordHit(k2);
  assert.equal(peekLimited(k2, 2, 60_000), true);
});

test('admin basic auth: password containing ":" works; wrong/absent creds denied; fail-closed in prod', () => {
  process.env.ADMIN_USERNAME = 'admin';
  process.env.ADMIN_PASSWORD = 'pa:ss:word';
  const hdr = (u: string, p: string) => 'Basic ' + Buffer.from(`${u}:${p}`).toString('base64');
  assert.equal(checkBasicAuth(hdr('admin', 'pa:ss:word')), 'ok');
  assert.equal(checkBasicAuth(hdr('admin', 'pa:ss')), 'denied');
  assert.equal(checkBasicAuth(hdr('root', 'pa:ss:word')), 'denied');
  assert.equal(checkBasicAuth(null), 'denied');
  assert.equal(checkBasicAuth('Bearer abc'), 'denied');
  assert.equal(checkBasicAuth('Basic !!!notbase64'), 'denied');
  delete process.env.ADMIN_PASSWORD;
  (process.env as Record<string, string>).NODE_ENV = 'production';
  assert.equal(checkBasicAuth(hdr('admin', 'x')), 'denied', 'no password configured in production must fail closed');
  (process.env as Record<string, string>).NODE_ENV = 'development';
});

test('origin guard: blocks curl/bots and foreign origins, allows our pages', () => {
  const mk = (headers: Record<string, string>) => new NextRequest('https://www.eagleeyechauffeur.com/api/contact', { method: 'POST', headers });
  assert.equal(assertAllowedPlacesCaller(mk({ host: 'www.eagleeyechauffeur.com' }))?.status, 403, 'no browser signals (curl) -> blocked');
  assert.equal(assertAllowedPlacesCaller(mk({ host: 'www.eagleeyechauffeur.com', origin: 'https://evil.example' }))?.status, 403, 'foreign origin -> blocked');
  assert.equal(assertAllowedPlacesCaller(mk({ host: 'www.eagleeyechauffeur.com', 'sec-fetch-site': 'cross-site' }))?.status, 403, 'cross-site fetch -> blocked');
  assert.equal(assertAllowedPlacesCaller(mk({ host: 'www.eagleeyechauffeur.com', 'sec-fetch-site': 'same-origin' })), null);
  assert.equal(assertAllowedPlacesCaller(mk({ host: 'www.eagleeyechauffeur.com', origin: 'https://www.eagleeyechauffeur.com' })), null);
  assert.equal(assertAllowedPlacesCaller(mk({ host: 'www.eagleeyechauffeur.com', referer: 'https://eagleeyechauffeur.com/book' })), null);
  assert.equal(assertAllowedPlacesCaller(mk({ host: 'www.eagleeyechauffeur.com', origin: 'https://evil.example', referer: 'https://www.eagleeyechauffeur.com/' }))?.status, 403, 'bad Origin must not be rescued by Referer');
});

test('invoice payment verification', () => {
  const items = [{ label: 'Ride', amount: 150 }, { label: 'Tolls', amount: 12.5 }];
  const good: { status: string; currency: string; amount: number; metadata: Record<string, string> } = { status: 'succeeded', currency: 'usd', amount: totalCents(162.5, 20), metadata: { invoiceToken: 'tok1', tipAmount: '20' } };
  assert.deepEqual(checkPaymentMatchesInvoice({ token: 'tok1', lineItems: items, intent: good, usedByOtherInvoice: false }), { ok: true, tip: 20 });
  const r = (over: Partial<typeof good>, used = false, token = 'tok1') => checkPaymentMatchesInvoice({ token, lineItems: items, intent: { ...good, ...over }, usedByOtherInvoice: used });
  assert.equal((r({ status: 'processing' }) as { status: number }).status, 402);
  assert.equal((r({}, false, 'other-token') as { status: number }).status, 403, 'intent for a different invoice');
  assert.equal((r({ metadata: {} }) as { status: number }).status, 403, 'intent with no invoice metadata (e.g. a tip checkout)');
  assert.equal((r({ amount: 100 }) as { status: number }).status, 409, '$1 payment cannot pay a $162.50 invoice');
  assert.equal((r({ currency: 'eur' }) as { status: number }).status, 409);
  assert.equal((r({}, true) as { status: number }).status, 409, 'same payment reused on another invoice');
  assert.equal(sanitizeTipUsd('abc'), 0); assert.equal(sanitizeTipUsd(-5), 0); assert.equal(sanitizeTipUsd(1e9), 1000); assert.equal(sanitizeTipUsd(12.345), 12.35);
  assert.equal(subtotalUsd([{ label: 'x', amount: Number.NaN }, { label: 'y', amount: 5 }]), 5);
});

test('api utils', () => {
  assert.equal(honeypotTripped({ website: 'http://spam' }), true);
  assert.equal(honeypotTripped({ website: '  ' }), false);
  assert.equal(honeypotTripped({}), false);
  assert.equal(num('abc', 1, 5, 2), 2); assert.equal(num(99, 1, 5, 2), 5); assert.equal(num(Infinity, 1, 5, 2), 2);
  assert.equal(str(123), ''); assert.equal(str('  hi  ', 5), 'hi');
});
