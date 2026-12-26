import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type SectionProps = {
  id?: string;
  children: ReactNode;
  className?: string;
  containerClassName?: string;
  as?: "section" | "div";
};

export function Section({
  id,
  children,
  className,
  containerClassName,
  as: Tag = "section",
}: SectionProps) {
  return (
    <Tag id={id} className={cn("px-4 py-10 sm:px-6 lg:px-8 lg:py-14", className)}>
      <div
        className={cn(
          "mx-auto w-full max-w-[1180px]",
          containerClassName,
        )}
      >
        {children}
      </div>
    </Tag>
  );
}
