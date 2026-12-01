import { Link } from "react-router";
import { Plus, Snowflake, Flame, SlidersHorizontal } from "lucide-react";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { SmartImage } from "~/components/smart-image";
import { useCart } from "~/lib/cart";
import { toast } from "~/lib/toast";
import { formatPrice, type MenuItem } from "~/lib/menu";

export function defaultOptions(item: MenuItem) {
  if (item.kind === "drink") return "Small · Standard";
  if (item.kind === "beans") return "Whole bean";
  return "As is";
}

export function ProductCard({ item }: { item: MenuItem }) {
  const add = useCart((s) => s.add);
  const href = `/menu/${item.slug}`;

  const quickAdd = () => {
    add({
      slug: item.slug,
      name: item.name,
      img: item.img,
      unitPrice: item.price,
      options: defaultOptions(item),
    });
    toast({
      title: `${item.name} added`,
      description: defaultOptions(item),
      action: { label: "View order", href: "/checkout" },
    });
  };

  return (
    <article className="group flex flex-col rounded-2xl border border-border bg-white shadow-sm shadow-espresso/5 overflow-hidden transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-espresso/10">
      <Link to={href} className="relative block" tabIndex={-1} aria-hidden>
        <SmartImage
          src={item.img}
          alt=""
          className="aspect-square"
          imgClassName="transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute top-3 left-3 flex gap-1.5">
          {item.tag && <Badge variant="glass">{item.tag}</Badge>}
        </div>
        {item.temp && (
          <Badge
            variant="glass"
            className="absolute top-3 right-3"
          >
            {item.temp === "Iced" ? (
              <Snowflake className="w-3 h-3 text-sky-700" aria-hidden />
            ) : (
              <Flame className="w-3 h-3 text-caramel" aria-hidden />
            )}
            {item.temp}
          </Badge>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex justify-between items-start gap-3 mb-1.5">
          <h3 className="font-display text-lg font-semibold leading-snug">
            <Link to={href} className="hover:text-caramel-dark focus-visible:outline-none focus-visible:underline">
              {item.name}
            </Link>
          </h3>
          <span className="shrink-0 rounded-full bg-butter-light px-2.5 py-0.5 text-sm font-bold text-espresso tabular-nums">
            {formatPrice(item.price)}
          </span>
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed mb-5 flex-1">{item.desc}</p>

        <div className="flex gap-2">
          <Button onClick={quickAdd} size="sm" className="flex-1" aria-label={`Add ${item.name} to order`}>
            <Plus className="w-4 h-4" /> Add
          </Button>
          {item.kind !== "food" && (
            <Button asChild variant="outline" size="sm" className="flex-1">
              <Link to={href} aria-label={`Customize ${item.name}`}>
                <SlidersHorizontal className="w-3.5 h-3.5" /> Customize
              </Link>
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
