import { Form, data, redirect, useNavigation } from "react-router";
import { Coffee, Lock } from "lucide-react";
import type { Route } from "./+types/admin.login";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { adminConfigured, checkPin, isStaff, signIn } from "~/lib/admin-auth.server";

export function meta() {
  return [{ title: "Staff sign in — Caffetize" }, { name: "robots", content: "noindex" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  if (await isStaff(request)) throw redirect("/admin");
  return { configured: adminConfigured };
}

export async function action({ request }: Route.ActionArgs) {
  const form = await request.formData();
  const pin = String(form.get("pin") ?? "");
  const next = new URL(request.url).searchParams.get("next") ?? "/admin";
  if (!checkPin(pin)) {
    return data({ error: "That PIN didn't match. Try again." }, { status: 401 });
  }
  return signIn(request, next);
}

export default function AdminLogin({ loaderData, actionData }: Route.ComponentProps) {
  const busy = useNavigation().state !== "idle";

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-16">
      <div className="w-full max-w-sm rounded-3xl border border-border bg-white p-8 shadow-sm">
        <div className="mb-6 flex flex-col items-center text-center">
          <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-caramel-light text-caramel-dark">
            <Coffee className="h-6 w-6" aria-hidden />
          </span>
          <h1 className="font-display text-2xl font-semibold">Staff sign in</h1>
          <p className="mt-1 text-sm text-muted-foreground">Enter the counter PIN to view orders.</p>
        </div>

        {!loaderData.configured ? (
          <p className="rounded-2xl bg-butter-light px-4 py-3 text-sm">
            The staff dashboard is locked. Set <code>ADMIN_PIN</code> and <code>SESSION_SECRET</code> on the
            server to enable it.
          </p>
        ) : (
          <Form method="post" className="space-y-4">
            <label htmlFor="pin" className="block text-sm font-semibold">
              PIN
            </label>
            <Input
              id="pin"
              name="pin"
              type="password"
              inputMode="numeric"
              autoComplete="current-password"
              autoFocus
              required
              aria-invalid={Boolean(actionData?.error)}
              aria-describedby={actionData?.error ? "pin-error" : undefined}
            />
            {actionData?.error && (
              <p id="pin-error" className="text-sm text-red-700">
                {actionData.error}
              </p>
            )}
            <Button type="submit" variant="dark" className="w-full" disabled={busy}>
              <Lock className="h-4 w-4" aria-hidden /> {busy ? "Signing in…" : "Sign in"}
            </Button>
          </Form>
        )}
      </div>
    </div>
  );
}
