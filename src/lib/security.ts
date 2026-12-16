import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

const attempts = new Map<string, number[]>();

const FORM_TOKEN_MAX_AGE_MS = 30 * 60_000;
const FORM_TOKEN_MIN_AGE_MS = 2_000;

export function createFormTimeToken() {
  const secret = process.env.FORM_TOKEN_SECRET;
  if (!secret || secret.length < 32) return null;
  const timestamp = Date.now().toString(36);
  const nonce = randomBytes(16).toString("hex");
  const payload = `${timestamp}.${nonce}`;
  const signature = createHmac("sha256", secret).update(payload).digest("hex");
  return `${payload}.${signature}`;
}

export function verifyFormTimeToken(token: string) {
  const secret = process.env.FORM_TOKEN_SECRET;
  if (!secret || secret.length < 32) return false;
  const parts = token.split(".");
  if (parts.length !== 3 || !/^[a-z0-9]+$/.test(parts[0]) || !/^[a-f0-9]{32}$/.test(parts[1]) || !/^[a-f0-9]{64}$/.test(parts[2])) return false;
  const issuedAt = Number.parseInt(parts[0], 36);
  const age = Date.now() - issuedAt;
  if (!Number.isFinite(issuedAt) || age < FORM_TOKEN_MIN_AGE_MS || age > FORM_TOKEN_MAX_AGE_MS) return false;
  const payload = `${parts[0]}.${parts[1]}`;
  const expected = createHmac("sha256", secret).update(payload).digest();
  const received = Buffer.from(parts[2], "hex");
  return received.length === expected.length && timingSafeEqual(received, expected);
}

export function requestIp(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const real = request.headers.get("x-real-ip")?.trim();
  return forwarded || real || "unknown";
}

export function allowRateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const recent = (attempts.get(key) ?? []).filter((stamp) => now - stamp < windowMs);
  if (recent.length >= limit) {
    attempts.set(key, recent);
    return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil((windowMs - (now - recent[0])) / 1000)) };
  }
  recent.push(now);
  attempts.set(key, recent);
  if (attempts.size > 10_000) {
    for (const [entry, values] of attempts) if (!values.some((stamp) => now - stamp < windowMs)) attempts.delete(entry);
  }
  return { allowed: true, retryAfterSeconds: 0 };
}

export function containsHeaderInjection(value: string) {
  return /[\r\n\u0000]/.test(value);
}

export function htmlEscape(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);
}

export async function verifyTurnstile(token: string, ip: string) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret || !token) return false;
  try {
    const body = new URLSearchParams({ secret, response: token, remoteip: ip });
    const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body, cache: "no-store" });
    if (!response.ok) return false;
    const result = await response.json() as { success?: boolean; hostname?: string };
    const expectedHost = process.env.TURNSTILE_EXPECTED_HOSTNAME;
    return result.success === true && (!expectedHost || result.hostname === expectedHost);
  } catch {
    return false;
  }
}

export function isLiveEmailConfigured() {
  return Boolean(
    process.env.SMTP_HOST && process.env.SMTP_PORT && process.env.SMTP_USER && process.env.SMTP_PASSWORD && process.env.SMTP_FROM && process.env.TURNSTILE_SECRET_KEY && process.env.FORM_TOKEN_SECRET && process.env.FORM_TOKEN_SECRET.length >= 32,
  );
}

export function safeEmailAddress(value: string) {
  if (containsHeaderInjection(value)) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function safePageUrl(value: string) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.toString().slice(0, 2048) : "";
  } catch {
    return "";
  }
}
