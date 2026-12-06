export const SESSION_COOKIE_NAME = "crochet_session";

// Primary owner email (always allowed)
const DEFAULT_ALLOWED_EMAILS = ["asdasdasdasda2da2da2dadada3d3a@gmail.com"];

export function isAuthEnabled(): boolean {
  if (process.env.AUTH_REQUIRED === "false") return false;
  return Boolean(
    process.env.AUTH_REQUIRED === "true" ||
      (process.env.GOOGLE_CLIENT_ID?.trim() &&
        process.env.GOOGLE_CLIENT_SECRET?.trim())
  );
}

export function isGoogleOAuthConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID?.trim() &&
      process.env.GOOGLE_CLIENT_SECRET?.trim()
  );
}

export function isEmailAllowed(email: string | null | undefined): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  const envList = (process.env.ALLOWED_EMAILS || "")
    .split(",")
    .map((e) => e.trim().replace(/^["']|["']$/g, "").toLowerCase())
    .filter(Boolean);

  // If ALLOWED_EMAILS="*" allow any Google account; otherwise strictly whitelist
  if (envList.includes("*")) return true;
  const allowed = new Set([...DEFAULT_ALLOWED_EMAILS, ...envList]);
  return allowed.has(normalized);
}

function getSecretString(): string {
  return (
    process.env.APP_SECRET_KEY?.trim() ||
    "crochet-inventory-fallback-secret-change-in-prod"
  );
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(str: string): Uint8Array {
  const padded = str.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((str.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function getHmacKey(): Promise<CryptoKey> {
  const enc = new TextEncoder();
  return crypto.subtle.importKey(
    "raw",
    enc.encode(getSecretString()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

export interface SessionData {
  email: string;
  name: string;
  exp: number;
}

export async function signSessionToken(
  email: string,
  name: string,
  ttlDays = 30
): Promise<string> {
  const payload: SessionData = {
    email,
    name,
    exp: Date.now() + ttlDays * 24 * 60 * 60 * 1000,
  };
  const bodyBytes = new TextEncoder().encode(JSON.stringify(payload));
  const bodyB64 = toBase64Url(bodyBytes);
  const key = await getHmacKey();
  const sigBuf = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(bodyB64)
  );
  const sigB64 = toBase64Url(new Uint8Array(sigBuf));
  return `${bodyB64}.${sigB64}`;
}

export async function verifySessionToken(
  token: string | undefined
): Promise<SessionData | null> {
  if (!token) return null;
  try {
    const parts = token.split(".");
    if (parts.length !== 2) return null;
    const [bodyB64, sigB64] = parts;
    const key = await getHmacKey();
    const sigBytes = fromBase64Url(sigB64);
    const valid = await crypto.subtle.verify(
      "HMAC",
      key,
      sigBytes.buffer as ArrayBuffer,
      new TextEncoder().encode(bodyB64)
    );
    if (!valid) return null;
    const jsonStr = new TextDecoder().decode(fromBase64Url(bodyB64));
    const parsed = JSON.parse(jsonStr) as SessionData;
    if (!parsed.email || typeof parsed.exp !== "number") return null;
    if (Date.now() > parsed.exp) return null;
    if (!isEmailAllowed(parsed.email)) return null;
    return parsed;
  } catch {
    return null;
  }
}
