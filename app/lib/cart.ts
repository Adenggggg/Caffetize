import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export interface CartLine {
  id: string;
  slug: string;
  name: string;
  img: string;
  unitPrice: number;
  qty: number;
  /** Human-readable summary of chosen options, e.g. "Medium · Oat · Extra shot" */
  options: string;
}

interface CartState {
  lines: CartLine[];
  add: (line: Omit<CartLine, "id" | "qty">, qty?: number) => void;
  setQty: (id: string, qty: number) => void;
  remove: (id: string) => void;
  clear: () => void;
}

/** Philippine VAT. Menu prices are VAT-inclusive. */
export const VAT_RATE = 0.12;

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      add: (line, qty = 1) =>
        set((s) => {
          const id = `${line.slug}|${line.options}`;
          const existing = s.lines.find((l) => l.id === id);
          if (existing) {
            return {
              lines: s.lines.map((l) => (l.id === id ? { ...l, qty: l.qty + qty } : l)),
            };
          }
          return { lines: [...s.lines, { ...line, id, qty }] };
        }),
      setQty: (id, qty) =>
        set((s) => ({
          lines:
            qty <= 0
              ? s.lines.filter((l) => l.id !== id)
              : s.lines.map((l) => (l.id === id ? { ...l, qty } : l)),
        })),
      remove: (id) => set((s) => ({ lines: s.lines.filter((l) => l.id !== id) })),
      clear: () => set({ lines: [] }),
    }),
    {
      name: "caffetize-cart-php",
      storage: createJSONStorage(() => localStorage),
      // Rehydrated on the client after mount (see root.tsx) to avoid SSR mismatches.
      skipHydration: true,
    }
  )
);

export const cartCount = (s: CartState) => s.lines.reduce((n, l) => n + l.qty, 0);
export const cartSubtotal = (s: CartState) =>
  s.lines.reduce((n, l) => n + l.unitPrice * l.qty, 0);
