import { createCookieSessionStorage, redirect } from "react-router";
import { timingSafeEqual } from "node:crypto";

const isProd = process.env.NODE_ENV === "production";

/**
 * Staff sign in with a shared PIN from the ADMIN_PIN env var.
 * In development a default PIN of "1234" is used so the dashboard works out of the box;
 * in production the dashboard stays locked until ADMIN_PIN is set.
 */
const ADMIN_PIN = process.env.ADMIN_PIN ?? (isProd ? undefined : "1234");

const sessionSecret = process.env.SESSION_SECRET ?? (isProd ? undefined : "dev-only-caffetize-secret");
if (isProd && !sessionSecret) {
  console.warn("[admin] SESSION_SECRET is not set — staff sign-in is disabled.");
}

const storage = createCookieSessionStorage<{ staff: boolean }>({
  cookie: {
    name: "__caffetize_staff",
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: isProd,
    secrets: [sessionSecret ?? "unset"],
    maxAge: 60 * 60 * 12, // one shift
  },
});

export const adminConfigured = Boolean(ADMIN_PIN && sessionSecret);

export function checkPin(pin: string) {
  if (!adminConfigured || !ADMIN_PIN) return false;
  const a = Buffer.from(pin);
  const b = Buffer.from(ADMIN_PIN);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function isStaff(request: Request) {
  if (!adminConfigured) return false;
  const session = await storage.getSession(request.headers.get("Cookie"));
  return session.get("staff") === true;
}

/** Use in admin loaders/actions: redirects to the sign-in page when not signed in. */
export async function requireStaff(request: Request) {
  if (!(await isStaff(request))) {
    const url = new URL(request.url);
    throw redirect(`/admin/login?next=${encodeURIComponent(url.pathname + url.search)}`);
  }
}

export async function signIn(request: Request, next: string) {
  const session = await storage.getSession(request.headers.get("Cookie"));
  session.set("staff", true);
  return redirect(safeNext(next), {
    headers: { "Set-Cookie": await storage.commitSession(session) },
  });
}

export async function signOut(request: Request) {
  const session = await storage.getSession(request.headers.get("Cookie"));
  return redirect("/admin/login", {
    headers: { "Set-Cookie": await storage.destroySession(session) },
  });
}

/** Only allow redirects back into the admin area. */
function safeNext(next: string) {
  return next.startsWith("/admin") && !next.startsWith("//") ? next : "/admin";
}
