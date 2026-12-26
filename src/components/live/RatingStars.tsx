"use client";

import { StarFilled, StarOutlined } from "@ant-design/icons";
import { useState } from "react";
import { liveApi } from "@/lib/api/live";
import { cn } from "@/lib/cn";
import { useAuth } from "@/providers/AuthProvider";

const WORDS = ["", "Not good", "Okay", "Good", "Very good", "Loved it!"];

/** 1–5 stars for a class the child attended. Saves on tap; tapping again changes the rating. */
export function RatingStars({
  sessionId,
  value,
  size = "md",
  tone = "light",
  onRated,
  center = false,
}: {
  sessionId: string;
  value: number | null;
  size?: "md" | "lg";
  tone?: "light" | "dark";
  onRated?: (stars: number) => void;
  center?: boolean;
}) {
  const { token } = useAuth();
  const [saved, setSaved] = useState<number | null>(value);
  const [hover, setHover] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const shown = hover || saved || 0;

  const rate = async (stars: number) => {
    if (!token || busy) return;
    const before = saved;
    setSaved(stars);
    setBusy(true);
    setError("");
    try {
      await liveApi(token).rate(sessionId, stars);
      onRated?.(stars);
    } catch (e) {
      setSaved(before);
      setError(e instanceof Error ? e.message : "Could not save your rating");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <div
        role="radiogroup"
        aria-label="Rate this class"
        className={cn("flex flex-wrap items-center gap-1", center && "justify-center")}
        onMouseLeave={() => setHover(0)}
      >
        {[1, 2, 3, 4, 5].map((n) => {
          const on = n <= shown;
          const Icon = on ? StarFilled : StarOutlined;
          return (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={saved === n}
              aria-label={`${n} star${n > 1 ? "s" : ""}: ${WORDS[n]}`}
              disabled={busy}
              onMouseEnter={() => setHover(n)}
              onFocus={() => setHover(n)}
              onBlur={() => setHover(0)}
              onClick={() => void rate(n)}
              className={cn(
                "inline-flex items-center justify-center rounded-lg transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary",
                size === "lg" ? "h-12 w-12 text-[2rem]" : "h-9 w-9 text-xl",
                on ? "text-amber-400" : tone === "dark" ? "text-white/35" : "text-zinc-300",
                !busy && "hover:scale-110",
              )}
            >
              <Icon aria-hidden />
            </button>
          );
        })}
        <span
          className={cn("ml-2 text-sm font-semibold", tone === "dark" ? "text-white/80" : "text-muted")}
          aria-live="polite"
        >
          {saved ? (hover && hover !== saved ? WORDS[hover] : "Thank you!") : hover ? WORDS[hover] : "Rate this class"}
        </span>
      </div>
      {error ? (
        <p role="alert" className="mt-1 text-xs font-semibold text-rose-500">
          {error}
        </p>
      ) : null}
    </div>
  );
}
