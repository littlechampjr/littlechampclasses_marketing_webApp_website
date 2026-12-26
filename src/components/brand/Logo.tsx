import Image from "next/image";
import Link from "next/link";
import { site } from "@/lib/site-config";
import { cn } from "@/lib/cn";

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("flex shrink-0 items-center", className)} aria-label={`${site.name} home`}>
      <Image
        src={`/playful-little-champ-logo.png?v=${site.playfulLittleChampLogoVersion}`}
        alt={site.name}
        width={740}
        height={179}
        priority
        sizes="200px"
        className="h-10 w-auto sm:h-12"
      />
    </Link>
  );
}
