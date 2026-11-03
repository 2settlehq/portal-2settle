"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Logo } from "./logo";
import { usePortal } from "./portal-context";
import { ThemeToggle } from "./theme-toggle";

type NavItem = { href: string; label: string; icon: string };

const OVERVIEW_ICON = "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z";

const SECTIONS: { label: string; items: NavItem[] }[] = [
  {
    label: "Money",
    items: [
      { href: "/payments", label: "Payments", icon: "M4 8h13l-3-3M20 16H7l3 3" },
      { href: "/settlements", label: "Settlements", icon: "M3 10l9-6 9 6M5 10v8M12 10v8M19 10v8M3 20h18" },
      { href: "/balance", label: "Balance", icon: "M3 7h18v12H3zM3 11h18M16 15h2" },
    ],
  },
  {
    label: "Business",
    items: [
      { href: "/verification", label: "Verification", icon: "M12 3l8 3v6c0 4-3 7-8 9-5-2-8-5-8-9V6zM9 12l2 2 4-4" },
      {
        href: "/corridors",
        label: "Corridors",
        icon: "M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18",
      },
    ],
  },
  {
    label: "Developers",
    items: [
      { href: "/api-keys", label: "API keys", icon: "M15 9a4 4 0 1 1-8 0 4 4 0 0 1 8 0M14 12l7 7M18 16l2-2" },
      { href: "/webhooks", label: "Webhooks", icon: "M5 12a7 7 0 0 1 14 0M12 12v8M8 20h8" },
    ],
  },
];

/** Screens that belong to a business that has not been verified yet. */
const PENDING_ROUTES = ["/onboarding", "/verification"];

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(href + "/");
}

function NavIcon({ d }: { d: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  const { env, setEnv } = usePortal();
  const [open, setOpen] = useState(false);

  const pending = PENDING_ROUTES.some((r) => isActive(pathname, r));
  const overviewHref = pending ? "/onboarding" : "/overview";
  const overviewOn = isActive(pathname, "/onboarding") || isActive(pathname, "/overview");
  const close = () => setOpen(false);

  return (
    <nav className={`side${open ? " open" : ""}`} aria-label="Main">
      <div className="brand">
        <Link href={overviewHref} onClick={close} aria-label="2settle home">
          <Logo height={40} priority />
        </Link>
        <button
          className="mtoggle"
          type="button"
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </button>
      </div>

      <button className="ws" type="button">
        <span style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ fontWeight: 500 }}>Acme Finance</span>
          <span className="hint">{pending ? "Pending verification" : "Active"}</span>
        </span>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      <div className="env" role="group" aria-label="Environment">
        <button type="button" className={env === "live" ? "on" : ""} aria-pressed={env === "live"} onClick={() => setEnv("live")}>
          Live
        </button>
        <button type="button" className={env === "sandbox" ? "on" : ""} aria-pressed={env === "sandbox"} onClick={() => setEnv("sandbox")}>
          Sandbox
        </button>
      </div>

      <div className="nav">
        <Link className={overviewOn ? "on" : ""} href={overviewHref} onClick={close} aria-current={overviewOn ? "page" : undefined}>
          <NavIcon d={OVERVIEW_ICON} />
          Overview
        </Link>
        {SECTIONS.map((section) => (
          <div key={section.label} style={{ display: "contents" }}>
            <div className="lab">{section.label}</div>
            {section.items.map((item) => {
              const on = isActive(pathname, item.href);
              return (
                <Link key={item.href} className={on ? "on" : ""} href={item.href} onClick={close} aria-current={on ? "page" : undefined}>
                  <NavIcon d={item.icon} />
                  {item.label}
                </Link>
              );
            })}
          </div>
        ))}
      </div>

      <div className="foot">
        <span className="hint">Demo data</span>
        <ThemeToggle />
        <Link className="btn" href="/sign-in">Sign out</Link>
      </div>
    </nav>
  );
}
