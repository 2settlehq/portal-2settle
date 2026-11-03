"use client";

export function ThemeToggle({ className = "btn" }: { className?: string }) {
  function toggle() {
    const root = document.documentElement;
    const next = root.dataset.theme === "light" ? "dark" : "light";
    root.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {
      // Storage can be unavailable (private mode). The theme still applies for this visit.
    }
  }

  return (
    <button className={className} type="button" onClick={toggle} aria-label="Switch colour theme">
      <span className="theme-ic-dark">Light theme</span>
      <span className="theme-ic-light">Dark theme</span>
    </button>
  );
}
