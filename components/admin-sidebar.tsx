"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useState } from "react";
import { adminSignOut } from "@/lib/actions/admin";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";

// Same structure and classes as the tenant Sidebar (components/sidebar.tsx),
// so the admin area looks and behaves like the portal, mobile menu included.

const SECTIONS: { label: string; items: { href: string; label: string; icon: string }[] }[] = [
  {
    label: "Businesses",
    items: [{ href: "/admin/verification", label: "Verification", icon: "M12 3l8 3v6c0 4-3 7-8 9-5-2-8-5-8-9V6zM9 12l2 2 4-4" }],
  },
  {
    label: "Platform",
    items: [
      {
        href: "/admin/corridors",
        label: "Corridors",
        icon: "M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18",
      },
      { href: "/admin/crypto", label: "Crypto", icon: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M9 8h4.5a2 2 0 0 1 0 4H9zM9 12h5a2 2 0 0 1 0 4H9zM9 8v8M11 6v2M11 16v2" },
    ],
  },
];

function NavIcon({ d }: { d: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

/** `env` is null while the admin session's environment is still loading. */
export function AdminSidebar({ env }: { env: "live" | "sandbox" | null }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <nav className={`side${open ? " open" : ""}`} aria-label="Admin">
      <div className="brand">
        <Link href="/admin/verification" onClick={close} aria-label="2settle admin home">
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
          <span style={{ fontWeight: 500 }}>2settle admin</span>
          <span className="hint">Staff console</span>
        </span>
        {env !== null && <span className={`badge ${env === "live" ? "ok" : "warn"}`}>{env === "live" ? "Live" : "Sandbox"}</span>}
      </div>

      {/* Active-link state needs the URL, so it streams in. */}
      <Suspense fallback={<Nav pathname={null} onNavigate={close} />}>
        <NavFromPath onNavigate={close} />
      </Suspense>

      <div className="foot">
        <span className="hint">To switch environment, sign out and sign in to the other one.</span>
        <ThemeToggle />
        <form action={adminSignOut}>
          <button className="btn" type="submit" style={{ width: "100%" }}>Sign out</button>
        </form>
      </div>
    </nav>
  );
}

function NavFromPath({ onNavigate }: { onNavigate: () => void }) {
  return <Nav pathname={usePathname()} onNavigate={onNavigate} />;
}

function Nav({ pathname, onNavigate }: { pathname: string | null; onNavigate: () => void }) {
  const on = (href: string) => pathname !== null && (pathname === href || pathname.startsWith(href + "/"));
  return (
    <div className="nav">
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
