/**
 * Booking dates/times are entered as New York local time ("2026-11-10" + "14:30"), but servers
 * (Vercel) run in UTC. `new Date('2026-11-10T14:30')` would therefore be read as 14:30 UTC —
 * 4–5 hours off — and wrongly flag normal bookings as "last-minute".
 */
const NYC = 'America/New_York';

function offsetMinutes(utcMs: number): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: NYC,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(new Date(utcMs));
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const asUtc = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'), get('second'));
  return Math.round((asUtc - utcMs) / 60_000);
}

/** Interpret `YYYY-MM-DD` + `HH:MM` as New York local time. Returns null when it cannot be parsed. */
export function parseNycLocal(date: string, time: string): Date | null {
  const d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date.trim());
  const t = /^(\d{1,2}):(\d{2})/.exec(time.trim());
  if (!d || !t) return null;
  const guess = Date.UTC(Number(d[1]), Number(d[2]) - 1, Number(d[3]), Number(t[1]), Number(t[2]));
  if (Number.isNaN(guess)) return null;
  let result = guess - offsetMinutes(guess) * 60_000;
  // Re-check around daylight-saving transitions.
  result = guess - offsetMinutes(result) * 60_000;
  return new Date(result);
}

/** True when the NYC-local pickup is in the past or less than `hours` from now. */
export function isWithinHours(date: string, time: string, hours: number): boolean {
  const pickup = parseNycLocal(date, time);
  if (!pickup) return false;
  return pickup.getTime() < Date.now() + hours * 3_600_000;
}
