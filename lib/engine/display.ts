// Turns engine values into what the portal shows. Pure functions, safe on
// server and client. Fixed locale and time zone so server and browser agree.

import type { Tone } from "@/lib/format";
import type { DeliveryStatus, SessionStatus, SettlementStatus } from "./types";

const SYMBOLS: Record<string, string> = { NGN: "₦", GHS: "GH₵", KES: "KSh", USD: "$" };

export function money(amount: string | number, currency: string, decimals = 0) {
  const n = typeof amount === "number" ? amount : Number(amount);
  if (!Number.isFinite(n)) return `${amount} ${currency}`;
  const symbol = SYMBOLS[currency];
  const body = Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  const sign = n < 0 ? "−" : "";
  return symbol ? `${sign}${symbol}${body}` : `${sign}${body} ${currency}`;
}

/** "₦17.93M" style, for KPI tiles. */
export function moneyShort(amount: number, currency: string) {
  const symbol = SYMBOLS[currency] ?? "";
  const suffix = symbol ? "" : ` ${currency}`;
  if (Math.abs(amount) >= 1e6) return `${symbol}${(amount / 1e6).toFixed(2)}M${suffix}`;
  if (Math.abs(amount) >= 1e3) return `${symbol}${(amount / 1e3).toFixed(1)}K${suffix}`;
  return `${symbol}${amount.toFixed(0)}${suffix}`;
}

export function crypto(amount: string, asset: string) {
  const n = Number(amount);
  const body = Number.isFinite(n) ? n.toLocaleString("en-US", { maximumFractionDigits: 6 }) : amount;
  return `${body} ${asset}`;
}

export function shortId(id: string) {
  return id.slice(0, 8);
}

// Times -----------------------------------------------------------------

/** Business time zone for absolute timestamps. */
const TZ = "Africa/Lagos";

export function dateTime(httpDate: string) {
  const d = new Date(httpDate);
  if (Number.isNaN(d.getTime())) return httpDate;
  return d.toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: TZ });
}

export function dateOnly(httpDate: string) {
  const d = new Date(httpDate);
  if (Number.isNaN(d.getTime())) return httpDate;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: TZ });
}

/** Relative to `now` (pass the server's request time so output is stable). */
export function ago(httpDate: string, now: number) {
  const t = new Date(httpDate).getTime();
  if (Number.isNaN(t)) return httpDate;
  const s = Math.round((now - t) / 1000);
  if (s < 0) return inFuture(-s);
  if (s < 60) return "Just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} hr ago`;
  const days = Math.round(h / 24);
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  return dateOnly(httpDate);
}

function inFuture(s: number) {
  if (s < 60) return "In under a minute";
  const m = Math.round(s / 60);
  if (m < 60) return `In ${m} min`;
  return `In ${Math.round(m / 60)} hr`;
}

// Payment sessions ------------------------------------------------------

export type Stage = "wait" | "prog" | "done" | "att";

export const SESSION_STATUS: Record<SessionStatus, { label: string; tone: Tone; stage: Stage }> = {
  screening: { label: "Screening", tone: "info", stage: "prog" },
  compliance_hold: { label: "Under review", tone: "warn", stage: "att" },
  rejected: { label: "Rejected", tone: "bad", stage: "done" },
  pending: { label: "Awaiting deposit", tone: "", stage: "wait" },
  expired: { label: "Expired", tone: "", stage: "done" },
  deposit_detected: { label: "Deposit detected", tone: "info", stage: "prog" },
  deposit_confirmed: { label: "Confirmed", tone: "info", stage: "prog" },
  settling: { label: "Paying out", tone: "info", stage: "prog" },
  settled: { label: "Settled", tone: "ok", stage: "done" },
  settlement_failed: { label: "Payout failed", tone: "bad", stage: "att" },
  reversed: { label: "Payout reversed", tone: "warn", stage: "att" },
  reversal_resolved: { label: "Reversal resolved", tone: "", stage: "done" },
};

export function sessionStatus(status: string) {
  return SESSION_STATUS[status as SessionStatus] ?? { label: status, tone: "" as Tone, stage: "prog" as Stage };
}

export const STAGE_TABS: { id: Stage | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "wait", label: "Awaiting deposit" },
  { id: "prog", label: "In progress" },
  { id: "done", label: "Finished" },
  { id: "att", label: "Needs attention" },
];

export function route(s: { crypto_asset: string; crypto_network: string; fiat_currency: string }) {
  return `${s.crypto_asset} on ${s.crypto_network} → ${s.fiat_currency}`;
}

export type TimelineStep = { label: string; state: "ok" | "now" | "bad" | "todo" };

const PATH = ["Created", "Deposit detected", "Confirmed", "Paying out", "Settled"];

/** The payment path with the first `done` steps complete and the next one in progress. */
function along(done: number): TimelineStep[] {
  return PATH.map((label, i) => ({ label, state: i < done ? "ok" : i === done ? "now" : "todo" }));
}

/** The first `done` steps of the path, then a final step that ended it. */
function endedAt(done: number, end: TimelineStep): TimelineStep[] {
  return [...along(done).slice(0, done), end];
}

/**
 * The engine reports a session's current status only, not its history, so
 * the timeline is derived from where that status sits on the payment path.
 */
export function timeline(status: SessionStatus): TimelineStep[] {
  switch (status) {
    case "screening":
    case "compliance_hold": {
      const [created, ...rest] = along(1);
      const label = status === "screening" ? "Screening" : "Under review";
      return [created, { label, state: "now" }, ...rest.map((s) => ({ ...s, state: "todo" as const }))];
    }
    case "pending":
      return along(1);
    case "deposit_detected":
      return along(2);
    case "deposit_confirmed":
    case "settling":
      return along(3);
    case "settled":
      return along(5);
    case "rejected":
      return endedAt(1, { label: "Rejected", state: "bad" });
    case "expired":
      return endedAt(1, { label: "Expired", state: "bad" });
    case "settlement_failed":
      return endedAt(4, { label: "Payout failed", state: "bad" });
    case "reversed":
      return endedAt(5, { label: "Reversed", state: "bad" });
    case "reversal_resolved":
      return endedAt(5, { label: "Reversal resolved", state: "ok" });
    default:
      return along(1);
  }
}

// Settlements -----------------------------------------------------------

export const SETTLEMENT_STATUS: Record<SettlementStatus, { label: string; tone: Tone; note: string }> = {
  pending_dispatch: { label: "Queued", tone: "", note: "This payout is queued and will be sent shortly." },
  dispatching: { label: "Processing", tone: "info", note: "We are sending this payout and will update it as soon as it is confirmed." },
  settling: { label: "Processing", tone: "info", note: "We are sending this payout and will update it as soon as it is confirmed." },
  awaiting_manual_payout: { label: "Processing", tone: "info", note: "Our team is completing this payout by hand. It will update once it is paid." },
  settled: { label: "Settled", tone: "ok", note: "Paid and recorded. Nothing for you to do." },
  settlement_failed: { label: "Failed", tone: "bad", note: "This payout did not go through. Our team has been alerted and will follow up." },
  reversed: { label: "Reversed", tone: "warn", note: "The bank returned this payout after it was sent. Our team is resolving it." },
  reversal_resolved: { label: "Resolved", tone: "", note: "This returned payout has been resolved." },
};

export function settlementStatus(status: string) {
  return SETTLEMENT_STATUS[status as SettlementStatus] ?? { label: status, tone: "" as Tone, note: "" };
}

// Webhook deliveries ----------------------------------------------------

export type DeliveryGroup = "ok" | "retry" | "fail";

export function deliveryStatus(status: DeliveryStatus, attempts: number): { label: string; tone: Tone; group: DeliveryGroup } {
  if (status === "delivered") return { label: "Delivered", tone: "ok", group: "ok" };
  if (status === "dead_letter") return { label: "Failed", tone: "bad", group: "fail" };
  return attempts > 0 ? { label: "Retrying", tone: "warn", group: "retry" } : { label: "Pending", tone: "info", group: "retry" };
}
