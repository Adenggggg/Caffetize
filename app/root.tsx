import { useEffect } from "react";
import {
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  isRouteErrorResponse,
  Link,
  useLocation,
} from "react-router";
import type { Route } from "./+types/root";
import { SiteHeader } from "~/components/site-header";
import { SiteFooter } from "~/components/site-footer";
import { AdminHeader } from "~/components/admin-header";
import { Toaster } from "~/components/toaster";
import { Button } from "~/components/ui/button";
import { useCart } from "~/lib/cart";
import "./app.css";

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#FAFAF9" />
        <title>Caffetize — Artisan Coffee</title>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <Meta />
        <Links />
      </head>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-espresso focus:px-4 focus:py-2 focus:text-cream"
        >
          Skip to content
        </a>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  const isAdmin = /^\/admin(\/|$)/.test(useLocation().pathname);

  useEffect(() => {
    // Cart is persisted to localStorage; load it after hydration to avoid SSR mismatches.
    useCart.persist.rehydrate();
  }, []);

  return (
    <div className="flex min-h-screen flex-col">
      {isAdmin ? <AdminHeader /> : <SiteHeader />}
      <main id="main" className={isAdmin ? "flex-1 bg-muted/40" : "flex-1"}>
        {children}
      </main>
      {!isAdmin && <SiteFooter />}
      <Toaster />
    </div>
  );
}

export default function App() {
  return (
    <Shell>
      <Outlet />
    </Shell>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const message = isRouteErrorResponse(error)
    ? `${error.status} — ${error.statusText || "Something went wrong"}`
    : "Something went wrong on our end.";
  return (
    <Shell>
      <div className="flex flex-col items-center justify-center gap-4 px-6 py-28 text-center">
        <h1 className="font-display text-3xl font-semibold">Oops, a spill.</h1>
        <p className="text-muted-foreground">{message}</p>
        <Button asChild>
          <Link to="/">Back to home</Link>
        </Button>
      </div>
    </Shell>
  );
}
