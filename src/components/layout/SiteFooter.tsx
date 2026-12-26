"use client";

import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { formatIndianMobileDisplay } from "@/lib/phoneDisplay";
import { footerNav, site, type FooterOrActionLink } from "@/lib/site-config";
import { useBookDemoFlow } from "@/providers/BookDemoFlowProvider";

function isBookDemoAction(link: FooterOrActionLink): link is { label: string; openBookDemo: true } {
  return "openBookDemo" in link && link.openBookDemo === true;
}

export function SiteFooter() {
  const { openPicker } = useBookDemoFlow();
  const linkClass = "text-left text-sm text-slate-600 transition hover:text-orange-600";

  return (
    <footer className="border-t border-slate-200 bg-gradient-to-b from-white to-orange-50/60">
      <div className="mx-auto max-w-[1180px] px-4 pb-10 pt-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_2fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-600">
              {site.tagline}. Live online classes for Class 1–8 in Maths, Science and English, taught by
              mentors from IIT & NIT.
            </p>
            <div className="mt-6 space-y-3">
              <a href={`tel:+91${site.counsellorPhoneNational10}`} className="flex items-center gap-3 text-sm font-semibold text-slate-800 hover:text-orange-600">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-base shadow-sm ring-1 ring-slate-200" aria-hidden>
                  📞
                </span>
                {formatIndianMobileDisplay(site.counsellorPhoneNational10)}
              </a>
              <a href={`mailto:${site.contactEmail}`} className="flex items-center gap-3 text-sm font-semibold text-slate-800 hover:text-orange-600">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-base shadow-sm ring-1 ring-slate-200" aria-hidden>
                  ✉️
                </span>
                {site.contactEmail}
              </a>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-10 sm:grid-cols-4">
            {footerNav.map((group) => (
              <div key={group.title}>
                <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-slate-900">{group.title}</p>
                <ul className="mt-4 space-y-3">
                  {group.links.map((link) => (
                    <li key={isBookDemoAction(link) ? "book-demo" : link.href}>
                      {isBookDemoAction(link) ? (
                        <button type="button" onClick={() => openPicker()} className={linkClass}>
                          {link.label}
                        </button>
                      ) : (
                        <Link href={link.href} className={linkClass}>
                          {link.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-14 flex flex-col items-center justify-between gap-3 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {site.name}. All rights reserved.
          </p>
          <p>Made with ❤️{" "}in India for curious kids</p>
        </div>
      </div>
    </footer>
  );
}
