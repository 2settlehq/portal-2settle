// Demo data. Settled volume per day in millions of naira, oldest first, ending Nov 3, 2026.
export const DAILY_VOLUME_M = [
  0.84, 1.22, 0.65, 1.47, 1.93, 0.38, 0.52, 1.36, 1.71, 0.95, 1.18, 2.02, 0.71, 0.44, 1.29, 1.63,
  0.92, 1.54, 0.77, 1.31, 2.08, 0.46, 0.31, 1.15, 1.85, 2.31, 0.92, 1.08, 1.69, 1.54,
];

const LAST_DAY = Date.UTC(2026, 10, 3);
const DAY_MS = 86_400_000;

export type RangeId = 7 | 14 | 30;

export const RANGES: Record<RangeId, { payments: number; payouts: number; payoutsOk: number }> = {
  7: { payments: 83, payouts: 76, payoutsOk: 75 },
  14: { payments: 141, payouts: 128, payoutsOk: 127 },
  30: { payments: 298, payouts: 269, payoutsOk: 268 },
};

export const PAYABLE_BALANCE_M = 2.31;

export function dayLabel(daysBeforeLast: number) {
  return new Date(LAST_DAY - daysBeforeLast * DAY_MS).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export function volumeFor(range: RangeId) {
  const values = DAILY_VOLUME_M.slice(-range);
  const max = Math.max(...values);
  const total = values.reduce((a, b) => a + b, 0);
  const days = values.map((v, i) => ({
    label: dayLabel(range - 1 - i),
    value: v,
    pct: Math.round((v / max) * 100),
  }));
  const mid = Math.floor((range - 1) / 2);
  return {
    total,
    days,
    axis: [days[0].label, days[mid].label, days[range - 1].label],
  };
}
