import { jsx, jsxs, Fragment } from "react/jsx-runtime";
import { PassThrough } from "node:stream";
import { createReadableStreamFromReadable } from "@react-router/node";
import { ServerRouter, useLocation, Link, UNSAFE_withComponentProps, Outlet, UNSAFE_withErrorBoundaryProps, isRouteErrorResponse, Meta, Links, ScrollRestoration, Scripts, useSearchParams, useNavigate } from "react-router";
import { isbot } from "isbot";
import { renderToPipeableStream } from "react-dom/server";
import * as React from "react";
import { useState, useEffect, useMemo } from "react";
import { Coffee, ShoppingBag, X, Menu, Instagram, Facebook, Mail, MapPin, Clock, Phone, Check, CheckCircle2, Snowflake, Flame, Plus, SlidersHorizontal, Star, ArrowRight, Leaf, Gift, Search, SearchX, Trash2, Minus, ChevronLeft, ChevronRight, Smartphone, Wallet, CreditCard, Store } from "lucide-react";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
const streamTimeout = 5e3;
function handleRequest(request, responseStatusCode, responseHeaders, routerContext, _loadContext) {
  return new Promise((resolve, reject) => {
    let shellRendered = false;
    const userAgent = request.headers.get("user-agent");
    const readyOption = userAgent && isbot(userAgent) || routerContext.isSpaMode ? "onAllReady" : "onShellReady";
    const { pipe, abort } = renderToPipeableStream(
      /* @__PURE__ */ jsx(ServerRouter, { context: routerContext, url: request.url }),
      {
        [readyOption]() {
          shellRendered = true;
          const body = new PassThrough();
          const stream = createReadableStreamFromReadable(body);
          responseHeaders.set("Content-Type", "text/html");
          resolve(
            new Response(stream, {
              headers: responseHeaders,
              status: responseStatusCode
            })
          );
          pipe(body);
        },
        onShellError(error) {
          reject(error);
        },
        onError(error) {
          responseStatusCode = 500;
          if (shellRendered) {
            console.error(error);
          }
        }
      }
    );
    setTimeout(abort, streamTimeout + 1e3);
  });
}
const entryServer = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: handleRequest,
  streamTimeout
}, Symbol.toStringTag, { value: "Module" }));
const VAT_RATE = 0.12;
const useCart = create()(
  persist(
    (set) => ({
      lines: [],
      add: (line, qty = 1) => set((s) => {
        const id = `${line.slug}|${line.options}`;
        const existing = s.lines.find((l) => l.id === id);
        if (existing) {
          return {
            lines: s.lines.map((l) => l.id === id ? { ...l, qty: l.qty + qty } : l)
          };
        }
        return { lines: [...s.lines, { ...line, id, qty }] };
      }),
      setQty: (id, qty) => set((s) => ({
        lines: qty <= 0 ? s.lines.filter((l) => l.id !== id) : s.lines.map((l) => l.id === id ? { ...l, qty } : l)
      })),
      remove: (id) => set((s) => ({ lines: s.lines.filter((l) => l.id !== id) })),
      clear: () => set({ lines: [] })
    }),
    {
      name: "caffetize-cart-php",
      storage: createJSONStorage(() => localStorage),
      // Rehydrated on the client after mount (see root.tsx) to avoid SSR mismatches.
      skipHydration: true
    }
  )
);
const cartCount = (s) => s.lines.reduce((n, l) => n + l.qty, 0);
const cartSubtotal = (s) => s.lines.reduce((n, l) => n + l.unitPrice * l.qty, 0);
function cn(...inputs) {
  return twMerge(clsx(inputs));
}
const NAV = [
  { label: "Home", href: "/" },
  { label: "Menu", href: "/menu" },
  { label: "Our Story", href: "/#story" },
  { label: "Visit", href: "/#visit" }
];
function isActive(href, pathname, hash) {
  const [path, h] = href.split("#");
  if (h) return pathname === path && hash === `#${h}`;
  if (path === "/") return pathname === "/" && !hash;
  return pathname.startsWith(path);
}
function SiteHeader() {
  const { pathname, hash } = useLocation();
  const count = useCart(cartCount);
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname, hash]);
  return /* @__PURE__ */ jsxs("header", { className: "sticky top-0 z-40 border-b border-border bg-cream/75 backdrop-blur-xl", children: [
    /* @__PURE__ */ jsxs("div", { className: "mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6", children: [
      /* @__PURE__ */ jsxs(Link, { to: "/", className: "flex items-center gap-2.5 text-lg font-semibold tracking-tight", children: [
        /* @__PURE__ */ jsx("span", { className: "flex h-8 w-8 items-center justify-center rounded-lg bg-caramel text-white", children: /* @__PURE__ */ jsx(Coffee, { className: "h-4 w-4", "aria-hidden": true }) }),
        "Caffetize"
      ] }),
      /* @__PURE__ */ jsx("nav", { className: "hidden md:flex items-center gap-1 text-sm font-medium", "aria-label": "Main", children: NAV.map((item) => {
        const active = isActive(item.href, pathname, hash);
        return /* @__PURE__ */ jsx(
          Link,
          {
            to: item.href,
            "aria-current": active ? "page" : void 0,
            className: cn(
              "rounded-full px-4 py-2 transition-colors",
              active ? "bg-caramel-light text-caramel-dark" : "text-espresso/75 hover:bg-muted hover:text-ink"
            ),
            children: item.label
          },
          item.href
        );
      }) }),
      /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
        /* @__PURE__ */ jsxs(
          Link,
          {
            to: "/checkout",
            className: "relative flex items-center gap-2 rounded-full bg-espresso px-4 h-10 text-sm font-semibold text-cream transition-colors hover:bg-ink",
            "aria-label": `View order, ${count} ${count === 1 ? "item" : "items"}`,
            children: [
              /* @__PURE__ */ jsx(ShoppingBag, { className: "h-4 w-4", "aria-hidden": true }),
              /* @__PURE__ */ jsx("span", { className: "hidden sm:inline", children: "Order" }),
              /* @__PURE__ */ jsx(
                "span",
                {
                  className: cn(
                    "flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold tabular-nums",
                    count > 0 ? "bg-butter text-ink" : "bg-white/15 text-cream/80"
                  ),
                  children: count
                }
              )
            ]
          }
        ),
        /* @__PURE__ */ jsx(
          "button",
          {
            className: "md:hidden flex h-10 w-10 items-center justify-center rounded-full hover:bg-muted",
            onClick: () => setOpen((o) => !o),
            "aria-expanded": open,
            "aria-controls": "mobile-nav",
            "aria-label": open ? "Close menu" : "Open menu",
            children: open ? /* @__PURE__ */ jsx(X, { className: "h-5 w-5" }) : /* @__PURE__ */ jsx(Menu, { className: "h-5 w-5" })
          }
        )
      ] })
    ] }),
    open && /* @__PURE__ */ jsx(
      "nav",
      {
        id: "mobile-nav",
        "aria-label": "Mobile",
        className: "md:hidden border-t border-border bg-cream px-4 pb-4 pt-2 animate-fade-up",
        children: NAV.map((item) => {
          const active = isActive(item.href, pathname, hash);
          return /* @__PURE__ */ jsx(
            Link,
            {
              to: item.href,
              "aria-current": active ? "page" : void 0,
              className: cn(
                "block rounded-xl px-4 py-3 text-base font-medium",
                active ? "bg-caramel-light text-caramel-dark" : "text-espresso hover:bg-muted"
              ),
              children: item.label
            },
            item.href
          );
        })
      }
    )
  ] });
}
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold transition-all active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-caramel-dark",
        dark: "bg-espresso text-cream hover:bg-ink",
        light: "bg-cream text-ink hover:bg-white shadow-sm",
        outline: "border border-input bg-white text-ink hover:border-caramel hover:text-caramel-dark hover:bg-caramel-light/40",
        soft: "bg-caramel-light text-caramel-dark hover:bg-caramel hover:text-white",
        ghost: "text-ink hover:bg-muted",
        link: "text-caramel-dark underline-offset-4 hover:underline px-0 h-auto"
      },
      size: {
        default: "h-11 px-5",
        sm: "h-9 px-4 text-xs",
        lg: "h-12 px-7 text-base",
        icon: "h-10 w-10",
        "icon-sm": "h-8 w-8"
      }
    },
    defaultVariants: {
      variant: "default",
      size: "default"
    }
  }
);
const Button = React.forwardRef(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return /* @__PURE__ */ jsx(
      Comp,
      {
        className: cn(buttonVariants({ variant, size, className })),
        ref,
        ...props
      }
    );
  }
);
Button.displayName = "Button";
const Input = React.forwardRef(
  ({ className, type, ...props }, ref) => /* @__PURE__ */ jsx(
    "input",
    {
      type,
      ref,
      className: cn(
        "flex h-11 w-full rounded-full border border-input bg-white px-4 py-2 text-sm text-ink transition-colors placeholder:text-taupe/80 hover:border-caramel/50 focus-visible:outline-none focus-visible:border-caramel focus-visible:ring-4 focus-visible:ring-caramel/15 disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:border-red-600 aria-[invalid=true]:ring-red-600/15",
        className
      ),
      ...props
    }
  )
);
Input.displayName = "Input";
function Newsletter() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle");
  const submit = (e) => {
    e.preventDefault();
    setStatus(/^\S+@\S+\.\S+$/.test(email) ? "done" : "error");
  };
  if (status === "done") {
    return /* @__PURE__ */ jsxs("p", { className: "flex items-center gap-2 rounded-2xl bg-sage-light px-4 py-3 text-sm font-medium text-sage", children: [
      /* @__PURE__ */ jsx(Check, { className: "h-4 w-4" }),
      " You're in! Watch your inbox for brew club perks."
    ] });
  }
  return /* @__PURE__ */ jsxs("form", { onSubmit: submit, noValidate: true, children: [
    /* @__PURE__ */ jsx("label", { htmlFor: "newsletter", className: "sr-only", children: "Email address" }),
    /* @__PURE__ */ jsxs("div", { className: "flex gap-2", children: [
      /* @__PURE__ */ jsx(
        Input,
        {
          id: "newsletter",
          type: "email",
          placeholder: "you@example.com",
          value: email,
          onChange: (e) => {
            setEmail(e.target.value);
            if (status === "error") setStatus("idle");
          },
          "aria-invalid": status === "error",
          "aria-describedby": status === "error" ? "newsletter-error" : void 0,
          className: "bg-white/10 border-white/20 text-cream placeholder:text-cream/50 hover:border-white/40"
        }
      ),
      /* @__PURE__ */ jsx(Button, { type: "submit", variant: "light", className: "bg-butter hover:bg-white", children: "Join" })
    ] }),
    status === "error" && /* @__PURE__ */ jsx("p", { id: "newsletter-error", className: "mt-2 text-xs text-butter", children: "Please enter a valid email address." })
  ] });
}
function SiteFooter() {
  return /* @__PURE__ */ jsxs("footer", { id: "visit", className: "bg-espresso text-cream", children: [
    /* @__PURE__ */ jsxs("div", { className: "mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.2fr_1fr_1fr]", children: [
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsxs(Link, { to: "/", className: "mb-4 flex items-center gap-2.5 font-display text-xl font-semibold", children: [
          /* @__PURE__ */ jsx("span", { className: "flex h-9 w-9 items-center justify-center rounded-xl bg-caramel text-white", children: /* @__PURE__ */ jsx(Coffee, { className: "h-5 w-5", "aria-hidden": true }) }),
          "Caffetize"
        ] }),
        /* @__PURE__ */ jsx("p", { className: "mb-5 max-w-xs text-sm leading-relaxed text-cream/70", children: "Small-batch coffee, roasted with care and served without the rush." }),
        /* @__PURE__ */ jsx("div", { className: "flex gap-2", children: [
          { Icon: Instagram, label: "Instagram" },
          { Icon: Facebook, label: "Facebook" },
          { Icon: Mail, label: "Email us" }
        ].map(({ Icon, label }) => /* @__PURE__ */ jsx(
          "a",
          {
            href: "#",
            "aria-label": label,
            className: "flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-cream/80 transition-colors hover:bg-caramel hover:text-white",
            children: /* @__PURE__ */ jsx(Icon, { className: "h-4 w-4" })
          },
          label
        )) })
      ] }),
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("h3", { className: "mb-4 font-display text-lg", children: "Visit us" }),
        /* @__PURE__ */ jsxs("ul", { className: "space-y-3 text-sm text-cream/75", children: [
          /* @__PURE__ */ jsxs("li", { className: "flex gap-3", children: [
            /* @__PURE__ */ jsx(MapPin, { className: "mt-0.5 h-4 w-4 shrink-0 text-butter", "aria-hidden": true }),
            "88 Maginhawa St., Teachers Village, Quezon City"
          ] }),
          /* @__PURE__ */ jsxs("li", { className: "flex gap-3", children: [
            /* @__PURE__ */ jsx(Clock, { className: "mt-0.5 h-4 w-4 shrink-0 text-butter", "aria-hidden": true }),
            /* @__PURE__ */ jsxs("span", { children: [
              "Mon – Fri · 7am – 8pm",
              /* @__PURE__ */ jsx("br", {}),
              "Sat – Sun · 8am – 9pm"
            ] })
          ] }),
          /* @__PURE__ */ jsxs("li", { className: "flex gap-3", children: [
            /* @__PURE__ */ jsx(Phone, { className: "mt-0.5 h-4 w-4 shrink-0 text-butter", "aria-hidden": true }),
            "0917 123 4567"
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("h3", { className: "mb-2 font-display text-lg", children: "Brew club" }),
        /* @__PURE__ */ jsx("p", { className: "mb-4 text-sm text-cream/70", children: "New roasts, members-only beans, and a free drink on your birthday." }),
        /* @__PURE__ */ jsx(Newsletter, {})
      ] })
    ] }),
    /* @__PURE__ */ jsx("div", { className: "border-t border-white/10", children: /* @__PURE__ */ jsxs("p", { className: "mx-auto max-w-6xl px-4 py-6 text-center text-xs text-cream/50 sm:px-6", children: [
      "© ",
      (/* @__PURE__ */ new Date()).getFullYear(),
      " Caffetize Artisan Coffee. All rights reserved."
    ] }) })
  ] });
}
let nextId = 1;
const useToast = create()((set, get) => ({
  toasts: [],
  show: (t) => {
    const id = nextId++;
    set((s) => ({ toasts: [...s.toasts.slice(-2), { ...t, id }] }));
    setTimeout(() => get().dismiss(id), 3500);
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }))
}));
const toast = (t) => useToast.getState().show(t);
function Toaster() {
  const { toasts, dismiss } = useToast();
  return /* @__PURE__ */ jsx(
    "div",
    {
      "aria-live": "polite",
      className: "pointer-events-none fixed inset-x-4 bottom-24 z-50 flex flex-col items-center gap-2 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:items-end",
      children: toasts.map((t) => /* @__PURE__ */ jsxs(
        "div",
        {
          role: "status",
          className: "pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl bg-espresso px-4 py-3.5 text-cream shadow-xl shadow-espresso/30 animate-toast-in",
          children: [
            /* @__PURE__ */ jsx(CheckCircle2, { className: "mt-0.5 w-5 h-5 shrink-0 text-butter", "aria-hidden": true }),
            /* @__PURE__ */ jsxs("div", { className: "flex-1 min-w-0", children: [
              /* @__PURE__ */ jsx("p", { className: "text-sm font-semibold", children: t.title }),
              t.description && /* @__PURE__ */ jsx("p", { className: "text-xs text-cream/70 truncate", children: t.description })
            ] }),
            t.action && /* @__PURE__ */ jsx(
              Link,
              {
                to: t.action.href,
                onClick: () => dismiss(t.id),
                className: "shrink-0 self-center rounded-full bg-butter px-3 py-1.5 text-xs font-bold text-ink hover:bg-white",
                children: t.action.label
              }
            ),
            /* @__PURE__ */ jsx(
              "button",
              {
                onClick: () => dismiss(t.id),
                className: "shrink-0 self-center rounded-full p-1 text-cream/60 hover:bg-white/10 hover:text-cream",
                "aria-label": "Dismiss notification",
                children: /* @__PURE__ */ jsx(X, { className: "w-4 h-4" })
              }
            )
          ]
        },
        t.id
      ))
    }
  );
}
function Layout({
  children
}) {
  return /* @__PURE__ */ jsxs("html", {
    lang: "en",
    children: [/* @__PURE__ */ jsxs("head", {
      children: [/* @__PURE__ */ jsx("meta", {
        charSet: "utf-8"
      }), /* @__PURE__ */ jsx("meta", {
        name: "viewport",
        content: "width=device-width, initial-scale=1"
      }), /* @__PURE__ */ jsx("meta", {
        name: "theme-color",
        content: "#FAFAF9"
      }), /* @__PURE__ */ jsx("title", {
        children: "Caffetize — Artisan Coffee"
      }), /* @__PURE__ */ jsx("link", {
        rel: "preconnect",
        href: "https://fonts.googleapis.com"
      }), /* @__PURE__ */ jsx("link", {
        rel: "preconnect",
        href: "https://fonts.gstatic.com",
        crossOrigin: "anonymous"
      }), /* @__PURE__ */ jsx("link", {
        href: "https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&display=swap",
        rel: "stylesheet"
      }), /* @__PURE__ */ jsx(Meta, {}), /* @__PURE__ */ jsx(Links, {})]
    }), /* @__PURE__ */ jsxs("body", {
      children: [/* @__PURE__ */ jsx("a", {
        href: "#main",
        className: "sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-espresso focus:px-4 focus:py-2 focus:text-cream",
        children: "Skip to content"
      }), children, /* @__PURE__ */ jsx(ScrollRestoration, {}), /* @__PURE__ */ jsx(Scripts, {})]
    })]
  });
}
function Shell({
  children
}) {
  useEffect(() => {
    useCart.persist.rehydrate();
  }, []);
  return /* @__PURE__ */ jsxs("div", {
    className: "flex min-h-screen flex-col",
    children: [/* @__PURE__ */ jsx(SiteHeader, {}), /* @__PURE__ */ jsx("main", {
      id: "main",
      className: "flex-1",
      children
    }), /* @__PURE__ */ jsx(SiteFooter, {}), /* @__PURE__ */ jsx(Toaster, {})]
  });
}
const root = UNSAFE_withComponentProps(function App() {
  return /* @__PURE__ */ jsx(Shell, {
    children: /* @__PURE__ */ jsx(Outlet, {})
  });
});
const ErrorBoundary = UNSAFE_withErrorBoundaryProps(function ErrorBoundary2({
  error
}) {
  const message = isRouteErrorResponse(error) ? `${error.status} — ${error.statusText || "Something went wrong"}` : "Something went wrong on our end.";
  return /* @__PURE__ */ jsx(Shell, {
    children: /* @__PURE__ */ jsxs("div", {
      className: "flex flex-col items-center justify-center gap-4 px-6 py-28 text-center",
      children: [/* @__PURE__ */ jsx("h1", {
        className: "font-display text-3xl font-semibold",
        children: "Oops, a spill."
      }), /* @__PURE__ */ jsx("p", {
        className: "text-muted-foreground",
        children: message
      }), /* @__PURE__ */ jsx(Button, {
        asChild: true,
        children: /* @__PURE__ */ jsx(Link, {
          to: "/",
          children: "Back to home"
        })
      })]
    })
  });
});
const route0 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  ErrorBoundary,
  Layout,
  default: root
}, Symbol.toStringTag, { value: "Module" }));
const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold",
  {
    variants: {
      variant: {
        default: "bg-muted text-espresso",
        accent: "bg-sage-light text-sage",
        caramel: "bg-caramel-light text-caramel-dark",
        butter: "bg-butter-light text-espresso",
        dark: "bg-espresso text-cream",
        glass: "bg-white/90 text-ink backdrop-blur shadow-sm"
      }
    },
    defaultVariants: { variant: "default" }
  }
);
function Badge({ className, variant, ...props }) {
  return /* @__PURE__ */ jsx("span", { className: cn(badgeVariants({ variant }), className), ...props });
}
function SmartImage({
  src,
  alt,
  className,
  imgClassName
}) {
  const [state, setState] = useState("loading");
  return /* @__PURE__ */ jsxs("div", { className: cn("relative overflow-hidden bg-latte/60", className), children: [
    state !== "ok" && /* @__PURE__ */ jsx("div", { className: "absolute inset-0 flex items-center justify-center text-espresso/30", children: /* @__PURE__ */ jsx(Coffee, { className: cn("w-8 h-8", state === "loading" && "animate-pulse"), "aria-hidden": true }) }),
    state !== "error" && /* @__PURE__ */ jsx(
      "img",
      {
        src,
        alt,
        loading: "lazy",
        onLoad: () => setState("ok"),
        onError: () => setState("error"),
        ref: (el) => {
          if ((el == null ? void 0 : el.complete) && el.naturalWidth > 0 && state === "loading") setState("ok");
        },
        className: cn(
          "relative w-full h-full object-cover transition-opacity duration-500",
          state === "ok" ? "opacity-100" : "opacity-0",
          imgClassName
        )
      }
    )
  ] });
}
const CATEGORIES = [
  {
    id: "espresso",
    label: "Espresso Bar",
    blurb: "The café favourites — Spanish latte, sea salt, ube — pulled on a local Arabica–Barako blend."
  },
  {
    id: "pinoy",
    label: "Kapeng Pinoy",
    blurb: "Proudly local beans from Batangas, Benguet and Sagada, brewed the way they deserve."
  },
  {
    id: "noncoffee",
    label: "Non-Coffee",
    blurb: "Thick tablea tsokolate, fresh salabat and creamy matcha for the non-coffee crowd."
  },
  {
    id: "merienda",
    label: "Merienda",
    blurb: "Freshly baked Filipino favourites, perfect with your kape."
  },
  {
    id: "beans",
    label: "Local Beans",
    blurb: "Take Philippine coffee home. Roasted weekly, ground fresh for your brew method."
  }
];
const DIETS = [
  { id: "oat", label: "Oat milk friendly" },
  { id: "decaf", label: "Decaf available" },
  { id: "vegan", label: "Vegan" }
];
const photo = (file) => `/images/menu/${encodeURIComponent(file)}`;
const IMG = {
  latte: "https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=900&q=80",
  beans: "https://images.unsplash.com/photo-1447933601403-0c6688de566e?w=900&q=80"
};
const CRAFT_IMG = IMG.beans;
const MENU = [
  /* ---------- Espresso Bar ---------- */
  {
    slug: "spanish-latte",
    name: "Spanish Latte",
    category: "espresso",
    kind: "drink",
    price: 165,
    tag: "Bestseller",
    temp: "Iced",
    diet: ["oat", "decaf"],
    desc: "Espresso, fresh milk and condensed milk over ice. Sweet, creamy, everyone's favourite.",
    long: "The drink that took over every café in Manila. A double shot of our house blend poured over fresh milk sweetened with condensed milk — rich, creamy, and just sweet enough.",
    img: photo("Spanish_Latte.jpg"),
    popular: true
  },
  {
    slug: "ube-latte",
    name: "Ube Latte",
    category: "espresso",
    kind: "drink",
    price: 180,
    tag: "Pinoy Twist",
    temp: "Iced",
    diet: ["oat", "decaf"],
    desc: "House-made ube halaya swirled into milk and espresso. Nutty, vanilla-sweet, very purple.",
    long: "We cook our ube halaya in-house every week and swirl it with fresh milk and a shot of espresso. Nutty, earthy and vanilla-sweet — a true Pinoy original.",
    img: photo("Ube_Latte.jpg"),
    popular: true
  },
  {
    slug: "sea-salt-latte",
    name: "Sea Salt Latte",
    category: "espresso",
    kind: "drink",
    price: 175,
    tag: "New",
    temp: "Iced",
    diet: ["decaf"],
    desc: "Iced latte crowned with a salty-sweet cream cap made with Pangasinan sea salt.",
    img: photo("SeaSalt_Latte.jpg")
  },
  {
    slug: "iced-caramel-macchiato",
    name: "Iced Caramel Macchiato",
    category: "espresso",
    kind: "drink",
    price: 175,
    temp: "Iced",
    diet: ["oat", "decaf"],
    desc: "Vanilla milk marked with espresso and finished with a buttery caramel drizzle.",
    img: photo("Caramel_Mac.jpg")
  },
  {
    slug: "cafe-latte",
    name: "Café Latte",
    category: "espresso",
    kind: "drink",
    price: 150,
    temp: "Hot",
    diet: ["oat", "decaf"],
    desc: "House espresso with silky steamed milk. Simple, balanced, always good.",
    img: IMG.latte
  },
  {
    slug: "americano",
    name: "Americano",
    category: "espresso",
    kind: "drink",
    price: 120,
    temp: "Hot",
    diet: ["vegan", "decaf"],
    desc: "Two shots of our Arabica–Barako blend topped with hot water. Clean and bold.",
    img: photo("Americano.jpg")
  },
  /* ---------- Kapeng Pinoy ---------- */
  {
    slug: "kapeng-barako",
    name: "Kapeng Barako",
    category: "pinoy",
    kind: "drink",
    price: 110,
    tag: "Batangas Liberica",
    temp: "Hot",
    diet: ["vegan"],
    desc: "Strong, bold and aromatic Liberica from Batangas, served with muscovado on the side.",
    long: "Barako is the pride of Batangas — a rare Liberica bean with a bold, smoky body and a fruity, almost langka-like aroma. Brewed strong, the way lolo likes it, with muscovado sugar on the side.",
    img: photo("Kapeng Barako.jpg"),
    popular: true
  },
  {
    slug: "benguet-pour-over",
    name: "Benguet Pour-Over",
    category: "pinoy",
    kind: "drink",
    price: 160,
    tag: "Single Origin",
    temp: "Hot",
    diet: ["vegan"],
    desc: "Highland Arabica from Atok, Benguet. Bright citrus, brown sugar and a clean finish.",
    img: photo("Benguet.jpg")
  },
  {
    slug: "sagada-cold-brew",
    name: "Sagada Cold Brew",
    category: "pinoy",
    kind: "drink",
    price: 150,
    tag: "Slow Steeped",
    temp: "Iced",
    diet: ["vegan"],
    desc: "Sagada Arabica steeped for 18 hours. Smooth and chocolatey with low acidity.",
    img: photo("Sagada.jpg")
  },
  {
    slug: "barako-muscovado-latte",
    name: "Barako Muscovado Latte",
    category: "pinoy",
    kind: "drink",
    price: 160,
    temp: "Hot",
    diet: ["oat"],
    desc: "Bold barako espresso with fresh milk and caramelly Negros muscovado.",
    img: photo("Muscovado.jpg")
  },
  /* ---------- Non-Coffee ---------- */
  {
    slug: "tablea-tsokolate",
    name: "Tablea Tsokolate",
    category: "noncoffee",
    kind: "drink",
    price: 140,
    tag: "Classic",
    temp: "Hot",
    diet: ["oat"],
    desc: "Thick, rich hot chocolate whisked from pure Batangas cacao tablea.",
    img: photo("Tablea.jpg"),
    popular: true
  },
  {
    slug: "matcha-latte",
    name: "Matcha Latte",
    category: "noncoffee",
    kind: "drink",
    price: 170,
    temp: "Iced",
    diet: ["oat", "vegan"],
    desc: "Ceremonial-grade matcha whisked with your choice of milk over ice.",
    img: photo("Matcha.jpg")
  },
  {
    slug: "salabat",
    name: "Salabat",
    category: "noncoffee",
    kind: "drink",
    price: 95,
    temp: "Hot",
    diet: ["vegan"],
    desc: "Fresh ginger tea with calamansi and muscovado. Warming and soothing.",
    img: photo("Salabat.jpg")
  },
  /* ---------- Merienda ---------- */
  {
    slug: "ensaymada",
    name: "Ensaymada",
    category: "merienda",
    kind: "food",
    price: 95,
    tag: "Fresh Today",
    diet: [],
    desc: "Soft, buttery brioche topped with sugar and grated queso de bola.",
    img: photo("Ensaymada.jpg"),
    popular: true
  },
  {
    slug: "ube-cheese-pandesal",
    name: "Ube Cheese Pandesal",
    category: "merienda",
    kind: "food",
    price: 60,
    diet: [],
    desc: "Fluffy ube pandesal with a gooey cheese centre. Best eaten warm.",
    img: photo("Ube Cheese Pandesal.jpg")
  },
  {
    slug: "banana-bread",
    name: "Saba Banana Bread",
    category: "merienda",
    kind: "food",
    price: 85,
    diet: [],
    desc: "Moist banana bread made with ripe saba and toasted walnuts.",
    img: photo("Banana_Bread.jpg")
  },
  /* ---------- Local Beans ---------- */
  {
    slug: "batangas-barako-beans",
    name: "Batangas Barako",
    category: "beans",
    kind: "beans",
    price: 450,
    tag: "250 g",
    diet: ["vegan"],
    desc: "Dark roast Liberica. Bold, smoky and fragrant — perfect for French press.",
    img: photo("Batangas_Barako.jpg")
  },
  {
    slug: "benguet-arabica-beans",
    name: "Benguet Arabica",
    category: "beans",
    kind: "beans",
    price: 550,
    tag: "250 g",
    diet: ["vegan"],
    desc: "Medium roast. Citrus, brown sugar and cocoa. Shines as a pour-over.",
    img: photo("Arabica.jpg")
  },
  {
    slug: "sagada-arabica-beans",
    name: "Sagada Arabica",
    category: "beans",
    kind: "beans",
    price: 580,
    tag: "250 g",
    diet: ["vegan"],
    desc: "Medium-dark roast from Mountain Province. Chocolatey, nutty and smooth.",
    img: photo("Arabica.jpg")
  }
];
function getItem(slug) {
  return MENU.find((i) => i.slug === slug);
}
const SIZES = [
  { label: "Small · 12 oz", extra: 0 },
  { label: "Medium · 16 oz", extra: 20 },
  { label: "Large · 22 oz", extra: 40 }
];
const MILKS = [
  { label: "Fresh", extra: 0 },
  { label: "Oat", extra: 40 },
  { label: "Almond", extra: 40 },
  { label: "Soy", extra: 30 },
  { label: "None", extra: 0 }
];
const SWEETNESS = ["None", "Less", "Regular", "Extra"];
const TEMPS = ["Warm", "Standard", "Extra hot"];
const ADDONS = [
  { label: "Extra espresso shot", extra: 40 },
  { label: "Sea salt cream", extra: 35 },
  { label: "Muscovado syrup", extra: 25 },
  { label: "Caramel drizzle", extra: 25 }
];
const GRINDS = ["Whole bean", "Espresso", "Pour-over", "French press"];
function formatPrice(n) {
  const whole = Math.abs(n - Math.round(n)) < 5e-3;
  return `₱${n.toLocaleString("en-PH", {
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: whole ? 0 : 2
  })}`;
}
function defaultOptions(item) {
  if (item.kind === "drink") return "Small · Standard";
  if (item.kind === "beans") return "Whole bean";
  return "As is";
}
function ProductCard({ item }) {
  const add = useCart((s) => s.add);
  const href = `/menu/${item.slug}`;
  const quickAdd = () => {
    add({
      slug: item.slug,
      name: item.name,
      img: item.img,
      unitPrice: item.price,
      options: defaultOptions(item)
    });
    toast({
      title: `${item.name} added`,
      description: defaultOptions(item),
      action: { label: "View order", href: "/checkout" }
    });
  };
  return /* @__PURE__ */ jsxs("article", { className: "group flex flex-col rounded-2xl border border-border bg-white overflow-hidden transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-ink/5", children: [
    /* @__PURE__ */ jsxs(Link, { to: href, className: "relative block", tabIndex: -1, "aria-hidden": true, children: [
      /* @__PURE__ */ jsx(
        SmartImage,
        {
          src: item.img,
          alt: "",
          className: "aspect-square",
          imgClassName: "transition-transform duration-500 group-hover:scale-105"
        }
      ),
      /* @__PURE__ */ jsx("div", { className: "absolute top-3 left-3 flex gap-1.5", children: item.tag && /* @__PURE__ */ jsx(Badge, { variant: "glass", children: item.tag }) }),
      item.temp && /* @__PURE__ */ jsxs(
        Badge,
        {
          variant: "glass",
          className: "absolute top-3 right-3",
          children: [
            item.temp === "Iced" ? /* @__PURE__ */ jsx(Snowflake, { className: "w-3 h-3 text-sky-700", "aria-hidden": true }) : /* @__PURE__ */ jsx(Flame, { className: "w-3 h-3 text-caramel", "aria-hidden": true }),
            item.temp
          ]
        }
      )
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "flex flex-1 flex-col p-5", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex justify-between items-start gap-3 mb-1.5", children: [
        /* @__PURE__ */ jsx("h3", { className: "text-base font-semibold leading-snug", children: /* @__PURE__ */ jsx(Link, { to: href, className: "hover:text-caramel-dark focus-visible:outline-none focus-visible:underline", children: item.name }) }),
        /* @__PURE__ */ jsx("span", { className: "shrink-0 pt-0.5 text-base font-semibold text-ink tabular-nums", children: formatPrice(item.price) })
      ] }),
      /* @__PURE__ */ jsx("p", { className: "text-sm text-muted-foreground leading-relaxed mb-5 flex-1", children: item.desc }),
      /* @__PURE__ */ jsxs("div", { className: "flex gap-2", children: [
        /* @__PURE__ */ jsxs(Button, { onClick: quickAdd, size: "sm", className: "flex-1", "aria-label": `Add ${item.name} to order`, children: [
          /* @__PURE__ */ jsx(Plus, { className: "w-4 h-4" }),
          " Add"
        ] }),
        item.kind !== "food" && /* @__PURE__ */ jsx(Button, { asChild: true, variant: "outline", size: "sm", className: "flex-1", children: /* @__PURE__ */ jsxs(Link, { to: href, "aria-label": `Customize ${item.name}`, children: [
          /* @__PURE__ */ jsx(SlidersHorizontal, { className: "w-3.5 h-3.5" }),
          " Customize"
        ] }) })
      ] })
    ] })
  ] });
}
function meta$3() {
  return [{
    title: "Caffetize — Artisan Coffee"
  }, {
    name: "description",
    content: "Small-batch coffee, ready for pickup in minutes."
  }];
}
const PERKS = [{
  Icon: Clock,
  title: "Ready in ~5 min",
  text: "Order ahead and skip the line."
}, {
  Icon: Leaf,
  title: "Ethically sourced",
  text: "Direct trade with farms we know."
}, {
  Icon: Gift,
  title: "Earn rewards",
  text: "Every 10th drink is on us."
}];
const PICK_PRICE = 140;
const home = UNSAFE_withComponentProps(function Home() {
  const featured = MENU.filter((i) => i.popular).slice(0, 4);
  const hero = getItem("spanish-latte");
  const pick = getItem("barako-muscovado-latte");
  const add = useCart((s) => s.add);
  const addPick = () => {
    add({
      slug: pick.slug,
      name: pick.name,
      img: pick.img,
      unitPrice: PICK_PRICE,
      options: defaultOptions(pick)
    });
    toast({
      title: `${pick.name} added`,
      action: {
        label: "View order",
        href: "/checkout"
      }
    });
  };
  return /* @__PURE__ */ jsxs("div", {
    children: [/* @__PURE__ */ jsxs("section", {
      className: "mx-auto grid max-w-6xl items-center gap-10 px-4 pb-12 pt-10 sm:px-6 md:grid-cols-[1.1fr_1fr] md:gap-14 md:pt-16",
      children: [/* @__PURE__ */ jsxs("div", {
        className: "animate-fade-up",
        children: [/* @__PURE__ */ jsxs("span", {
          className: "mb-6 inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-3 py-1 text-xs font-medium text-muted-foreground",
          children: [/* @__PURE__ */ jsx(Star, {
            className: "h-3.5 w-3.5 fill-butter text-butter",
            "aria-hidden": true
          }), "4.9 rating from 2,000+ suki"]
        }), /* @__PURE__ */ jsxs("h1", {
          className: "mb-5 text-4xl font-semibold leading-[1.05] sm:text-6xl",
          children: ["Kape muna?", /* @__PURE__ */ jsx("br", {}), /* @__PURE__ */ jsx("span", {
            className: "text-caramel",
            children: "We'll have it ready."
          })]
        }), /* @__PURE__ */ jsx("p", {
          className: "mb-8 max-w-md text-lg leading-relaxed text-muted-foreground",
          children: "Proudly Pinoy coffee from Batangas, Benguet and Sagada, roasted in small batches. Order ahead and skip the line."
        }), /* @__PURE__ */ jsxs("div", {
          className: "mb-10 flex flex-wrap gap-3",
          children: [/* @__PURE__ */ jsx(Button, {
            asChild: true,
            size: "lg",
            children: /* @__PURE__ */ jsxs(Link, {
              to: "/menu",
              children: ["Start your order ", /* @__PURE__ */ jsx(ArrowRight, {
                className: "h-4 w-4"
              })]
            })
          }), /* @__PURE__ */ jsx(Button, {
            asChild: true,
            size: "lg",
            variant: "outline",
            children: /* @__PURE__ */ jsx(Link, {
              to: "/#visit",
              children: "Find us"
            })
          })]
        }), /* @__PURE__ */ jsx("ul", {
          className: "flex flex-wrap gap-x-6 gap-y-3 text-sm text-muted-foreground",
          children: PERKS.map(({
            Icon,
            title
          }) => /* @__PURE__ */ jsxs("li", {
            className: "flex items-center gap-2",
            children: [/* @__PURE__ */ jsx(Icon, {
              className: "h-4 w-4 text-sage",
              "aria-hidden": true
            }), " ", title]
          }, title))
        })]
      }), /* @__PURE__ */ jsxs("div", {
        className: "relative isolate",
        children: [/* @__PURE__ */ jsx("div", {
          "aria-hidden": true,
          className: "absolute -inset-6 -z-10 rounded-[3rem] bg-gradient-to-br from-butter/50 via-caramel-light to-transparent blur-2xl"
        }), /* @__PURE__ */ jsx("div", {
          "aria-hidden": true,
          className: "absolute -right-3 -top-3 -z-10 h-full w-full rounded-3xl bg-caramel/15"
        }), /* @__PURE__ */ jsx(SmartImage, {
          src: hero.img,
          alt: hero.name,
          className: "aspect-[4/5] rounded-3xl sm:aspect-[5/5]"
        }), /* @__PURE__ */ jsxs(Link, {
          to: `/menu/${hero.slug}`,
          className: "absolute bottom-4 left-4 right-4 flex items-center gap-3 rounded-2xl bg-white/95 p-3 shadow-lg shadow-ink/10 backdrop-blur transition-transform hover:-translate-y-0.5 sm:right-auto",
          children: [/* @__PURE__ */ jsx(SmartImage, {
            src: hero.img,
            alt: "",
            className: "h-12 w-12 shrink-0 rounded-xl"
          }), /* @__PURE__ */ jsxs("div", {
            className: "min-w-0 pr-2",
            children: [/* @__PURE__ */ jsx("p", {
              className: "text-xs text-muted-foreground",
              children: "Bestseller"
            }), /* @__PURE__ */ jsx("p", {
              className: "truncate font-semibold",
              children: hero.name
            })]
          }), /* @__PURE__ */ jsx("span", {
            className: "ml-auto rounded-full bg-cream-2 px-3 py-1 text-sm font-semibold",
            children: formatPrice(hero.price)
          })]
        })]
      })]
    }), /* @__PURE__ */ jsxs("section", {
      className: "mx-auto max-w-6xl px-4 pb-4 sm:px-6",
      "aria-labelledby": "browse",
      children: [/* @__PURE__ */ jsx("h2", {
        id: "browse",
        className: "sr-only",
        children: "Browse by category"
      }), /* @__PURE__ */ jsx("div", {
        className: "no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0",
        children: CATEGORIES.map((c) => /* @__PURE__ */ jsx(Link, {
          to: `/menu?category=${c.id}`,
          className: "shrink-0 rounded-full border border-border bg-white px-4 py-2 text-sm font-medium text-espresso transition-colors hover:border-caramel hover:bg-caramel-light hover:text-caramel-dark",
          children: c.label
        }, c.id))
      })]
    }), /* @__PURE__ */ jsx("section", {
      className: "mt-8 bg-gradient-to-br from-[#F8E3D0] via-caramel-light to-butter-light py-16",
      children: /* @__PURE__ */ jsxs("div", {
        className: "mx-auto max-w-6xl px-4 sm:px-6",
        children: [/* @__PURE__ */ jsxs("div", {
          className: "mb-8 flex items-end justify-between gap-4",
          children: [/* @__PURE__ */ jsxs("div", {
            children: [/* @__PURE__ */ jsx("p", {
              className: "mb-1 text-sm font-medium text-caramel",
              children: "Most loved"
            }), /* @__PURE__ */ jsx("h2", {
              className: "text-3xl font-semibold sm:text-4xl",
              children: "Today's favourites"
            })]
          }), /* @__PURE__ */ jsx(Button, {
            asChild: true,
            variant: "link",
            className: "hidden sm:inline-flex",
            children: /* @__PURE__ */ jsxs(Link, {
              to: "/menu",
              children: ["See full menu ", /* @__PURE__ */ jsx(ArrowRight, {
                className: "h-4 w-4"
              })]
            })
          })]
        }), /* @__PURE__ */ jsx("div", {
          className: "grid gap-5 sm:grid-cols-2 lg:grid-cols-4",
          children: featured.map((item) => /* @__PURE__ */ jsx(ProductCard, {
            item
          }, item.slug))
        }), /* @__PURE__ */ jsx(Button, {
          asChild: true,
          variant: "outline",
          className: "mt-6 w-full sm:hidden",
          children: /* @__PURE__ */ jsx(Link, {
            to: "/menu",
            children: "See full menu"
          })
        })]
      })
    }), /* @__PURE__ */ jsx("section", {
      className: "mx-auto max-w-6xl px-4 py-14 sm:px-6",
      children: /* @__PURE__ */ jsxs("div", {
        className: "grid overflow-hidden rounded-3xl border border-border bg-white md:grid-cols-2",
        children: [/* @__PURE__ */ jsx(SmartImage, {
          src: pick.img,
          alt: pick.name,
          className: "h-72 md:h-auto md:min-h-[26rem]",
          imgClassName: "absolute inset-0"
        }), /* @__PURE__ */ jsxs("div", {
          className: "flex flex-col justify-center p-8 sm:p-12",
          children: [/* @__PURE__ */ jsx(Badge, {
            variant: "caramel",
            className: "mb-4 w-fit",
            children: "Barista's pick · this week"
          }), /* @__PURE__ */ jsx("h2", {
            className: "mb-3 font-display text-3xl font-semibold",
            children: pick.name
          }), /* @__PURE__ */ jsxs("p", {
            className: "mb-6 text-espresso/80 leading-relaxed",
            children: ["“Barako is strong, but with fresh milk and Negros muscovado it turns smooth and caramelly. It tastes like the kape at lola's house — just a little fancier.”", /* @__PURE__ */ jsx("span", {
              className: "mt-2 block text-sm font-semibold text-caramel-dark",
              children: "— Bea, head barista"
            })]
          }), /* @__PURE__ */ jsxs("div", {
            className: "flex flex-wrap items-center gap-4",
            children: [/* @__PURE__ */ jsxs(Button, {
              onClick: addPick,
              size: "lg",
              children: [/* @__PURE__ */ jsx(Plus, {
                className: "h-4 w-4"
              }), " Add for ", formatPrice(PICK_PRICE)]
            }), /* @__PURE__ */ jsxs("span", {
              className: "text-sm text-muted-foreground",
              children: [/* @__PURE__ */ jsx("span", {
                className: "line-through",
                children: formatPrice(pick.price)
              }), " · Save ", formatPrice(pick.price - PICK_PRICE), " this week"]
            })]
          })]
        })]
      })
    }), /* @__PURE__ */ jsxs("section", {
      id: "story",
      className: "mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 md:grid-cols-2",
      children: [/* @__PURE__ */ jsxs("div", {
        children: [/* @__PURE__ */ jsx("p", {
          className: "mb-1 text-sm font-medium text-sage",
          children: "Our story"
        }), /* @__PURE__ */ jsx("h2", {
          className: "mb-4 text-3xl font-semibold sm:text-4xl",
          children: "Kapeng Pinoy, done right."
        }), /* @__PURE__ */ jsx("p", {
          className: "mb-4 text-muted-foreground leading-relaxed",
          children: "We started Caffetize in a 6-seat corner shop in Maginhawa with one goal: show off how good Philippine coffee can be. We buy directly from farmers in Batangas, Benguet and Sagada, roast in small batches every week, and pay fair prices for every kilo."
        }), /* @__PURE__ */ jsx("ul", {
          className: "mb-6 grid grid-cols-3 gap-4 text-center",
          children: [["12", "partner farms"], ["100%", "local beans"], ["2016", "brewing since"]].map(([n, l]) => /* @__PURE__ */ jsxs("li", {
            className: "rounded-2xl border border-border bg-white px-2 py-4",
            children: [/* @__PURE__ */ jsx("p", {
              className: "text-2xl font-semibold text-ink",
              children: n
            }), /* @__PURE__ */ jsx("p", {
              className: "text-xs text-muted-foreground",
              children: l
            })]
          }, l))
        })]
      }), /* @__PURE__ */ jsx(SmartImage, {
        src: CRAFT_IMG,
        alt: "Freshly roasted coffee beans",
        className: "h-72 rounded-3xl md:h-96"
      })]
    })]
  });
});
const route1 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: home,
  meta: meta$3
}, Symbol.toStringTag, { value: "Module" }));
function meta$2() {
  return [{
    title: "Menu — Caffetize"
  }];
}
const menu = UNSAFE_withComponentProps(function Menu2() {
  var _a;
  const [params, setParams] = useSearchParams();
  const category = params.get("category") ?? "all";
  const q = params.get("q") ?? "";
  const diets = ((_a = params.get("diet")) == null ? void 0 : _a.split(",").filter(Boolean)) ?? [];
  const update = (key, value) => {
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value) next.set(key, value);
      else next.delete(key);
      return next;
    }, {
      replace: true,
      preventScrollReset: true
    });
  };
  const toggleDiet = (d) => {
    const next = diets.includes(d) ? diets.filter((x) => x !== d) : [...diets, d];
    update("diet", next.join(",") || null);
  };
  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return MENU.filter((i) => (category === "all" || i.category === category) && diets.every((d) => i.diet.includes(d)) && (!needle || `${i.name} ${i.desc} ${i.tag ?? ""}`.toLowerCase().includes(needle)));
  }, [category, q, diets.join(",")]);
  const current = CATEGORIES.find((c) => c.id === category);
  const hasFilters = q || diets.length > 0 || category !== "all";
  const tabs = [{
    id: "all",
    label: "All"
  }, ...CATEGORIES];
  return /* @__PURE__ */ jsxs("div", {
    className: "mx-auto max-w-6xl px-4 py-10 sm:px-6",
    children: [/* @__PURE__ */ jsxs("header", {
      className: "mb-8",
      children: [/* @__PURE__ */ jsx("h1", {
        className: "mb-2 font-display text-4xl font-semibold sm:text-5xl",
        children: (current == null ? void 0 : current.label) ?? "Our menu"
      }), /* @__PURE__ */ jsx("p", {
        className: "max-w-xl text-muted-foreground",
        children: (current == null ? void 0 : current.blurb) ?? "Everything we brew and bake, made fresh every day. Tap any item to customize it."
      })]
    }), /* @__PURE__ */ jsxs("div", {
      className: "sticky top-16 z-30 -mx-4 mb-8 space-y-3 border-b border-border bg-cream/90 px-4 py-3 backdrop-blur-md sm:mx-0 sm:rounded-2xl sm:border sm:bg-white/80 sm:p-4",
      children: [/* @__PURE__ */ jsx("div", {
        role: "tablist",
        "aria-label": "Categories",
        className: "no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1",
        children: tabs.map((t) => {
          const active = category === t.id;
          return /* @__PURE__ */ jsx("button", {
            role: "tab",
            "aria-selected": active,
            onClick: () => update("category", t.id === "all" ? null : t.id),
            className: cn("shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", active ? "bg-espresso text-cream" : "text-espresso/75 hover:bg-caramel-light hover:text-caramel-dark"),
            children: t.label
          }, t.id);
        })
      }), /* @__PURE__ */ jsxs("div", {
        className: "flex flex-col gap-3 sm:flex-row sm:items-center",
        children: [/* @__PURE__ */ jsxs("div", {
          className: "relative w-full sm:max-w-xs",
          children: [/* @__PURE__ */ jsx(Search, {
            className: "pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-taupe",
            "aria-hidden": true
          }), /* @__PURE__ */ jsx("label", {
            htmlFor: "menu-search",
            className: "sr-only",
            children: "Search the menu"
          }), /* @__PURE__ */ jsx(Input, {
            id: "menu-search",
            type: "search",
            placeholder: "Search drinks, pastries…",
            value: q,
            onChange: (e) => update("q", e.target.value || null),
            className: "pl-10 pr-10 [&::-webkit-search-cancel-button]:hidden"
          }), q && /* @__PURE__ */ jsx("button", {
            onClick: () => update("q", null),
            className: "absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-taupe hover:bg-muted hover:text-ink",
            "aria-label": "Clear search",
            children: /* @__PURE__ */ jsx(X, {
              className: "h-4 w-4"
            })
          })]
        }), /* @__PURE__ */ jsx("div", {
          className: "no-scrollbar flex gap-2 overflow-x-auto",
          "aria-label": "Dietary filters",
          children: DIETS.map((d) => {
            const on = diets.includes(d.id);
            return /* @__PURE__ */ jsxs("button", {
              "aria-pressed": on,
              onClick: () => toggleDiet(d.id),
              className: cn("flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", on ? "border-sage bg-sage text-white" : "border-input bg-white text-espresso hover:border-sage hover:text-sage"),
              children: [on && /* @__PURE__ */ jsx(Check, {
                className: "h-3.5 w-3.5",
                "aria-hidden": true
              }), d.label]
            }, d.id);
          })
        })]
      })]
    }), /* @__PURE__ */ jsxs("p", {
      className: "mb-4 text-sm text-muted-foreground",
      "aria-live": "polite",
      children: [results.length, " ", results.length === 1 ? "item" : "items", hasFilters && /* @__PURE__ */ jsxs(Fragment, {
        children: [" · ", /* @__PURE__ */ jsx("button", {
          onClick: () => setParams({}, {
            replace: true
          }),
          className: "font-semibold text-caramel-dark hover:underline",
          children: "Clear all filters"
        })]
      })]
    }), results.length > 0 ? /* @__PURE__ */ jsx("div", {
      className: "grid gap-5 sm:grid-cols-2 lg:grid-cols-3",
      children: results.map((item) => /* @__PURE__ */ jsx(ProductCard, {
        item
      }, item.slug))
    }) : /* @__PURE__ */ jsxs("div", {
      className: "flex flex-col items-center rounded-3xl border border-dashed border-input bg-white/60 px-6 py-16 text-center",
      children: [/* @__PURE__ */ jsx("span", {
        className: "mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-caramel-light text-caramel",
        children: /* @__PURE__ */ jsx(SearchX, {
          className: "h-6 w-6"
        })
      }), /* @__PURE__ */ jsx("h2", {
        className: "mb-1 font-display text-xl font-semibold",
        children: "Nothing matches that"
      }), /* @__PURE__ */ jsx("p", {
        className: "mb-5 max-w-sm text-sm text-muted-foreground",
        children: "Try a different search or remove a filter — there's plenty more on the menu."
      }), /* @__PURE__ */ jsx(Button, {
        variant: "outline",
        onClick: () => setParams({}, {
          replace: true
        }),
        children: "Show everything"
      })]
    })]
  });
});
const route2 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: menu,
  meta: meta$2
}, Symbol.toStringTag, { value: "Module" }));
function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 20,
  allowRemove = false,
  label = "Quantity",
  size = "default"
}) {
  const atMin = value <= min;
  const showTrash = allowRemove && value === 1;
  const btn = cn(
    "flex items-center justify-center rounded-full text-espresso transition-colors hover:bg-caramel-light hover:text-caramel-dark disabled:opacity-40 disabled:hover:bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
    size === "sm" ? "w-7 h-7" : "w-9 h-9"
  );
  const icon = size === "sm" ? "w-3.5 h-3.5" : "w-4 h-4";
  return /* @__PURE__ */ jsxs(
    "div",
    {
      role: "group",
      "aria-label": label,
      className: "inline-flex items-center rounded-full border border-input bg-white p-0.5",
      children: [
        /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            className: btn,
            onClick: () => onChange(value - 1),
            disabled: atMin && !showTrash,
            "aria-label": showTrash ? "Remove item" : "Decrease quantity",
            children: showTrash ? /* @__PURE__ */ jsx(Trash2, { className: icon }) : /* @__PURE__ */ jsx(Minus, { className: icon })
          }
        ),
        /* @__PURE__ */ jsx(
          "span",
          {
            className: cn("text-center font-semibold tabular-nums", size === "sm" ? "w-6 text-sm" : "w-8"),
            "aria-live": "polite",
            children: value
          }
        ),
        /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            className: btn,
            onClick: () => onChange(value + 1),
            disabled: value >= max,
            "aria-label": "Increase quantity",
            children: /* @__PURE__ */ jsx(Plus, { className: icon })
          }
        )
      ]
    }
  );
}
function loader({
  params
}) {
  const item = getItem(params.slug);
  if (!item) throw new Response("Not Found", {
    status: 404,
    statusText: "We couldn't find that item"
  });
  return {
    item
  };
}
function meta$1({
  data
}) {
  return [{
    title: data ? `${data.item.name} — Caffetize` : "Menu — Caffetize"
  }];
}
function OptionGroup({
  title,
  hint,
  children
}) {
  return /* @__PURE__ */ jsxs("fieldset", {
    className: "mb-6",
    children: [/* @__PURE__ */ jsxs("legend", {
      className: "mb-3 flex w-full items-baseline justify-between text-sm font-semibold",
      children: [title, hint && /* @__PURE__ */ jsx("span", {
        className: "text-xs font-normal text-muted-foreground",
        children: hint
      })]
    }), children]
  });
}
function Pill({
  selected,
  onClick,
  children,
  extra,
  className
}) {
  return /* @__PURE__ */ jsxs("button", {
    type: "button",
    role: "radio",
    "aria-checked": selected,
    onClick,
    className: cn("flex items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", selected ? "border-caramel bg-caramel-light text-caramel-dark ring-1 ring-caramel" : "border-input bg-white text-espresso hover:border-caramel/60", className),
    children: [selected && /* @__PURE__ */ jsx(Check, {
      className: "h-3.5 w-3.5",
      "aria-hidden": true
    }), children, extra ? /* @__PURE__ */ jsxs("span", {
      className: "text-xs opacity-70",
      children: ["+", formatPrice(extra)]
    }) : null]
  });
}
const menu_$slug = UNSAFE_withComponentProps(function ProductDetail({
  loaderData
}) {
  const {
    item
  } = loaderData;
  return /* @__PURE__ */ jsx(ProductView, {
    item
  }, item.slug);
});
function ProductView({
  item
}) {
  const add = useCart((s) => s.add);
  const navigate = useNavigate();
  const category = CATEGORIES.find((c) => c.id === item.category);
  const isDrink = item.kind === "drink";
  const hasMilk = isDrink && item.diet.includes("oat");
  const hasTemp = isDrink && item.temp === "Hot";
  const hasAddons = isDrink && (item.category === "espresso" || item.category === "pinoy");
  const [size, setSize] = useState(0);
  const [milk, setMilk] = useState(0);
  const [sweet, setSweet] = useState("None");
  const [temp, setTemp] = useState("Standard");
  const [addons, setAddons] = useState([]);
  const [grind, setGrind] = useState(GRINDS[0]);
  const [warm, setWarm] = useState(true);
  const [qty, setQty] = useState(1);
  const unitPrice = item.price + (isDrink ? SIZES[size].extra : 0) + (hasMilk ? MILKS[milk].extra : 0) + (hasAddons ? addons.reduce((n, i) => n + ADDONS[i].extra, 0) : 0);
  const total = unitPrice * qty;
  const summary = (() => {
    if (item.kind === "beans") return grind;
    if (item.kind === "food") return warm ? "Warmed" : "Room temp";
    const parts = [SIZES[size].label.split(" · ")[0]];
    if (hasMilk) parts.push(MILKS[milk].label === "None" ? "No milk" : `${MILKS[milk].label} milk`);
    if (sweet !== "None") parts.push(`${sweet} sweet`);
    if (hasTemp && temp !== "Standard") parts.push(temp);
    addons.forEach((i) => parts.push(ADDONS[i].label));
    return parts.join(" · ");
  })();
  const addToCart = (goToCheckout = false) => {
    add({
      slug: item.slug,
      name: item.name,
      img: item.img,
      unitPrice,
      options: summary
    }, qty);
    if (goToCheckout) {
      navigate("/checkout");
      return;
    }
    toast({
      title: `${qty} × ${item.name} added`,
      description: summary,
      action: {
        label: "View order",
        href: "/checkout"
      }
    });
  };
  const related = MENU.filter((i) => i.category === item.category && i.slug !== item.slug).slice(0, 3);
  return /* @__PURE__ */ jsxs("div", {
    className: "mx-auto max-w-6xl px-4 pb-32 pt-6 sm:px-6 md:pb-16",
    children: [/* @__PURE__ */ jsxs("nav", {
      "aria-label": "Breadcrumb",
      className: "mb-6 flex items-center gap-1 text-sm text-muted-foreground",
      children: [/* @__PURE__ */ jsxs(Link, {
        to: "/menu",
        className: "flex items-center gap-1 rounded-full py-1 pr-2 hover:text-caramel-dark",
        children: [/* @__PURE__ */ jsx(ChevronLeft, {
          className: "h-4 w-4"
        }), " Menu"]
      }), /* @__PURE__ */ jsx(ChevronRight, {
        className: "h-3.5 w-3.5 opacity-50",
        "aria-hidden": true
      }), /* @__PURE__ */ jsx(Link, {
        to: `/menu?category=${category.id}`,
        className: "hover:text-caramel-dark",
        children: category.label
      }), /* @__PURE__ */ jsx(ChevronRight, {
        className: "h-3.5 w-3.5 opacity-50",
        "aria-hidden": true
      }), /* @__PURE__ */ jsx("span", {
        className: "truncate font-medium text-ink",
        "aria-current": "page",
        children: item.name
      })]
    }), /* @__PURE__ */ jsxs("div", {
      className: "grid gap-8 md:grid-cols-2 md:gap-12",
      children: [/* @__PURE__ */ jsx("div", {
        className: "md:sticky md:top-24 md:self-start",
        children: /* @__PURE__ */ jsx(SmartImage, {
          src: item.img,
          alt: item.name,
          className: "aspect-square rounded-3xl md:aspect-[4/5]"
        })
      }), /* @__PURE__ */ jsxs("div", {
        children: [/* @__PURE__ */ jsxs("div", {
          className: "mb-3 flex flex-wrap gap-2",
          children: [item.temp && /* @__PURE__ */ jsxs(Badge, {
            variant: item.temp === "Iced" ? "default" : "caramel",
            children: [item.temp === "Iced" ? /* @__PURE__ */ jsx(Snowflake, {
              className: "h-3 w-3"
            }) : /* @__PURE__ */ jsx(Flame, {
              className: "h-3 w-3"
            }), item.temp]
          }), item.tag && /* @__PURE__ */ jsx(Badge, {
            variant: "butter",
            children: item.tag
          }), DIETS.filter((d) => item.diet.includes(d.id)).map((d) => /* @__PURE__ */ jsx(Badge, {
            variant: "accent",
            children: d.label
          }, d.id))]
        }), /* @__PURE__ */ jsx("h1", {
          className: "mb-3 font-display text-4xl font-semibold sm:text-5xl",
          children: item.name
        }), /* @__PURE__ */ jsx("p", {
          className: "mb-4 leading-relaxed text-muted-foreground",
          children: item.long ?? item.desc
        }), /* @__PURE__ */ jsxs("p", {
          className: "mb-8 flex items-center gap-2 text-sm text-sage",
          children: [/* @__PURE__ */ jsx(Clock, {
            className: "h-4 w-4"
          }), " Ready for pickup in about 5 minutes"]
        }), /* @__PURE__ */ jsxs("div", {
          className: "rounded-3xl border border-border bg-white p-5 sm:p-6",
          children: [isDrink && /* @__PURE__ */ jsx(OptionGroup, {
            title: "Size",
            children: /* @__PURE__ */ jsx("div", {
              role: "radiogroup",
              "aria-label": "Size",
              className: "grid grid-cols-3 gap-2",
              children: SIZES.map((s, i) => /* @__PURE__ */ jsxs(Pill, {
                selected: size === i,
                onClick: () => setSize(i),
                className: "flex-col gap-0 py-3",
                children: [/* @__PURE__ */ jsx("span", {
                  className: "font-semibold",
                  children: s.label.split(" · ")[0]
                }), /* @__PURE__ */ jsxs("span", {
                  className: "text-xs opacity-70",
                  children: [s.label.split(" · ")[1], s.extra ? ` · +${formatPrice(s.extra)}` : ""]
                })]
              }, s.label))
            })
          }), hasMilk && /* @__PURE__ */ jsx(OptionGroup, {
            title: "Milk",
            children: /* @__PURE__ */ jsx("div", {
              role: "radiogroup",
              "aria-label": "Milk",
              className: "flex flex-wrap gap-2",
              children: MILKS.map((m, i) => /* @__PURE__ */ jsx(Pill, {
                selected: milk === i,
                onClick: () => setMilk(i),
                extra: m.extra,
                children: m.label
              }, m.label))
            })
          }), isDrink && /* @__PURE__ */ jsx(OptionGroup, {
            title: "Sweetness",
            children: /* @__PURE__ */ jsx("div", {
              role: "radiogroup",
              "aria-label": "Sweetness",
              className: "grid grid-cols-4 gap-2",
              children: SWEETNESS.map((s) => /* @__PURE__ */ jsx(Pill, {
                selected: sweet === s,
                onClick: () => setSweet(s),
                className: "px-2",
                children: s
              }, s))
            })
          }), hasTemp && /* @__PURE__ */ jsx(OptionGroup, {
            title: "Temperature",
            children: /* @__PURE__ */ jsx("div", {
              role: "radiogroup",
              "aria-label": "Temperature",
              className: "grid grid-cols-3 gap-2",
              children: TEMPS.map((t) => /* @__PURE__ */ jsx(Pill, {
                selected: temp === t,
                onClick: () => setTemp(t),
                className: "px-2",
                children: t
              }, t))
            })
          }), hasAddons && /* @__PURE__ */ jsx(OptionGroup, {
            title: "Extras",
            hint: "Optional",
            children: /* @__PURE__ */ jsx("div", {
              className: "flex flex-col gap-2",
              children: ADDONS.map((a, i) => {
                const on = addons.includes(i);
                return /* @__PURE__ */ jsxs("label", {
                  className: cn("flex cursor-pointer items-center justify-between rounded-xl border px-4 py-3 text-sm transition-colors", on ? "border-caramel bg-caramel-light/60" : "border-input hover:border-caramel/60"),
                  children: [/* @__PURE__ */ jsxs("span", {
                    className: "flex items-center gap-3",
                    children: [/* @__PURE__ */ jsx("input", {
                      type: "checkbox",
                      checked: on,
                      onChange: () => setAddons(on ? addons.filter((x) => x !== i) : [...addons, i]),
                      className: "h-4 w-4 accent-caramel"
                    }), a.label]
                  }), /* @__PURE__ */ jsxs("span", {
                    className: "font-medium text-muted-foreground",
                    children: ["+", formatPrice(a.extra)]
                  })]
                }, a.label);
              })
            })
          }), item.kind === "beans" && /* @__PURE__ */ jsx(OptionGroup, {
            title: "Grind",
            hint: "We grind fresh when you order",
            children: /* @__PURE__ */ jsx("div", {
              role: "radiogroup",
              "aria-label": "Grind",
              className: "grid grid-cols-2 gap-2",
              children: GRINDS.map((g) => /* @__PURE__ */ jsx(Pill, {
                selected: grind === g,
                onClick: () => setGrind(g),
                children: g
              }, g))
            })
          }), item.kind === "food" && /* @__PURE__ */ jsx(OptionGroup, {
            title: "Serving",
            children: /* @__PURE__ */ jsxs("div", {
              role: "radiogroup",
              "aria-label": "Serving",
              className: "grid grid-cols-2 gap-2",
              children: [/* @__PURE__ */ jsx(Pill, {
                selected: warm,
                onClick: () => setWarm(true),
                children: "Warmed"
              }), /* @__PURE__ */ jsx(Pill, {
                selected: !warm,
                onClick: () => setWarm(false),
                children: "Room temp"
              })]
            })
          }), /* @__PURE__ */ jsxs("div", {
            className: "flex items-center justify-between border-t border-border pt-5",
            children: [/* @__PURE__ */ jsx(QuantityStepper, {
              value: qty,
              onChange: setQty
            }), /* @__PURE__ */ jsxs("div", {
              className: "text-right",
              children: [/* @__PURE__ */ jsx("p", {
                className: "text-xs text-muted-foreground",
                children: "Total"
              }), /* @__PURE__ */ jsx("p", {
                className: "font-display text-3xl font-semibold tabular-nums",
                children: formatPrice(total)
              })]
            })]
          }), /* @__PURE__ */ jsxs("div", {
            className: "mt-5 hidden gap-3 md:flex",
            children: [/* @__PURE__ */ jsxs(Button, {
              size: "lg",
              className: "flex-1",
              onClick: () => addToCart(),
              children: [/* @__PURE__ */ jsx(ShoppingBag, {
                className: "h-4 w-4"
              }), " Add to order"]
            }), /* @__PURE__ */ jsx(Button, {
              size: "lg",
              variant: "outline",
              onClick: () => addToCart(true),
              children: "Buy now"
            })]
          })]
        })]
      })]
    }), related.length > 0 && /* @__PURE__ */ jsxs("section", {
      className: "mt-16",
      children: [/* @__PURE__ */ jsx("h2", {
        className: "mb-6 font-display text-2xl font-semibold",
        children: "Pairs well with"
      }), /* @__PURE__ */ jsx("div", {
        className: "grid gap-5 sm:grid-cols-2 lg:grid-cols-3",
        children: related.map((r) => /* @__PURE__ */ jsx(ProductCard, {
          item: r
        }, r.slug))
      })]
    }), /* @__PURE__ */ jsx("div", {
      className: "fixed inset-x-0 bottom-0 z-30 border-t border-border bg-cream/95 p-4 backdrop-blur-md md:hidden",
      children: /* @__PURE__ */ jsxs(Button, {
        size: "lg",
        className: "w-full justify-between",
        onClick: () => addToCart(),
        children: [/* @__PURE__ */ jsxs("span", {
          className: "flex items-center gap-2",
          children: [/* @__PURE__ */ jsx(ShoppingBag, {
            className: "h-4 w-4"
          }), " Add ", qty > 1 ? `${qty} ` : "", "to order"]
        }), /* @__PURE__ */ jsx("span", {
          className: "tabular-nums",
          children: formatPrice(total)
        })]
      })
    })]
  });
}
const route3 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: menu_$slug,
  loader,
  meta: meta$1
}, Symbol.toStringTag, { value: "Module" }));
function meta() {
  return [{
    title: "Your order — Caffetize"
  }];
}
const PAYMENTS = [{
  id: "gcash",
  label: "GCash",
  Icon: Smartphone
}, {
  id: "maya",
  label: "Maya",
  Icon: Wallet
}, {
  id: "card",
  label: "Credit / debit card",
  Icon: CreditCard
}, {
  id: "cash",
  label: "Cash at pickup",
  Icon: Store
}];
const REWARD_DISCOUNT = 50;
function useCartHydrated() {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    setHydrated(useCart.persist.hasHydrated());
    return useCart.persist.onFinishHydration(() => setHydrated(true));
  }, []);
  return hydrated;
}
function timeSlots() {
  const slots = [];
  const d = /* @__PURE__ */ new Date();
  d.setMinutes(Math.ceil((d.getMinutes() + 20) / 15) * 15, 0, 0);
  for (let i = 0; i < 8; i++) {
    slots.push(d.toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit"
    }));
    d.setMinutes(d.getMinutes() + 15);
  }
  return slots;
}
function Section({
  step,
  title,
  children
}) {
  return /* @__PURE__ */ jsxs("section", {
    className: "rounded-3xl border border-border bg-white p-5 sm:p-6",
    children: [/* @__PURE__ */ jsxs("h2", {
      className: "mb-5 flex items-center gap-3 font-display text-xl font-semibold",
      children: [/* @__PURE__ */ jsx("span", {
        className: "flex h-7 w-7 items-center justify-center rounded-full bg-caramel-light font-sans text-sm font-bold text-caramel-dark",
        children: step
      }), title]
    }), children]
  });
}
function ChoiceCard({
  selected,
  onSelect,
  name,
  children
}) {
  return /* @__PURE__ */ jsxs("label", {
    className: cn("flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3.5 text-sm font-medium transition-all has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring", selected ? "border-caramel bg-caramel-light/60 ring-1 ring-caramel" : "border-input hover:border-caramel/60"),
    children: [/* @__PURE__ */ jsx("input", {
      type: "radio",
      name,
      checked: selected,
      onChange: onSelect,
      className: "sr-only"
    }), /* @__PURE__ */ jsx("span", {
      className: cn("flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2", selected ? "border-caramel" : "border-input"),
      "aria-hidden": true,
      children: selected && /* @__PURE__ */ jsx("span", {
        className: "h-2.5 w-2.5 rounded-full bg-caramel"
      })
    }), children]
  });
}
function OrderLine({
  line
}) {
  const setQty = useCart((s) => s.setQty);
  return /* @__PURE__ */ jsxs("li", {
    className: "flex gap-4 py-4 first:pt-0 last:pb-0",
    children: [/* @__PURE__ */ jsx(Link, {
      to: `/menu/${line.slug}`,
      className: "shrink-0",
      children: /* @__PURE__ */ jsx(SmartImage, {
        src: line.img,
        alt: line.name,
        className: "h-20 w-20 rounded-2xl"
      })
    }), /* @__PURE__ */ jsxs("div", {
      className: "flex min-w-0 flex-1 flex-col",
      children: [/* @__PURE__ */ jsxs("div", {
        className: "flex justify-between gap-3",
        children: [/* @__PURE__ */ jsx(Link, {
          to: `/menu/${line.slug}`,
          className: "font-semibold hover:text-caramel-dark",
          children: line.name
        }), /* @__PURE__ */ jsx("span", {
          className: "font-semibold tabular-nums",
          children: formatPrice(line.unitPrice * line.qty)
        })]
      }), /* @__PURE__ */ jsx("p", {
        className: "mb-2 truncate text-sm text-muted-foreground",
        children: line.options
      }), /* @__PURE__ */ jsxs("div", {
        className: "mt-auto flex items-center justify-between",
        children: [/* @__PURE__ */ jsx(QuantityStepper, {
          size: "sm",
          value: line.qty,
          onChange: (n) => setQty(line.id, n),
          min: 0,
          allowRemove: true,
          label: `Quantity of ${line.name}`
        }), line.qty > 1 && /* @__PURE__ */ jsxs("span", {
          className: "text-xs text-muted-foreground",
          children: [formatPrice(line.unitPrice), " each"]
        })]
      })]
    })]
  });
}
const checkout = UNSAFE_withComponentProps(function Checkout() {
  const hydrated = useCartHydrated();
  const lines = useCart((s) => s.lines);
  const count = useCart(cartCount);
  const subtotal = useCart(cartSubtotal);
  const clear = useCart((s) => s.clear);
  const [when, setWhen] = useState("asap");
  const [slot, setSlot] = useState("");
  const [slots, setSlots] = useState([]);
  const [name, setName] = useState("");
  const [payment, setPayment] = useState("gcash");
  const [useRewards, setUseRewards] = useState(false);
  const [error, setError] = useState(false);
  const [placed, setPlaced] = useState(null);
  useEffect(() => {
    const s = timeSlots();
    setSlots(s);
    setSlot(s[0]);
  }, []);
  const discount = useRewards ? Math.min(REWARD_DISCOUNT, subtotal) : 0;
  const total = subtotal - discount;
  const vat = total - total / (1 + VAT_RATE);
  const placeOrder = () => {
    var _a;
    if (!name.trim()) {
      setError(true);
      (_a = document.getElementById("order-name")) == null ? void 0 : _a.focus();
      return;
    }
    setPlaced({
      number: String(Math.floor(100 + Math.random() * 900)),
      pickup: when === "asap" ? "in about 10 minutes" : `at ${slot}`,
      total,
      name: name.trim()
    });
    clear();
    window.scrollTo({
      top: 0
    });
  };
  if (placed) {
    return /* @__PURE__ */ jsxs("div", {
      className: "mx-auto flex max-w-lg flex-col items-center px-4 py-20 text-center animate-fade-up",
      children: [/* @__PURE__ */ jsx("span", {
        className: "mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-sage-light text-sage",
        children: /* @__PURE__ */ jsx(CheckCircle2, {
          className: "h-10 w-10"
        })
      }), /* @__PURE__ */ jsxs("h1", {
        className: "mb-2 font-display text-4xl font-semibold",
        children: ["Thanks, ", placed.name, "!"]
      }), /* @__PURE__ */ jsxs("p", {
        className: "mb-8 text-muted-foreground",
        children: ["Your order is being prepared and will be ready ", placed.pickup, "."]
      }), /* @__PURE__ */ jsxs("div", {
        className: "mb-8 w-full rounded-3xl border border-border bg-white p-6 text-left",
        children: [/* @__PURE__ */ jsxs("div", {
          className: "mb-4 flex justify-between",
          children: [/* @__PURE__ */ jsx("span", {
            className: "text-sm text-muted-foreground",
            children: "Order number"
          }), /* @__PURE__ */ jsxs("span", {
            className: "font-display text-2xl font-semibold",
            children: ["#", placed.number]
          })]
        }), /* @__PURE__ */ jsxs("div", {
          className: "mb-4 flex items-start gap-3 text-sm",
          children: [/* @__PURE__ */ jsx(MapPin, {
            className: "mt-0.5 h-4 w-4 shrink-0 text-caramel"
          }), /* @__PURE__ */ jsx("span", {
            children: "88 Maginhawa St., Quezon City — pick up at the counter"
          })]
        }), /* @__PURE__ */ jsxs("div", {
          className: "flex justify-between border-t border-border pt-4 text-sm",
          children: [/* @__PURE__ */ jsx("span", {
            className: "text-muted-foreground",
            children: "Total paid"
          }), /* @__PURE__ */ jsx("span", {
            className: "font-semibold",
            children: formatPrice(placed.total)
          })]
        })]
      }), /* @__PURE__ */ jsx(Button, {
        asChild: true,
        size: "lg",
        children: /* @__PURE__ */ jsx(Link, {
          to: "/menu",
          children: "Order something else"
        })
      })]
    });
  }
  if (!hydrated) {
    return /* @__PURE__ */ jsxs("div", {
      className: "mx-auto max-w-6xl px-4 py-10 sm:px-6",
      "aria-busy": true,
      children: [/* @__PURE__ */ jsx("div", {
        className: "mb-8 h-10 w-56 animate-pulse rounded-full bg-muted"
      }), /* @__PURE__ */ jsx("div", {
        className: "h-64 animate-pulse rounded-3xl bg-muted"
      })]
    });
  }
  if (lines.length === 0) {
    return /* @__PURE__ */ jsxs("div", {
      className: "mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center",
      children: [/* @__PURE__ */ jsx("span", {
        className: "mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-caramel-light text-caramel",
        children: /* @__PURE__ */ jsx(ShoppingBag, {
          className: "h-9 w-9"
        })
      }), /* @__PURE__ */ jsx("h1", {
        className: "mb-2 font-display text-3xl font-semibold",
        children: "Your order is empty"
      }), /* @__PURE__ */ jsx("p", {
        className: "mb-8 text-muted-foreground",
        children: "Find something warm (or iced) on the menu — it'll be ready in minutes."
      }), /* @__PURE__ */ jsx(Button, {
        asChild: true,
        size: "lg",
        children: /* @__PURE__ */ jsxs(Link, {
          to: "/menu",
          children: ["Browse the menu ", /* @__PURE__ */ jsx(ArrowRight, {
            className: "h-4 w-4"
          })]
        })
      })]
    });
  }
  return /* @__PURE__ */ jsxs("div", {
    className: "mx-auto max-w-6xl px-4 pb-32 pt-10 sm:px-6 lg:pb-16",
    children: [/* @__PURE__ */ jsxs("div", {
      className: "mb-8 flex flex-wrap items-end justify-between gap-2",
      children: [/* @__PURE__ */ jsx("h1", {
        className: "font-display text-4xl font-semibold",
        children: "Checkout"
      }), /* @__PURE__ */ jsx(Link, {
        to: "/menu",
        className: "text-sm font-semibold text-caramel-dark hover:underline",
        children: "+ Add more items"
      })]
    }), /* @__PURE__ */ jsxs("div", {
      className: "grid gap-6 lg:grid-cols-[1fr_380px] lg:items-start",
      children: [/* @__PURE__ */ jsxs("div", {
        className: "space-y-6",
        children: [/* @__PURE__ */ jsx(Section, {
          step: 1,
          title: `Your order (${count})`,
          children: /* @__PURE__ */ jsx("ul", {
            className: "divide-y divide-border",
            children: lines.map((l) => /* @__PURE__ */ jsx(OrderLine, {
              line: l
            }, l.id))
          })
        }), /* @__PURE__ */ jsxs(Section, {
          step: 2,
          title: "Pickup",
          children: [/* @__PURE__ */ jsxs("div", {
            className: "mb-5 flex items-start gap-3 rounded-2xl bg-muted px-4 py-3.5",
            children: [/* @__PURE__ */ jsx(MapPin, {
              className: "mt-0.5 h-4 w-4 shrink-0 text-caramel",
              "aria-hidden": true
            }), /* @__PURE__ */ jsxs("div", {
              className: "text-sm",
              children: [/* @__PURE__ */ jsx("p", {
                className: "font-semibold",
                children: "88 Maginhawa St."
              }), /* @__PURE__ */ jsx("p", {
                className: "text-muted-foreground",
                children: "Teachers Village, Quezon City · 1.2 km away"
              })]
            })]
          }), /* @__PURE__ */ jsx("p", {
            className: "mb-2 text-sm font-semibold",
            children: "When?"
          }), /* @__PURE__ */ jsxs("div", {
            className: "mb-3 grid gap-2 sm:grid-cols-2",
            children: [/* @__PURE__ */ jsx(ChoiceCard, {
              name: "when",
              selected: when === "asap",
              onSelect: () => setWhen("asap"),
              children: /* @__PURE__ */ jsxs("span", {
                children: ["As soon as possible", /* @__PURE__ */ jsx("span", {
                  className: "block text-xs font-normal text-muted-foreground",
                  children: "About 10 minutes"
                })]
              })
            }), /* @__PURE__ */ jsx(ChoiceCard, {
              name: "when",
              selected: when === "later",
              onSelect: () => setWhen("later"),
              children: /* @__PURE__ */ jsxs("span", {
                children: ["Schedule for later", /* @__PURE__ */ jsx("span", {
                  className: "block text-xs font-normal text-muted-foreground",
                  children: "Pick a time today"
                })]
              })
            })]
          }), when === "later" && slots.length > 0 && /* @__PURE__ */ jsx("div", {
            className: "no-scrollbar mb-5 flex gap-2 overflow-x-auto animate-fade-up",
            role: "radiogroup",
            "aria-label": "Pickup time",
            children: slots.map((s) => /* @__PURE__ */ jsxs("button", {
              role: "radio",
              "aria-checked": slot === s,
              onClick: () => setSlot(s),
              className: cn("flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-medium transition-colors", slot === s ? "border-espresso bg-espresso text-cream" : "border-input bg-white hover:border-caramel"),
              children: [/* @__PURE__ */ jsx(Clock, {
                className: "h-3.5 w-3.5",
                "aria-hidden": true
              }), " ", s]
            }, s))
          }), /* @__PURE__ */ jsx("label", {
            htmlFor: "order-name",
            className: "mb-2 mt-5 block text-sm font-semibold",
            children: "Name for the order"
          }), /* @__PURE__ */ jsx(Input, {
            id: "order-name",
            placeholder: "So we can call you when it's ready",
            value: name,
            autoComplete: "given-name",
            onChange: (e) => {
              setName(e.target.value);
              if (error) setError(false);
            },
            "aria-invalid": error,
            "aria-describedby": error ? "order-name-error" : void 0,
            className: "rounded-xl"
          }), error && /* @__PURE__ */ jsx("p", {
            id: "order-name-error",
            className: "mt-2 text-sm text-red-700",
            children: "Please add a name so we know whose order it is."
          })]
        }), /* @__PURE__ */ jsx(Section, {
          step: 3,
          title: "Payment",
          children: /* @__PURE__ */ jsx("div", {
            className: "grid gap-2 sm:grid-cols-2",
            children: PAYMENTS.map(({
              id,
              label,
              Icon
            }) => /* @__PURE__ */ jsxs(ChoiceCard, {
              name: "payment",
              selected: payment === id,
              onSelect: () => setPayment(id),
              children: [/* @__PURE__ */ jsx(Icon, {
                className: "h-4 w-4 text-espresso/70",
                "aria-hidden": true
              }), label]
            }, id))
          })
        })]
      }), /* @__PURE__ */ jsxs("aside", {
        className: "space-y-4 lg:sticky lg:top-24",
        children: [/* @__PURE__ */ jsxs("div", {
          className: "rounded-3xl border border-border bg-white p-6",
          children: [/* @__PURE__ */ jsx("h2", {
            className: "mb-5 font-display text-xl font-semibold",
            children: "Summary"
          }), /* @__PURE__ */ jsxs("label", {
            className: "mb-5 flex cursor-pointer items-center justify-between gap-3 rounded-2xl bg-butter-light px-4 py-3",
            children: [/* @__PURE__ */ jsxs("span", {
              className: "flex items-center gap-3 text-sm",
              children: [/* @__PURE__ */ jsx(Gift, {
                className: "h-5 w-5 shrink-0 text-caramel",
                "aria-hidden": true
              }), /* @__PURE__ */ jsxs("span", {
                children: ["Use 150 points", /* @__PURE__ */ jsxs("span", {
                  className: "block text-xs text-muted-foreground",
                  children: ["Save ", formatPrice(REWARD_DISCOUNT), " on this order"]
                })]
              })]
            }), /* @__PURE__ */ jsx("input", {
              type: "checkbox",
              checked: useRewards,
              onChange: (e) => setUseRewards(e.target.checked),
              className: "peer sr-only"
            }), /* @__PURE__ */ jsx("span", {
              "aria-hidden": true,
              className: "relative h-6 w-11 shrink-0 rounded-full bg-ink/15 transition-colors peer-checked:bg-caramel peer-focus-visible:ring-2 peer-focus-visible:ring-ring after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-5"
            })]
          }), /* @__PURE__ */ jsxs("dl", {
            className: "space-y-2 text-sm",
            children: [/* @__PURE__ */ jsxs("div", {
              className: "flex justify-between",
              children: [/* @__PURE__ */ jsx("dt", {
                className: "text-muted-foreground",
                children: "Subtotal"
              }), /* @__PURE__ */ jsx("dd", {
                className: "tabular-nums",
                children: formatPrice(subtotal)
              })]
            }), discount > 0 && /* @__PURE__ */ jsxs("div", {
              className: "flex justify-between text-sage font-medium",
              children: [/* @__PURE__ */ jsx("dt", {
                children: "Rewards"
              }), /* @__PURE__ */ jsxs("dd", {
                className: "tabular-nums",
                children: ["−", formatPrice(discount)]
              })]
            }), /* @__PURE__ */ jsxs("div", {
              className: "flex justify-between",
              children: [/* @__PURE__ */ jsx("dt", {
                className: "text-muted-foreground",
                children: "VAT (12%, included)"
              }), /* @__PURE__ */ jsx("dd", {
                className: "tabular-nums text-muted-foreground",
                children: formatPrice(vat)
              })]
            }), /* @__PURE__ */ jsxs("div", {
              className: "flex items-baseline justify-between border-t border-border pt-4",
              children: [/* @__PURE__ */ jsx("dt", {
                className: "font-display text-lg",
                children: "Total"
              }), /* @__PURE__ */ jsx("dd", {
                className: "font-display text-3xl font-semibold tabular-nums",
                children: formatPrice(total)
              })]
            })]
          }), /* @__PURE__ */ jsxs(Button, {
            size: "lg",
            className: "mt-6 hidden w-full justify-between lg:flex",
            onClick: placeOrder,
            children: ["Place order", /* @__PURE__ */ jsxs("span", {
              className: "flex items-center gap-2 tabular-nums",
              children: [formatPrice(total), " ", /* @__PURE__ */ jsx(ArrowRight, {
                className: "h-4 w-4"
              })]
            })]
          })]
        }), /* @__PURE__ */ jsxs("p", {
          className: "flex items-center justify-center gap-2 text-center text-xs text-muted-foreground",
          children: [/* @__PURE__ */ jsx(Coffee, {
            className: "h-3.5 w-3.5",
            "aria-hidden": true
          }), " You'll get a text when your order is ready."]
        })]
      })]
    }), /* @__PURE__ */ jsx("div", {
      className: "fixed inset-x-0 bottom-0 z-30 border-t border-border bg-cream/95 p-4 backdrop-blur-md lg:hidden",
      children: /* @__PURE__ */ jsxs(Button, {
        size: "lg",
        className: "w-full justify-between",
        onClick: placeOrder,
        children: ["Place order", /* @__PURE__ */ jsxs("span", {
          className: "flex items-center gap-2 tabular-nums",
          children: [formatPrice(total), " ", /* @__PURE__ */ jsx(ArrowRight, {
            className: "h-4 w-4"
          })]
        })]
      })
    })]
  });
});
const route4 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: checkout,
  meta
}, Symbol.toStringTag, { value: "Module" }));
const _404 = UNSAFE_withComponentProps(function NotFound() {
  return /* @__PURE__ */ jsxs("div", {
    className: "flex flex-col items-center text-center px-6 py-24",
    children: [/* @__PURE__ */ jsxs("div", {
      className: "relative w-64 h-64 mb-6",
      children: [/* @__PURE__ */ jsxs("svg", {
        viewBox: "0 0 260 260",
        className: "w-full h-full",
        children: [/* @__PURE__ */ jsx("circle", {
          cx: "130",
          cy: "130",
          r: "118",
          fill: "none",
          stroke: "#B5561F",
          strokeOpacity: "0.08",
          strokeWidth: "14"
        }), /* @__PURE__ */ jsx("circle", {
          cx: "130",
          cy: "130",
          r: "86",
          fill: "none",
          stroke: "#B5561F",
          strokeOpacity: "0.14",
          strokeWidth: "10"
        })]
      }), /* @__PURE__ */ jsx("div", {
        className: "absolute inset-0 flex flex-col items-center justify-center",
        children: /* @__PURE__ */ jsx("span", {
          className: "font-display text-6xl font-bold leading-none text-espresso",
          children: "404"
        })
      }), /* @__PURE__ */ jsxs("svg", {
        viewBox: "0 0 120 90",
        className: "absolute -bottom-3 left-1/2 -translate-x-1/2 w-28",
        children: [/* @__PURE__ */ jsxs("g", {
          transform: "rotate(-18 60 45)",
          children: [/* @__PURE__ */ jsx("path", {
            d: "M20 30 h55 a10 10 0 0 1 10 10 v6 a16 16 0 0 1 -16 16 H36 a16 16 0 0 1 -16 -16 Z",
            fill: "#B5561F"
          }), /* @__PURE__ */ jsx("path", {
            d: "M85 34 h8 a10 10 0 0 1 0 20 h-6",
            fill: "none",
            stroke: "#B5561F",
            strokeWidth: "5",
            strokeLinecap: "round"
          })]
        }), /* @__PURE__ */ jsx("ellipse", {
          cx: "30",
          cy: "78",
          rx: "22",
          ry: "5",
          fill: "#B5561F",
          opacity: "0.18"
        })]
      }), /* @__PURE__ */ jsxs("svg", {
        viewBox: "0 0 40 60",
        className: "absolute -bottom-2 left-[38%] w-10 opacity-70 motion-reduce:opacity-40",
        children: [/* @__PURE__ */ jsx("path", {
          className: "animate-[rise_3.2s_ease-in-out_infinite] motion-reduce:animate-none",
          d: "M6 55 C 2 45, 10 40, 6 30",
          fill: "none",
          stroke: "#7A6A5E",
          strokeWidth: "3",
          strokeLinecap: "round"
        }), /* @__PURE__ */ jsx("path", {
          className: "animate-[rise_3.2s_ease-in-out_.6s_infinite] motion-reduce:animate-none",
          d: "M18 55 C 14 45, 22 40, 18 28",
          fill: "none",
          stroke: "#7A6A5E",
          strokeWidth: "3",
          strokeLinecap: "round"
        }), /* @__PURE__ */ jsx("path", {
          className: "animate-[rise_3.2s_ease-in-out_1.2s_infinite] motion-reduce:animate-none",
          d: "M30 55 C 26 45, 34 40, 30 32",
          fill: "none",
          stroke: "#7A6A5E",
          strokeWidth: "3",
          strokeLinecap: "round"
        })]
      })]
    }), /* @__PURE__ */ jsx("h1", {
      className: "font-display text-4xl font-semibold mb-3",
      children: "This cup's been spilled"
    }), /* @__PURE__ */ jsx("p", {
      className: "text-muted-foreground max-w-md mb-8",
      children: "The page you're looking for isn't on the menu. It may have been moved, renamed, or never brewed in the first place."
    }), /* @__PURE__ */ jsxs("div", {
      className: "flex items-center gap-3",
      children: [/* @__PURE__ */ jsx(Button, {
        asChild: true,
        size: "lg",
        children: /* @__PURE__ */ jsxs(Link, {
          to: "/",
          children: ["Back to Home ", /* @__PURE__ */ jsx(ArrowRight, {
            className: "w-4 h-4"
          })]
        })
      }), /* @__PURE__ */ jsx(Button, {
        asChild: true,
        variant: "outline",
        size: "lg",
        children: /* @__PURE__ */ jsx(Link, {
          to: "/menu",
          children: "View Menu"
        })
      })]
    })]
  });
});
const route5 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: _404
}, Symbol.toStringTag, { value: "Module" }));
const serverManifest = { "entry": { "module": "/assets/entry.client-DgUj5RVL.js", "imports": ["/assets/jsx-runtime-CchIqwHx.js"], "css": [] }, "routes": { "root": { "id": "root", "parentId": void 0, "path": "", "index": void 0, "caseSensitive": void 0, "hasAction": false, "hasLoader": false, "hasClientAction": false, "hasClientLoader": false, "hasClientMiddleware": false, "hasDefaultExport": true, "hasErrorBoundary": true, "module": "/assets/root-CMhyQoh1.js", "imports": ["/assets/jsx-runtime-CchIqwHx.js", "/assets/cart-C_I0YqlE.js", "/assets/button-KG1jRsLW.js", "/assets/shopping-bag-BLrkasoo.js", "/assets/x-Bfz_AjdA.js", "/assets/input-DnFR4Bn1.js", "/assets/map-pin-RNNoJctj.js", "/assets/clock-xowebrY7.js", "/assets/check-6BL2ZNhO.js", "/assets/toast-D_ArlLoF.js"], "css": ["/assets/root-CioxLkQu.css"], "clientActionModule": void 0, "clientLoaderModule": void 0, "clientMiddlewareModule": void 0, "hydrateFallbackModule": void 0 }, "routes/home": { "id": "routes/home", "parentId": "root", "path": void 0, "index": true, "caseSensitive": void 0, "hasAction": false, "hasLoader": false, "hasClientAction": false, "hasClientLoader": false, "hasClientMiddleware": false, "hasDefaultExport": true, "hasErrorBoundary": false, "module": "/assets/home-ro_82Q8K.js", "imports": ["/assets/jsx-runtime-CchIqwHx.js", "/assets/button-KG1jRsLW.js", "/assets/product-card-BWVk_zdt.js", "/assets/menu-D6yQA5_c.js", "/assets/cart-C_I0YqlE.js", "/assets/toast-D_ArlLoF.js", "/assets/arrow-right-CINYz-Fo.js", "/assets/clock-xowebrY7.js", "/assets/gift-clRfdNfj.js"], "css": [], "clientActionModule": void 0, "clientLoaderModule": void 0, "clientMiddlewareModule": void 0, "hydrateFallbackModule": void 0 }, "routes/menu": { "id": "routes/menu", "parentId": "root", "path": "menu", "index": void 0, "caseSensitive": void 0, "hasAction": false, "hasLoader": false, "hasClientAction": false, "hasClientLoader": false, "hasClientMiddleware": false, "hasDefaultExport": true, "hasErrorBoundary": false, "module": "/assets/menu-DmbqrJoX.js", "imports": ["/assets/jsx-runtime-CchIqwHx.js", "/assets/input-DnFR4Bn1.js", "/assets/button-KG1jRsLW.js", "/assets/product-card-BWVk_zdt.js", "/assets/menu-D6yQA5_c.js", "/assets/x-Bfz_AjdA.js", "/assets/check-6BL2ZNhO.js", "/assets/cart-C_I0YqlE.js", "/assets/toast-D_ArlLoF.js"], "css": [], "clientActionModule": void 0, "clientLoaderModule": void 0, "clientMiddlewareModule": void 0, "hydrateFallbackModule": void 0 }, "routes/menu.$slug": { "id": "routes/menu.$slug", "parentId": "root", "path": "menu/:slug", "index": void 0, "caseSensitive": void 0, "hasAction": false, "hasLoader": true, "hasClientAction": false, "hasClientLoader": false, "hasClientMiddleware": false, "hasDefaultExport": true, "hasErrorBoundary": false, "module": "/assets/menu._slug-Ivbo8llD.js", "imports": ["/assets/jsx-runtime-CchIqwHx.js", "/assets/button-KG1jRsLW.js", "/assets/product-card-BWVk_zdt.js", "/assets/menu-D6yQA5_c.js", "/assets/quantity-stepper-DDLLowp3.js", "/assets/cart-C_I0YqlE.js", "/assets/toast-D_ArlLoF.js", "/assets/clock-xowebrY7.js", "/assets/shopping-bag-BLrkasoo.js", "/assets/check-6BL2ZNhO.js"], "css": [], "clientActionModule": void 0, "clientLoaderModule": void 0, "clientMiddlewareModule": void 0, "hydrateFallbackModule": void 0 }, "routes/checkout": { "id": "routes/checkout", "parentId": "root", "path": "checkout", "index": void 0, "caseSensitive": void 0, "hasAction": false, "hasLoader": false, "hasClientAction": false, "hasClientLoader": false, "hasClientMiddleware": false, "hasDefaultExport": true, "hasErrorBoundary": false, "module": "/assets/checkout-Bq651bbo.js", "imports": ["/assets/jsx-runtime-CchIqwHx.js", "/assets/button-KG1jRsLW.js", "/assets/input-DnFR4Bn1.js", "/assets/menu-D6yQA5_c.js", "/assets/quantity-stepper-DDLLowp3.js", "/assets/cart-C_I0YqlE.js", "/assets/map-pin-RNNoJctj.js", "/assets/shopping-bag-BLrkasoo.js", "/assets/arrow-right-CINYz-Fo.js", "/assets/clock-xowebrY7.js", "/assets/gift-clRfdNfj.js"], "css": [], "clientActionModule": void 0, "clientLoaderModule": void 0, "clientMiddlewareModule": void 0, "hydrateFallbackModule": void 0 }, "routes/404": { "id": "routes/404", "parentId": "root", "path": "*", "index": void 0, "caseSensitive": void 0, "hasAction": false, "hasLoader": false, "hasClientAction": false, "hasClientLoader": false, "hasClientMiddleware": false, "hasDefaultExport": true, "hasErrorBoundary": false, "module": "/assets/404-BM9pOv3f.js", "imports": ["/assets/jsx-runtime-CchIqwHx.js", "/assets/button-KG1jRsLW.js", "/assets/arrow-right-CINYz-Fo.js"], "css": [], "clientActionModule": void 0, "clientLoaderModule": void 0, "clientMiddlewareModule": void 0, "hydrateFallbackModule": void 0 } }, "url": "/assets/manifest-a45c84ea.js", "version": "a45c84ea", "sri": void 0 };
const assetsBuildDirectory = "build\\client";
const basename = "/";
const future = { "unstable_optimizeDeps": false, "v8_passThroughRequests": false, "v8_trailingSlashAwareDataRequests": false, "unstable_previewServerPrerendering": false, "v8_middleware": false, "v8_splitRouteModules": false, "v8_viteEnvironmentApi": false };
const ssr = true;
const isSpaMode = false;
const prerender = [];
const routeDiscovery = { "mode": "lazy", "manifestPath": "/__manifest" };
const publicPath = "/";
const entry = { module: entryServer };
const routes = {
  "root": {
    id: "root",
    parentId: void 0,
    path: "",
    index: void 0,
    caseSensitive: void 0,
    module: route0
  },
  "routes/home": {
    id: "routes/home",
    parentId: "root",
    path: void 0,
    index: true,
    caseSensitive: void 0,
    module: route1
  },
  "routes/menu": {
    id: "routes/menu",
    parentId: "root",
    path: "menu",
    index: void 0,
    caseSensitive: void 0,
    module: route2
  },
  "routes/menu.$slug": {
    id: "routes/menu.$slug",
    parentId: "root",
    path: "menu/:slug",
    index: void 0,
    caseSensitive: void 0,
    module: route3
  },
  "routes/checkout": {
    id: "routes/checkout",
    parentId: "root",
    path: "checkout",
    index: void 0,
    caseSensitive: void 0,
    module: route4
  },
  "routes/404": {
    id: "routes/404",
    parentId: "root",
    path: "*",
    index: void 0,
    caseSensitive: void 0,
    module: route5
  }
};
const allowedActionOrigins = false;
export {
  allowedActionOrigins,
  serverManifest as assets,
  assetsBuildDirectory,
  basename,
  entry,
  future,
  isSpaMode,
  prerender,
  publicPath,
  routeDiscovery,
  routes,
  ssr
};
