"use client";

import { DownOutlined } from "@ant-design/icons";
import { Dropdown, type MenuProps } from "antd";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { accountNav, learnerNav, mainNav, site } from "@/lib/site-config";
import { cn } from "@/lib/cn";
import { useAuth } from "@/providers/AuthProvider";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { user, logout, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const signedIn = !loading && Boolean(user);
  const nav = signedIn ? [...mainNav.filter((n) => n.href.startsWith("/")), ...learnerNav, ...mainNav.filter((n) => !n.href.startsWith("/"))] : mainNav;
  const childName = user?.childName?.trim() || "Learner";

  const menu: MenuProps = {
    items: [
      ...accountNav.map((item) => ({ key: item.href, label: item.label })),
      { type: "divider" as const },
      { key: "/delete-account", label: "Delete account" },
      { key: "logout", label: "Log out", danger: true },
    ],
    onClick: ({ key }) => {
      if (key === "logout") logout();
      else router.push(key);
    },
  };

  return (
    <header className="sticky top-0 z-50 border-b border-border-soft bg-card/95 shadow-sm backdrop-blur-md">
      <div className="relative mx-auto flex min-h-[5rem] max-w-[1248px] items-center justify-between gap-4 px-4 py-2 sm:min-h-[5.25rem] sm:px-6 sm:py-2.5 xl:gap-6">
        <Logo />

        <nav
          id="mobile-nav"
          className={cn(
            "absolute left-0 right-0 top-full z-40 max-h-[min(70vh,calc(100dvh-5rem))] overflow-y-auto border-b border-border-soft bg-card p-4 shadow-lg xl:static xl:z-auto xl:max-h-none xl:overflow-visible xl:border-0 xl:bg-transparent xl:p-0 xl:shadow-none",
            open ? "flex flex-col" : "hidden xl:flex xl:flex-1 xl:flex-row xl:items-center xl:justify-end",
          )}
          aria-label="Main"
        >
          <ul className="flex flex-col gap-0.5 xl:flex-row xl:items-center xl:gap-1">
            {nav.map((item) => {
              const active = pathname === item.href;
              const fun = item.href === "/fun-zone";
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "block whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-semibold transition hover:bg-surface-subtle hover:text-foreground xl:py-2",
                      active ? "bg-surface-subtle text-primary" : "text-foreground/85",
                      fun && !active && "text-primary",
                    )}
                    onClick={() => setOpen(false)}
                  >
                    {fun ? (
                      <span className="mr-1" aria-hidden>
                        🚀
                      </span>
                    ) : null}
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="mt-4 flex flex-col gap-2 border-t border-border-soft pt-4 xl:ml-2 xl:mt-0 xl:flex-row xl:items-center xl:border-0 xl:pt-0">
            {signedIn ? (
              <>
                <Link
                  href="/dashboard"
                  className="inline-flex min-h-11 items-center justify-center whitespace-nowrap rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground shadow-md shadow-primary/20 transition hover:opacity-95 xl:min-h-10"
                  onClick={() => setOpen(false)}
                >
                  Dashboard
                </Link>
                {/* Small screens: the account links sit in the open menu. */}
                <ul className="grid grid-cols-2 gap-1 xl:hidden" aria-label="My account">
                  {accountNav
                    .filter((item) => item.href !== "/dashboard" && !learnerNav.some((n) => n.href === item.href))
                    .map((item) => (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-foreground/85 hover:bg-surface-subtle"
                          onClick={() => setOpen(false)}
                        >
                          {item.label}
                        </Link>
                      </li>
                    ))}
                  <li>
                    <button
                      type="button"
                      className="w-full rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-muted hover:text-foreground"
                      onClick={() => {
                        logout();
                        setOpen(false);
                      }}
                    >
                      Log Out
                    </button>
                  </li>
                </ul>
                <Dropdown menu={menu} trigger={["click"]} placement="bottomRight">
                  <button
                    type="button"
                    aria-label={`Account menu for ${childName}`}
                    className="hidden h-10 items-center gap-2 rounded-full border border-border-soft bg-card py-1 pl-1 pr-2.5 text-sm font-semibold text-foreground transition hover:border-primary/40 xl:inline-flex"
                  >
                    <span
                      aria-hidden
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-orange-400 to-primary font-display text-sm font-extrabold text-white"
                    >
                      {childName.charAt(0).toUpperCase()}
                    </span>
                    <span className="hidden max-w-[7rem] truncate 2xl:inline">{childName}</span>
                    <DownOutlined className="text-[0.65rem] text-muted" aria-hidden />
                  </button>
                </Dropdown>
              </>
            ) : (
              <Link
                href="/login"
                className="inline-flex min-h-11 items-center justify-center whitespace-nowrap rounded-xl border-2 border-primary px-5 text-sm font-bold text-primary transition hover:bg-primary hover:text-primary-foreground xl:min-h-10"
                onClick={() => setOpen(false)}
              >
                Login / Register
              </Link>
            )}
          </div>
        </nav>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border-soft text-foreground xl:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="sr-only">Menu</span>
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden>
            {open ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>
      <p className="sr-only">{site.tagline}</p>
    </header>
  );
}
