// Twilio webhook signature validation using Web Crypto only — runs on Node
// and edge. Same algorithm as Twilio's official helper: sort POST params,
// append "key+value" to the full URL, HMAC-SHA1 with the auth token, compare
// base64 against X-Twilio-Signature.
const encoder = new TextEncoder();

function toBase64(bytes: ArrayBuffer): string {
  const arr = new Uint8Array(bytes);
  let binary = "";
  for (let i = 0; i < arr.length; i += 0x8000) {
    binary += String.fromCharCode(...arr.subarray(i, i + 0x8000));
  }
  // btoa exists on all supported runtimes (Node 16+, workers, browsers).
  return btoa(binary);
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function computeTwilioSignature(
  url: string,
  params: Record<string, string>,
  authToken: string
): Promise<string> {
  const data =
    url +
    Object.keys(params)
      .sort()
      .map((k) => k + params[k])
      .join("");
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(authToken),
    { name: "HMAC", hash: "SHA-1" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(data));
  return toBase64(signature);
}

export async function isValidTwilioSignature(
  url: string,
  params: Record<string, string>,
  signature: string | null,
  authToken: string | undefined
): Promise<boolean> {
  // No token configured → local/dev mode, skip validation so testing works.
  if (!authToken) return true;
  if (!signature) return false;
  const expected = await computeTwilioSignature(url, params, authToken);
  return timingSafeEqual(expected, signature);
}

// Route helper: validate a Twilio webhook from its request + parsed form.
export async function validateTwilioWebhook(
  req: { headers: Headers; nextUrl: { pathname: string; search: string } },
  form: FormData
): Promise<boolean> {
  const signature = req.headers.get("x-twilio-signature");
  const url = `${process.env.NEXT_PUBLIC_APP_URL ?? ""}${req.nextUrl.pathname}${req.nextUrl.search}`;
  const params: Record<string, string> = {};
  form.forEach((value, key) => {
    params[key] = String(value);
  });
  return isValidTwilioSignature(url, params, signature, process.env.TWILIO_AUTH_TOKEN);
}
