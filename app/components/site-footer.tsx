import { useState } from "react";
import { Link } from "react-router";
import { Clock, MapPin, Phone, Coffee, Instagram, Facebook, Mail, Check } from "lucide-react";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";

function Newsletter() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "error" | "done">("idle");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(/^\S+@\S+\.\S+$/.test(email) ? "done" : "error");
  };

  if (status === "done") {
    return (
      <p className="flex items-center gap-2 rounded-2xl bg-sage-light px-4 py-3 text-sm font-medium text-sage">
        <Check className="h-4 w-4" /> You're in! Watch your inbox for brew club perks.
      </p>
    );
  }

  return (
    <form onSubmit={submit} noValidate>
      <label htmlFor="newsletter" className="sr-only">Email address</label>
      <div className="flex gap-2">
        <Input
          id="newsletter"
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (status === "error") setStatus("idle");
          }}
          aria-invalid={status === "error"}
          aria-describedby={status === "error" ? "newsletter-error" : undefined}
          className="bg-white/10 border-white/20 text-cream placeholder:text-cream/50 hover:border-white/40"
        />
        <Button type="submit" variant="light" className="bg-butter hover:bg-white">Join</Button>
      </div>
      {status === "error" && (
        <p id="newsletter-error" className="mt-2 text-xs text-butter">
          Please enter a valid email address.
        </p>
      )}
    </form>
  );
}

export function SiteFooter() {
  return (
    <footer id="visit" className="bg-espresso text-cream">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.2fr_1fr_1fr]">
        <div>
          <Link to="/" className="mb-4 flex items-center gap-2.5 font-display text-xl font-semibold">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-caramel text-white">
              <Coffee className="h-5 w-5" aria-hidden />
            </span>
            Caffetize
          </Link>
          <p className="mb-5 max-w-xs text-sm leading-relaxed text-cream/70">
            Small-batch coffee, roasted with care and served without the rush.
          </p>
          <div className="flex gap-2">
            {[
              { Icon: Instagram, label: "Instagram" },
              { Icon: Facebook, label: "Facebook" },
              { Icon: Mail, label: "Email us" },
            ].map(({ Icon, label }) => (
              <a
                key={label}
                href="#"
                aria-label={label}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-cream/80 transition-colors hover:bg-caramel hover:text-white"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h3 className="mb-4 font-display text-lg">Visit us</h3>
          <ul className="space-y-3 text-sm text-cream/75">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-butter" aria-hidden />
              88 Maginhawa St., Teachers Village, Quezon City
            </li>
            <li className="flex gap-3">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-butter" aria-hidden />
              <span>
                Mon – Fri · 7am – 8pm
                <br />
                Sat – Sun · 8am – 9pm
              </span>
            </li>
            <li className="flex gap-3">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-butter" aria-hidden />
              0917 123 4567
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-2 font-display text-lg">Brew club</h3>
          <p className="mb-4 text-sm text-cream/70">
            New roasts, members-only beans, and a free drink on your birthday.
          </p>
          <Newsletter />
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-6xl px-4 py-6 text-center text-xs text-cream/50 sm:px-6">
          © {new Date().getFullYear()} Caffetize Artisan Coffee. All rights reserved.
          <span aria-hidden> · </span>
          <Link to="/admin" className="underline-offset-4 hover:text-cream hover:underline">
            Staff
          </Link>
        </p>
      </div>
    </footer>
  );
}
