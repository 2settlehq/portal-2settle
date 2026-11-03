"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

export function CurrencySelect({ currencies, value }: { currencies: string[]; value: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <label className="field" style={{ width: 140 }}>
      <span className="hint">Currency</span>
      <select
        className="input"
        value={value}
        disabled={pending || currencies.length < 2}
        onChange={(e) => {
          const next = e.target.value;
          start(() => router.replace(`/balance?currency=${encodeURIComponent(next)}`));
        }}
      >
        {currencies.map((c) => (
          <option key={c} value={c}>{c}</option>
        ))}
      </select>
    </label>
  );
}
