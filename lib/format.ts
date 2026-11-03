/** Formats naira with a fixed locale so server and client output always match. */
export function naira(amount: number, decimals = 0) {
  return (
    (amount < 0 ? "−₦" : "₦") +
    Math.abs(amount).toLocaleString("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })
  );
}

export function units(amount: number, decimals = 0) {
  return amount.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export type Tone = "" | "ok" | "info" | "warn" | "bad";
