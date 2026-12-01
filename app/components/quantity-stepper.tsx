import { Minus, Plus, Trash2 } from "lucide-react";
import { cn } from "~/lib/utils";

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 20,
  allowRemove = false,
  label = "Quantity",
  size = "default",
}: {
  value: number;
  onChange: (n: number) => void;
  min?: number;
  max?: number;
  /** Show a trash icon instead of minus when at 1, and allow going to 0. */
  allowRemove?: boolean;
  label?: string;
  size?: "default" | "sm";
}) {
  const atMin = value <= min;
  const showTrash = allowRemove && value === 1;
  const btn = cn(
    "flex items-center justify-center rounded-full text-espresso transition-colors hover:bg-caramel-light hover:text-caramel-dark disabled:opacity-40 disabled:hover:bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
    size === "sm" ? "w-7 h-7" : "w-9 h-9"
  );
  const icon = size === "sm" ? "w-3.5 h-3.5" : "w-4 h-4";

  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex items-center rounded-full border border-input bg-white p-0.5"
    >
      <button
        type="button"
        className={btn}
        onClick={() => onChange(value - 1)}
        disabled={atMin && !showTrash}
        aria-label={showTrash ? "Remove item" : "Decrease quantity"}
      >
        {showTrash ? <Trash2 className={icon} /> : <Minus className={icon} />}
      </button>
      <span
        className={cn("text-center font-semibold tabular-nums", size === "sm" ? "w-6 text-sm" : "w-8")}
        aria-live="polite"
      >
        {value}
      </span>
      <button
        type="button"
        className={btn}
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label="Increase quantity"
      >
        <Plus className={icon} />
      </button>
    </div>
  );
}
