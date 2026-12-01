import { useState } from "react";
import { Coffee } from "lucide-react";
import { cn } from "~/lib/utils";

/** <img> with a soft branded placeholder while loading and if the image fails. */
export function SmartImage({
  src,
  alt,
  className,
  imgClassName,
}: {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
}) {
  const [state, setState] = useState<"loading" | "ok" | "error">("loading");

  return (
    <div className={cn("relative overflow-hidden bg-latte/60", className)}>
      {state !== "ok" && (
        <div className="absolute inset-0 flex items-center justify-center text-espresso/30">
          <Coffee className={cn("w-8 h-8", state === "loading" && "animate-pulse")} aria-hidden />
        </div>
      )}
      {state !== "error" && (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          onLoad={() => setState("ok")}
          onError={() => setState("error")}
          ref={(el) => {
            // Image may already be cached before hydration attaches onLoad.
            if (el?.complete && el.naturalWidth > 0 && state === "loading") setState("ok");
          }}
          className={cn(
            "relative w-full h-full object-cover transition-opacity duration-500",
            state === "ok" ? "opacity-100" : "opacity-0",
            imgClassName
          )}
        />
      )}
    </div>
  );
}
