// Admin session auth using Web Crypto only (runs on Node and edge).
// Login with ADMIN_PASSWORD sets a signed, httpOnly cookie; API routes and
// middleware verify it. No tokens in URLs.
const COOKIE_NAME = "cast_admin";
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

const encoder = new TextEncoder();

function toHex(bytes: ArrayBuffer): string {
  return [...new Uint8Array(bytes)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function hmac(message: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  return toHex(await crypto.subtle.sign("HMAC", key, encoder.encode(message)));
}

export function sessionCookieName(): string {
  return COOKIE_NAME;
}

export function isAuthConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD && process.env.SESSION_SECRET);
}

// Creates a signed session value. When auth is not configured (local dev
// without env), returns null and protected routes stay open.
export async function createSession(): Promise<string | null> {
  const secret = process.env.SESSION_SECRET;
  if (!secret || !process.env.ADMIN_PASSWORD) return null;
  const exp = String(Date.now() + SESSION_TTL_MS);
  const sig = await hmac(`cast-admin:${exp}`, secret);
  return `${exp}.${sig}`;
}

export async function verifySession(value: string | undefined | null): Promise<boolean> {
  const secret = process.env.SESSION_SECRET;
  if (!secret || !process.env.ADMIN_PASSWORD) return true; // open local dev
  if (!value) return false;
  const [exp, sig] = value.split(".");
  if (!exp || !sig || !/^\d+$/.test(exp)) return false;
  if (Number(exp) < Date.now()) return false;
  const expected = await hmac(`cast-admin:${exp}`, secret);
  return timingSafeEqual(expected, sig);
}

export function checkPassword(password: string): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;
  return timingSafeEqual(password, expected);
}

export async function requestIsAdmin(req: { cookies: { get(name: string): { value: string } | undefined } }): Promise<boolean> {
  return verifySession(req.cookies.get(COOKIE_NAME)?.value);
}
