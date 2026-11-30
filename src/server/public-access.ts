import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
export const SESSION_COOKIE = "__Host-cl-session";
type Env = Readonly<Record<string, string | undefined>>;
export function accessMode(env: Env = process.env): "public" | "local" {
  return env.DIRECTOR_PUBLIC_ORIGIN || env.VERCEL === "1" ? "public" : "local";
}
export function publicAccess(env: Env = process.env) {
  try {
    const origin = new URL(env.DIRECTOR_PUBLIC_ORIGIN ?? "");
    if (
      origin.protocol !== "https:" ||
      origin.port ||
      origin.username ||
      origin.password ||
      origin.search ||
      origin.hash ||
      origin.pathname !== "/" ||
      (env.DIRECTOR_SESSION_SECRET?.length ?? 0) < 32 ||
      env.DIRECTOR_STORE !== "upstash" ||
      env.VERCEL !== "1"
    )
      return null;
    const origins = [origin.origin];
    if (/^[a-z0-9-]+\.vercel\.app$/i.test(env.VERCEL_URL ?? ""))
      origins.push(`https://${env.VERCEL_URL}`);
    return {
      origin: origin.origin,
      origins,
      secret: env.DIRECTOR_SESSION_SECRET!,
    };
  } catch {
    return null;
  }
}
export function sameOrigin(request: Request, env: Env = process.env): boolean {
  try {
    const url = new URL(request.url),
      origin = request.headers.get("origin"),
      host = request.headers.get("host"),
      site = request.headers.get("sec-fetch-site");
    if (site && site !== "same-origin") return false;
    if (accessMode(env) === "public") {
      const config = publicAccess(env);
      if (!config) return false;
      return config.origins.some(
        (allowed) =>
          origin === allowed &&
          host === new URL(allowed).host &&
          url.origin === allowed,
      );
    }
    const incoming = new URL(`${url.protocol}//${host}`);
    return (
      ["localhost", "127.0.0.1", "[::1]"].includes(incoming.hostname) &&
      origin === incoming.origin
    );
  } catch {
    return false;
  }
}
const hmac = (secret: string, value: string) =>
  createHmac("sha256", secret).update(value).digest("base64url");
export function mintSession(secret: string, now = Date.now()) {
  const id = randomUUID(),
    expiry = Math.floor(now / 1000) + 86400,
    payload = `${id}.${expiry}`;
  return { id, token: `${payload}.${hmac(secret, payload)}` };
}
export function readSession(
  request: Request,
  secret: string,
  now = Date.now(),
): string | null {
  const raw = (request.headers.get("cookie") ?? "")
    .split(";")
    .map((s) => s.trim())
    .find((s) => s.startsWith(`${SESSION_COOKIE}=`))
    ?.slice(SESSION_COOKIE.length + 1);
  if (!raw || raw.length > 200) return null;
  const match = /^([a-f0-9-]{36})\.(\d{10})\.([A-Za-z0-9_-]{43})$/.exec(raw);
  if (!match) return null;
  const expiry = Number(match[2]),
    seconds = Math.floor(now / 1000);
  if (expiry <= seconds || expiry > seconds + 86400) return null;
  const expected = hmac(secret, `${match[1]}.${match[2]}`),
    supplied = match[3];
  if (!timingSafeEqual(Buffer.from(expected), Buffer.from(supplied)))
    return null;
  return match[1];
}
export function privateVisitor(
  request: Request,
  secret: string,
  session: string,
) {
  // Vercel overwrites this platform header; never trust an arbitrary custom client header.
  const ip = request.headers
    .get("x-vercel-forwarded-for")
    ?.split(",")[0]
    ?.trim();
  if (!ip || ip.length > 64 || !/^[a-fA-F0-9:.]+$/.test(ip)) return null;
  return {
    ip: createHmac("sha256", secret).update(`ip:${ip}`).digest("hex"),
    session: createHmac("sha256", secret)
      .update(`session:${session}`)
      .digest("hex"),
  };
}
