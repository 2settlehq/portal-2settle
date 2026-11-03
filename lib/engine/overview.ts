import type { PaymentSession, Settlement } from "./types";

export type RangeId = 7 | 14 | 30;
export const RANGE_IDS: RangeId[] = [7, 14, 30];

export type DayPoint = { key: string; label: string; value: number };
export type RangeStats = { payments: number; payouts: number; payoutsOk: number };

export type OverviewData = {
  currency: string;
  /** Settled volume per day for the last 30 days, oldest first. */
  days: DayPoint[];
  stats: Record<RangeId, RangeStats>;
};

const TZ = "Africa/Lagos";
const DAY_MS = 86_400_000;

function dayKey(t: number) {
  return new Date(t).toLocaleDateString("en-CA", { timeZone: TZ });
}

function dayLabel(t: number) {
  return new Date(t).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: TZ });
}

/** The most common settlement currency, so mixed-currency totals are never summed together. */
function primaryCurrency(settlements: Settlement[]) {
  const counts = new Map<string, number>();
  for (const s of settlements) counts.set(s.fiat_currency, (counts.get(s.fiat_currency) ?? 0) + 1);
  let best = "NGN";
  let max = 0;
  for (const [c, n] of counts) if (n > max) [best, max] = [c, n];
  return best;
}

const FINISHED_PAYOUT = new Set(["settled", "settlement_failed", "reversed", "reversal_resolved"]);

/**
 * Builds the overview from raw lists. The engine has no stats endpoint and
 * settlements carry only created_at, so volume is bucketed by the day a
 * settlement was created.
 */
export function buildOverview(sessions: PaymentSession[], settlements: Settlement[], now: number): OverviewData {
  const currency = primaryCurrency(settlements);
  const inCurrency = settlements.filter((s) => s.fiat_currency === currency);

  const days: DayPoint[] = [];
  for (let i = 29; i >= 0; i--) {
    const t = now - i * DAY_MS;
    days.push({ key: dayKey(t), label: dayLabel(t), value: 0 });
  }
  const byKey = new Map(days.map((d) => [d.key, d]));
  for (const s of inCurrency) {
    if (s.status !== "settled") continue;
    const day = byKey.get(dayKey(new Date(s.created_at).getTime()));
    if (day) day.value += Number(s.fiat_value) || 0;
  }

  const stats = {} as Record<RangeId, RangeStats>;
  for (const r of RANGE_IDS) {
    const since = new Set(days.slice(-r).map((d) => d.key));
    const inRange = (date: string) => since.has(dayKey(new Date(date).getTime()));
    const finished = inCurrency.filter((s) => FINISHED_PAYOUT.has(s.status) && inRange(s.created_at));
    stats[r] = {
      payments: sessions.filter((s) => inRange(s.created_at)).length,
      payouts: finished.length,
      payoutsOk: finished.filter((s) => s.status === "settled" || s.status === "reversal_resolved").length,
    };
  }

  return { currency, days, stats };
}
