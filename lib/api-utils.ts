import { NextResponse } from 'next/server';

/**
 * Parse a request body as a JSON *object*. Returns null for invalid JSON, `null`,
 * arrays and primitives — so routes can answer 400 instead of crashing with a 500
 * when someone posts `null` or `[]`.
 */
export async function readJsonObject(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const body: unknown = await request.json();
    if (body && typeof body === 'object' && !Array.isArray(body)) {
      return body as Record<string, unknown>;
    }
    return null;
  } catch {
    return null;
  }
}

export function invalidJson(): NextResponse {
  return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
}

/** Trim + length-cap a string field; anything that is not a string becomes ''. */
export function str(v: unknown, max = 500): string {
  if (typeof v !== 'string') return '';
  return v.trim().slice(0, max);
}

/** Finite number clamped to [min, max]; falls back to `def` for NaN / non-numeric input. */
export function num(v: unknown, min: number, max: number, def: number): number {
  const n = typeof v === 'number' ? v : parseFloat(String(v));
  if (!Number.isFinite(n)) return def;
  return Math.min(max, Math.max(min, n));
}

/**
 * Honeypot check for public forms. The forms render a visually-hidden `website` input that real
 * visitors never fill in; form-filling bots do. Callers should answer with a fake success.
 */
export function honeypotTripped(body: Record<string, unknown>): boolean {
  return typeof body.website === 'string' && body.website.trim() !== '';
}
