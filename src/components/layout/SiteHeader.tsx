"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { cn } from "@/lib/cn";
import { formatIndianMobileDisplay } from "@/lib/phoneDisplay";
import { accountNav, classBands, programNav, site } from "@/lib/site-config";
import { useAuth } from "@/providers/AuthProvider";
import { useBookDemoFlow } from "@/providers/BookDemoFlowProvider";

const phoneHref = `tel:+91${site.counsellorPhoneNational10}`;

function Chevron({ open }: { open?: boolean }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden
      className={cn("h-4 w-4 transition-transform duration-200", open && "rotate-180")}
    >
      <path d="M5.23 7.21a.75.75 0 011.06.02L10 11.06l3.71-3.83a.75.75 0 111.08 1.04l-4.25 4.39a.75.75 0 01-1.08 0L5.21 8.27a.75.75 0 01.02-1.06z" />
    </svg>
  );
}

function PhoneIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden className={className}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106a1.125 1.125 0 00-1.173.417l-.97 1.293a1.125 1.125 0 01-1.21.38 12.035 12.035 0 01-7.143-7.143 1.125 1.125 0 01.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z"
      />
    </svg>
  );
}

/** Closes a popover when the user clicks outside it or presses Escape. */
function useDismiss(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) close();
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close]);
  return ref;
}

function CoursesMenu({ onNavigate }: { onNavigate: () => void }) {
  const { openPicker } = useBookDemoFlow();
  return (
    <div className="grid w-[640px] grid-cols-[1.35fr_1fr] overflow-hidden rounded-2xl border border-black/5 bg-white shadow-[0_24px_60px_-20px_rgba(15,23,42,0.35)]">
      <div className="p-3">
        <p className="px-3 pb-2 pt-1 text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">Programs</p>
        <ul>
          {programNav.map((p) => (
            <li key={p.href}>
              <Link
                href={p.href}
                onClick={onNavigate}
                className="flex items-start gap-3 rounded-xl p-3 transition hover:bg-slate-50"
              >
                <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg", p.tone)} aria-hidden>
                  {p.icon}
                </span>
                <span>
                  <span className="block text-sm font-bold text-slate-900">{p.label}</span>
                  <span className="mt-0.5 block text-xs leading-snug text-slate-500">{p.blurb}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div className="flex flex-col bg-gradient-to-b from-orange-50 to-amber-50/60 p-5">
        <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-orange-700/70">By class</p>
        <ul className="mt-3 space-y-2">
          {classBands.map((b) => (
            <li key={b.label}>
              <Link
                href={b.href}
                onClick={onNavigate}
                className="flex items-center justify-between rounded-xl bg-white/80 px-3 py-2.5 text-sm ring-1 ring-orange-100 transition hover:ring-orange-300"
              >
                <span className="font-bold text-slate-900">{b.label}</span>
                <span className="text-xs text-slate-500">{b.hint}</span>
              </Link>
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={() => {
            onNavigate();
            openPicker();
          }}
          className="mt-auto rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-slate-800"
        >
          Book a demo class →
        </button>
      </div>
    </div>
  );
}

function AccountMenu({ name, onLogout }: { name: string; onLogout: () => void }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const ref = useDismiss(open, close);
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Account menu for ${name}`}
        onClick={() => setOpen((v) => !v)}
        className="flex h-10 items-center gap-2 rounded-full border border-slate-200 bg-white pl-1 pr-2.5 text-sm font-semibold text-slate-800 transition hover:border-slate-300"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-orange-500 font-display text-sm font-extrabold text-white">
          {name.charAt(0).toUpperCase()}
        </span>
        <span className="hidden max-w-[7rem] truncate 2xl:inline">{name}</span>
        <Chevron open={open} />
      </button>
      {open ? (
        <div
          role="menu"
          className="absolute right-0 top-full mt-2 w-60 overflow-hidden rounded-2xl border border-black/5 bg-white p-1.5 shadow-[0_24px_60px_-20px_rgba(15,23,42,0.35)]"
        >
          <p className="px-3 pb-2 pt-2 text-xs text-slate-500">
            Signed in as <span className="font-semibold text-slate-800">{name}</span>
          </p>
          {accountNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              role="menuitem"
              onClick={close}
              className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <span aria-hidden className="w-5 text-center">{item.icon}</span>
              {item.label}
            </Link>
          ))}
          <div className="my-1.5 h-px bg-slate-100" />
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              close();
              onLogout();
            }}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50"
          >
            <span aria-hidden className="w-5 text-center">↩</span>
            Log out
          </button>
        </div>
      ) : null}
    </div>
  );
}

export function SiteHeader() {
  const { user, logout, loading } = useAuth();
  const pathname = usePathname();
  // Menus remember the page they were opened on, so they close by themselves after navigation.
  const [mobileFor, setMobileFor] = useState<string | null>(null);
  const [coursesFor, setCoursesFor] = useState<string | null>(null);
  const mobileOpen = mobileFor === pathname;
  const coursesOpen = coursesFor === pathname;
  const setMobileOpen = (v: boolean | ((o: boolean) => boolean)) =>
    setMobileFor((cur) => ((typeof v === "function" ? v(cur === pathname) : v) ? pathname : null));
  const setCoursesOpen = (v: boolean | ((o: boolean) => boolean)) =>
    setCoursesFor((cur) => ((typeof v === "function" ? v(cur === pathname) : v) ? pathname : null));
  const [scrolled, setScrolled] = useState(false);
  const closeCourses = () => setCoursesOpen(false);
  const coursesRef = useDismiss(coursesOpen, closeCourses);
  const signedIn = !loading && Boolean(user);
  const childName = user?.childName?.trim() || "Learner";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const linkClass = (href: string) =>
    cn(
      "whitespace-nowrap rounded-lg px-3 py-2 text-[0.94rem] font-semibold transition",
      pathname === href ? "text-orange-600" : "text-slate-700 hover:text-slate-950",
    );

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b transition-shadow",
        // A backdrop filter would trap the fixed mobile menu inside the header, so drop it while the menu is open.
        mobileOpen ? "bg-white" : "bg-white/90 backdrop-blur-xl",
        scrolled ? "border-slate-200/80 shadow-[0_6px_24px_-16px_rgba(15,23,42,0.35)]" : "border-transparent",
      )}
    >
      <div className="mx-auto flex h-16 max-w-[1180px] items-center gap-4 px-4 sm:px-6 lg:h-[72px] lg:px-8">
        <Logo />

        <nav aria-label="Main" className="hidden flex-1 items-center gap-1 lg:flex">
          <div ref={coursesRef} className="relative">
            <button
              type="button"
              aria-expanded={coursesOpen}
              aria-haspopup="true"
              onClick={() => setCoursesOpen((v) => !v)}
              className={cn(
                "flex items-center gap-1 whitespace-nowrap rounded-lg px-3 py-2 text-[0.94rem] font-semibold transition",
                coursesOpen || pathname.startsWith("/programs") ? "text-orange-600" : "text-slate-700 hover:text-slate-950",
              )}
            >
              Courses
              <Chevron open={coursesOpen} />
            </button>
            {coursesOpen ? (
              <div className="absolute left-0 top-full pt-3">
                <CoursesMenu onNavigate={closeCourses} />
              </div>
            ) : null}
          </div>
          <Link href="/fun-zone" className={linkClass("/fun-zone")}>
            Fun Zone
            <span className="ml-1.5 rounded-full bg-orange-100 px-1.5 py-0.5 align-middle text-[10px] font-bold uppercase tracking-wide text-orange-700">
              New
            </span>
          </Link>
          {signedIn ? (
            <>
              <Link href="/class-videos" className={linkClass("/class-videos")}>
                Class videos
              </Link>
              <Link href="/report-card" className={linkClass("/report-card")}>
                Report card
              </Link>
            </>
          ) : (
            <>
              <Link href="/tests" className={linkClass("/tests")}>
                Practice tests
              </Link>
              <Link href="/contact" className={linkClass("/contact")}>
                Contact
              </Link>
            </>
          )}
        </nav>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <a
            href={phoneHref}
            className="hidden items-center gap-2 whitespace-nowrap rounded-full px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 xl:flex"
          >
            <PhoneIcon className="h-4 w-4 text-orange-500" />
            {formatIndianMobileDisplay(site.counsellorPhoneNational10)}
          </a>
          {loading ? (
            <span className="h-10 w-28 animate-pulse rounded-full bg-slate-100" aria-hidden />
          ) : signedIn ? (
            <>
              <Link
                href="/dashboard"
                className="hidden h-10 items-center whitespace-nowrap rounded-full bg-orange-500 px-5 text-sm font-bold text-white shadow-[0_8px_20px_-8px_rgba(249,115,22,0.8)] transition hover:bg-orange-600 sm:inline-flex"
              >
                My classes
              </Link>
              <div className="hidden lg:block">
                <AccountMenu name={childName} onLogout={logout} />
              </div>
            </>
          ) : (
            <Link
              href="/login"
              className="inline-flex h-10 items-center whitespace-nowrap rounded-full bg-orange-500 px-4 text-sm font-bold text-white shadow-[0_8px_20px_-8px_rgba(249,115,22,0.8)] transition hover:bg-orange-600 sm:px-5"
            >
              Login<span className="hidden sm:inline">&nbsp;/ Register</span>
            </Link>
          )}
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-800 lg:hidden"
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            onClick={() => setMobileOpen((v) => !v)}
          >
            <span className="sr-only">{mobileOpen ? "Close menu" : "Open menu"}</span>
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
              {mobileOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div
          id="mobile-menu"
          className="fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto border-t border-slate-100 bg-white px-4 pb-10 pt-4 sm:px-6 lg:hidden"
        >
          {signedIn ? (
            <div className="mb-5 flex items-center gap-3 rounded-2xl bg-gradient-to-r from-orange-50 to-amber-50 p-4">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-orange-500 font-display text-lg font-extrabold text-white">
                {childName.charAt(0).toUpperCase()}
              </span>
              <div className="min-w-0">
                <p className="truncate font-display text-base font-extrabold text-slate-900">Hi, {childName}!</p>
                <p className="text-xs text-slate-500">Your classes and progress are one tap away.</p>
              </div>
            </div>
          ) : null}

          {signedIn ? (
            <>
              <p className="px-1 text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">My learning</p>
              <ul className="mt-2 grid grid-cols-2 gap-2">
                {accountNav.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="flex items-center gap-2.5 rounded-xl border border-slate-100 bg-white px-3 py-3 text-sm font-semibold text-slate-800 shadow-sm"
                    >
                      <span aria-hidden>{item.icon}</span>
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          ) : null}

          <p className="mt-6 px-1 text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400">Courses</p>
          <ul className="mt-2 space-y-1">
            {programNav.map((p) => (
              <li key={p.href}>
                <Link href={p.href} className="flex items-center gap-3 rounded-xl p-2.5 hover:bg-slate-50">
                  <span className={cn("flex h-10 w-10 items-center justify-center rounded-xl text-lg", p.tone)} aria-hidden>
                    {p.icon}
                  </span>
                  <span>
                    <span className="block text-sm font-bold text-slate-900">{p.label}</span>
                    <span className="block text-xs text-slate-500">{p.blurb}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          {!signedIn ? (
            <ul className="mt-4 space-y-1 border-t border-slate-100 pt-4">
              {[
                { icon: "🚀", label: "Fun Zone", href: "/fun-zone" },
                { icon: "📝", label: "Practice tests", href: "/tests" },
                { icon: "✉️", label: "Contact us", href: "/contact" },
              ].map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50">
                    <span aria-hidden className="w-5 text-center">
                      {l.icon}
                    </span>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}

          <a
            href={phoneHref}
            className="mt-6 flex items-center justify-center gap-2 rounded-2xl border border-slate-200 py-3.5 text-sm font-bold text-slate-800"
          >
            <PhoneIcon className="h-4 w-4 text-orange-500" />
            Talk to a counsellor · {formatIndianMobileDisplay(site.counsellorPhoneNational10)}
          </a>
          {signedIn ? (
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                logout();
              }}
              className="mt-3 w-full rounded-2xl py-3 text-sm font-semibold text-red-600 hover:bg-red-50"
            >
              Log out
            </button>
          ) : null}
        </div>
      ) : null}
      <p className="sr-only">{site.tagline}</p>
    </header>
  );
}
