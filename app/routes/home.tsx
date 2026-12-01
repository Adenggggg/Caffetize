import { Link } from "react-router";
import { ArrowRight, Clock, Leaf, Gift, Star, Plus } from "lucide-react";
import { Button } from "~/components/ui/button";
import { Badge } from "~/components/ui/badge";
import { ProductCard, defaultOptions } from "~/components/product-card";
import { SmartImage } from "~/components/smart-image";
import { useCart } from "~/lib/cart";
import { toast } from "~/lib/toast";
import { CATEGORIES, CRAFT_IMG, HERO_IMG, MENU, formatPrice, getItem } from "~/lib/menu";

export function meta() {
  return [
    { title: "Caffetize — Artisan Coffee" },
    { name: "description", content: "Small-batch coffee, ready for pickup in minutes." },
  ];
}

const PERKS = [
  { Icon: Clock, title: "Ready in ~5 min", text: "Order ahead and skip the line." },
  { Icon: Leaf, title: "Ethically sourced", text: "Direct trade with farms we know." },
  { Icon: Gift, title: "Earn rewards", text: "Every 10th drink is on us." },
];

const PICK_PRICE = 140;

export default function Home() {
  const featured = MENU.filter((i) => i.popular).slice(0, 4);
  const pick = getItem("barako-muscovado-latte")!;
  const add = useCart((s) => s.add);

  const addPick = () => {
    add({ slug: pick.slug, name: pick.name, img: pick.img, unitPrice: PICK_PRICE, options: defaultOptions(pick) });
    toast({ title: `${pick.name} added`, action: { label: "View order", href: "/checkout" } });
  };

  return (
    <div>
      {/* Hero */}
      <section className="px-4 pt-4 sm:px-6">
        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl bg-espresso">
          <img
            src={HERO_IMG}
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-ink/90 via-ink/60 to-transparent" />
          <div className="relative max-w-xl px-6 py-16 sm:px-12 sm:py-24 text-cream animate-fade-up">
            <Badge variant="butter" className="mb-5">
              <Star className="h-3 w-3 fill-current" aria-hidden /> 4.9 from 2,000+ suki
            </Badge>
            <h1 className="mb-4 font-display text-4xl font-semibold leading-tight sm:text-6xl">
              Kape muna?
              <br />
              <span className="italic text-butter">We'll have it ready.</span>
            </h1>
            <p className="mb-8 max-w-md text-base text-cream/85 sm:text-lg">
              Proudly Pinoy coffee — Batangas Barako, Benguet and Sagada
              Arabica — roasted in small batches. Order ahead and skip the line.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link to="/menu">
                  Start your order <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="ghost" className="text-cream hover:bg-white/10">
                <Link to="/#visit">Find us</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Perks */}
      <section className="mx-auto grid max-w-6xl gap-3 px-4 py-8 sm:grid-cols-3 sm:px-6">
        {PERKS.map(({ Icon, title, text }) => (
          <div key={title} className="flex items-center gap-4 rounded-2xl bg-white p-4 border border-border">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sage-light text-sage">
              <Icon className="h-5 w-5" aria-hidden />
            </span>
            <div>
              <p className="font-semibold">{title}</p>
              <p className="text-sm text-muted-foreground">{text}</p>
            </div>
          </div>
        ))}
      </section>

      {/* Browse by category */}
      <section className="mx-auto max-w-6xl px-4 pb-4 sm:px-6" aria-labelledby="browse">
        <h2 id="browse" className="sr-only">Browse by category</h2>
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
          {CATEGORIES.map((c) => (
            <Link
              key={c.id}
              to={`/menu?category=${c.id}`}
              className="shrink-0 rounded-full border border-border bg-white px-4 py-2 text-sm font-medium text-espresso transition-colors hover:border-caramel hover:bg-caramel-light hover:text-caramel-dark"
            >
              {c.label}
            </Link>
          ))}
        </div>
      </section>

      {/* Featured */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="mb-1 text-xs font-bold uppercase tracking-widest text-caramel">Most loved</p>
            <h2 className="font-display text-3xl font-semibold sm:text-4xl">Today's favourites</h2>
          </div>
          <Button asChild variant="link" className="hidden sm:inline-flex">
            <Link to="/menu">
              See full menu <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((item) => (
            <ProductCard key={item.slug} item={item} />
          ))}
        </div>

        <Button asChild variant="outline" className="mt-6 w-full sm:hidden">
          <Link to="/menu">See full menu</Link>
        </Button>
      </section>

      {/* Barista's pick */}
      <section className="mx-auto max-w-6xl px-4 pb-12 sm:px-6">
        <div className="grid overflow-hidden rounded-3xl bg-caramel-light md:grid-cols-2">
          <SmartImage src={pick.img} alt={pick.name} className="h-72 md:h-full md:min-h-96" />
          <div className="flex flex-col justify-center p-8 sm:p-12">
            <Badge variant="caramel" className="mb-4 w-fit bg-white">Barista's pick · this week</Badge>
            <h2 className="mb-3 font-display text-3xl font-semibold">{pick.name}</h2>
            <p className="mb-6 text-espresso/80 leading-relaxed">
              “Barako is strong, but with fresh milk and Negros muscovado it turns
              smooth and caramelly. It tastes like the kape at lola's house — just
              a little fancier.”
              <span className="mt-2 block text-sm font-semibold text-caramel-dark">— Bea, head barista</span>
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Button onClick={addPick} size="lg">
                <Plus className="h-4 w-4" /> Add for {formatPrice(PICK_PRICE)}
              </Button>
              <span className="text-sm text-muted-foreground">
                <span className="line-through">{formatPrice(pick.price)}</span> · Save {formatPrice(pick.price - PICK_PRICE)} this week
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Story */}
      <section id="story" className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 md:grid-cols-2">
        <div>
          <p className="mb-1 text-xs font-bold uppercase tracking-widest text-sage">Our story</p>
          <h2 className="mb-4 font-display text-3xl font-semibold sm:text-4xl">Kapeng Pinoy, done right.</h2>
          <p className="mb-4 text-muted-foreground leading-relaxed">
            We started Caffetize in a 6-seat corner shop in Maginhawa with one
            goal: show off how good Philippine coffee can be. We buy directly from
            farmers in Batangas, Benguet and Sagada, roast in small batches every
            week, and pay fair prices for every kilo.
          </p>
          <ul className="mb-6 grid grid-cols-3 gap-4 text-center">
            {[
              ["12", "partner farms"],
              ["100%", "local beans"],
              ["2016", "brewing since"],
            ].map(([n, l]) => (
              <li key={l} className="rounded-2xl bg-white border border-border px-2 py-4">
                <p className="font-display text-2xl font-semibold text-caramel">{n}</p>
                <p className="text-xs text-muted-foreground">{l}</p>
              </li>
            ))}
          </ul>
        </div>
        <SmartImage src={CRAFT_IMG} alt="Freshly roasted coffee beans" className="h-72 rounded-3xl md:h-96" />
      </section>
    </div>
  );
}
