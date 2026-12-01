export type Category = "espresso" | "pinoy" | "noncoffee" | "merienda" | "beans";
export type Diet = "oat" | "decaf" | "vegan";
export type ItemKind = "drink" | "food" | "beans";

export interface MenuItem {
  slug: string;
  name: string;
  category: Category;
  kind: ItemKind;
  /** Price in Philippine pesos, VAT-inclusive */
  price: number;
  desc: string;
  long?: string;
  tag?: string;
  temp?: "Hot" | "Iced";
  diet: Diet[];
  img: string;
  popular?: boolean;
}

export const CATEGORIES: { id: Category; label: string; blurb: string }[] = [
  {
    id: "espresso",
    label: "Espresso Bar",
    blurb: "The café favourites — Spanish latte, sea salt, ube — pulled on a local Arabica–Barako blend.",
  },
  {
    id: "pinoy",
    label: "Kapeng Pinoy",
    blurb: "Proudly local beans from Batangas, Benguet and Sagada, brewed the way they deserve.",
  },
  {
    id: "noncoffee",
    label: "Non-Coffee",
    blurb: "Thick tablea tsokolate, fresh salabat and creamy matcha for the non-coffee crowd.",
  },
  {
    id: "merienda",
    label: "Merienda",
    blurb: "Freshly baked Filipino favourites, perfect with your kape.",
  },
  {
    id: "beans",
    label: "Local Beans",
    blurb: "Take Philippine coffee home. Roasted weekly, ground fresh for your brew method.",
  },
];

export const DIETS: { id: Diet; label: string }[] = [
  { id: "oat", label: "Oat milk friendly" },
  { id: "decaf", label: "Decaf available" },
  { id: "vegan", label: "Vegan" },
];

/** Photos live in /public/images/menu (not /public/menu, which would shadow the /menu route). */
const photo = (file: string) => `/images/menu/${encodeURIComponent(file)}`;

const IMG = {
  latte: "https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=900&q=80",
  beans: "https://images.unsplash.com/photo-1447933601403-0c6688de566e?w=900&q=80",
};

export const HERO_IMG = "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=1800&q=80";
export const CRAFT_IMG = IMG.beans;

export const MENU: MenuItem[] = [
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
    popular: true,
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
    popular: true,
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
    img: photo("SeaSalt_Latte.jpg"),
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
    img: photo("Caramel_Mac.jpg"),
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
    img: IMG.latte,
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
    img: photo("Americano.jpg"),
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
    popular: true,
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
    img: photo("Benguet.jpg"),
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
    img: photo("Sagada.jpg"),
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
    img: photo("Muscovado.jpg"),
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
    popular: true,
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
    img: photo("Matcha.jpg"),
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
    img: photo("Salabat.jpg"),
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
    popular: true,
  },
  {
    slug: "ube-cheese-pandesal",
    name: "Ube Cheese Pandesal",
    category: "merienda",
    kind: "food",
    price: 60,
    diet: [],
    desc: "Fluffy ube pandesal with a gooey cheese centre. Best eaten warm.",
    img: photo("Ube Cheese Pandesal.jpg"),
  },
  {
    slug: "banana-bread",
    name: "Saba Banana Bread",
    category: "merienda",
    kind: "food",
    price: 85,
    diet: [],
    desc: "Moist banana bread made with ripe saba and toasted walnuts.",
    img: photo("Banana_Bread.jpg"),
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
    img: photo("Batangas_Barako.jpg"),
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
    img: photo("Arabica.jpg"),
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
    img: photo("Arabica.jpg"),
  },
];

export function getItem(slug: string | undefined) {
  return MENU.find((i) => i.slug === slug);
}

/* ---------- customization options ---------- */

export interface Choice {
  label: string;
  extra: number;
}

export const SIZES: Choice[] = [
  { label: "Small · 12 oz", extra: 0 },
  { label: "Medium · 16 oz", extra: 20 },
  { label: "Large · 22 oz", extra: 40 },
];

export const MILKS: Choice[] = [
  { label: "Fresh", extra: 0 },
  { label: "Oat", extra: 40 },
  { label: "Almond", extra: 40 },
  { label: "Soy", extra: 30 },
  { label: "None", extra: 0 },
];

export const SWEETNESS = ["None", "Less", "Regular", "Extra"];
export const TEMPS = ["Warm", "Standard", "Extra hot"];

export const ADDONS: Choice[] = [
  { label: "Extra espresso shot", extra: 40 },
  { label: "Sea salt cream", extra: 35 },
  { label: "Muscovado syrup", extra: 25 },
  { label: "Caramel drizzle", extra: 25 },
];

export const GRINDS = ["Whole bean", "Espresso", "Pour-over", "French press"];

/** Philippine peso, e.g. ₱165 or ₱1,234.50 */
export function formatPrice(n: number) {
  const whole = Math.abs(n - Math.round(n)) < 0.005;
  return `₱${n.toLocaleString("en-PH", {
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: whole ? 0 : 2,
  })}`;
}
