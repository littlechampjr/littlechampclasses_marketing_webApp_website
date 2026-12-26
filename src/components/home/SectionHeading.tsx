import { cn } from "@/lib/cn";

/** Shared section title: small coloured eyebrow, bold title and an optional line of text. */
export function SectionHeading({
  eyebrow,
  title,
  text,
  align = "center",
  dark = false,
  className,
}: {
  eyebrow: string;
  title: React.ReactNode;
  text?: React.ReactNode;
  align?: "center" | "left";
  dark?: boolean;
  className?: string;
}) {
  return (
    <div className={cn(align === "center" ? "mx-auto max-w-3xl text-center" : "max-w-2xl", className)}>
      <p className={cn("text-xs font-extrabold uppercase tracking-[0.16em]", dark ? "text-orange-300" : "text-orange-600")}>
        {eyebrow}
      </p>
      <h2
        className={cn(
          "mt-3 font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-[2.6rem]",
          dark ? "text-white" : "text-slate-950",
        )}
      >
        {title}
      </h2>
      {text ? (
        <p className={cn("mt-4 text-base leading-relaxed sm:text-lg", dark ? "text-slate-300" : "text-slate-600")}>{text}</p>
      ) : null}
    </div>
  );
}
