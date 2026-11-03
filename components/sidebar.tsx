"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useState, useTransition } from "react";
import { signOut, switchEnvironment } from "@/lib/actions/auth";
import { Logo } from "./logo";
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

const STATUS_LABEL: Record<string, string> = {
  pending_kyb: "Pending verification",
  active: "Active",
  suspended: "Suspended",
  unavailable: "Engine unreachable",
};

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

export type SidebarTenant = { name: string; status: string } | null;

export function Sidebar({
  tenant,
  env,
  sandboxAvailable,
}: {
  /** Null while the tenant is loading. */
  tenant: SidebarTenant;
  env: "live" | "sandbox";
  sandboxAvailable: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [switching, startSwitch] = useTransition();

  const active = tenant?.status === "active";
  const overviewHref = tenant && !active ? "/onboarding" : "/overview";
  const close = () => setOpen(false);

  function pick(next: "live" | "sandbox") {
    if (next === env || switching) return;
    startSwitch(() => switchEnvironment(next));
  }

  return (
    <nav className={`side${open ? " open" : ""}`} aria-label="Main">
      <div className="brand">
        <Link href={overviewHref} onClick={close} aria-label="2settle home">
          <Logo height={40} priority />
        </Link>
        <button className="mtoggle" type="button" aria-label="Toggle menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </button>
      </div>

      <div className="ws">
        <span style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
          <span style={{ fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{tenant ? tenant.name : "Loading…"}</span>
          <span className="hint">{tenant ? (STATUS_LABEL[tenant.status] ?? tenant.status) : " "}</span>
        </span>
      </div>

      <div className="env" role="group" aria-label="Environment" aria-busy={switching}>
        <button type="button" className={env === "live" ? "on" : ""} aria-pressed={env === "live"} onClick={() => pick("live")}>
          Live
        </button>
        <button
          type="button"
          className={env === "sandbox" ? "on" : ""}
          aria-pressed={env === "sandbox"}
          onClick={() => pick("sandbox")}
          disabled={!sandboxAvailable}
          title={sandboxAvailable ? undefined : "Sandbox is not available yet"}
        >
          Sandbox
        </button>
      </div>

      {/* The URL can be request-time data (e.g. /payments/[id]), so active-link state streams in. */}
      <Suspense fallback={<Nav pathname={null} overviewHref={overviewHref} onNavigate={close} />}>
        <NavFromPath overviewHref={overviewHref} onNavigate={close} />
      </Suspense>

      <div className="foot">
        <ThemeToggle />
        <form action={signOut}>
          <button className="btn" type="submit" style={{ width: "100%" }}>Sign out</button>
        </form>
      </div>
    </nav>
  );
}

type NavProps = { overviewHref: string; onNavigate: () => void };

function NavFromPath(props: NavProps) {
  return <Nav pathname={usePathname()} {...props} />;
}

function Nav({ pathname, overviewHref, onNavigate }: NavProps & { pathname: string | null }) {
  const on = (href: string) => pathname !== null && isActive(pathname, href);
  const overviewOn = on("/onboarding") || on("/overview");
  return (
    <div className="nav">
      <Link className={overviewOn ? "on" : ""} href={overviewHref} onClick={onNavigate} aria-current={overviewOn ? "page" : undefined}>
        <NavIcon d={OVERVIEW_ICON} />
        Overview
      </Link>
      {SECTIONS.map((section) => (
        <div key={section.label} style={{ display: "contents" }}>
          <div className="lab">{section.label}</div>
          {section.items.map((item) => {
            const current = on(item.href);
            return (
              <Link key={item.href} className={current ? "on" : ""} href={item.href} onClick={onNavigate} aria-current={current ? "page" : undefined}>
                <NavIcon d={item.icon} />
                {item.label}
              </Link>
            );
          })}
        </div>
      ))}
    </div>
  );
}
