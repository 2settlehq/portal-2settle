"use client";

import { useState } from "react";

type Corridor = {
  id: string;
  asset: string;
  network: string;
  fiat: string;
  limits: string;
  /** Set when the tenant cannot change this corridor. */
  locked?: { label: string; why: string };
};

// Demo data.
const BANK_FIELDS = ["account_number", "bank_code", "account_name"];

const CORRIDORS: Corridor[] = [
  { id: "usdt-tron-ngn", asset: "USDT", network: "TRON", fiat: "NGN", limits: "₦10,000 to ₦20,000,000" },
  { id: "usdc-base-ngn", asset: "USDC", network: "Base", fiat: "NGN", limits: "₦10,000 to ₦20,000,000" },
  {
    id: "usdt-bnb-ngn",
    asset: "USDT",
    network: "BNB Chain",
    fiat: "NGN",
    limits: "₦10,000 to ₦5,000,000",
    locked: { label: "Unavailable", why: "Turned off by 2settle. Contact support." },
  },
  {
    id: "usdt-tron-ghs",
    asset: "USDT",
    network: "TRON",
    fiat: "GHS",
    limits: "GH₵100 to GH₵200,000",
    locked: { label: "Needs verification", why: "Verify your business for GHS first." },
  },
];

export function CorridorsTable() {
  const [on, setOn] = useState<Record<string, boolean>>({ "usdt-tron-ngn": true });

  return (
    <div className="tbox">
      <table style={{ minWidth: 820 }}>
        <thead>
          <tr>
            <th>Route</th>
            <th>Limits per payment</th>
            <th>Payout fields your API must send</th>
            <th>Status</th>
            <th className="r">On</th>
          </tr>
        </thead>
        <tbody>
          {CORRIDORS.map((c) => {
            const isOn = !c.locked && !!on[c.id];
            const name = `${c.asset} on ${c.network} to ${c.fiat}`;
            return (
              <tr key={c.id}>
                <td>
                  <span style={{ fontWeight: 500 }}>
                    {c.asset} → {c.fiat}
                  </span>
                  <br />
                  <span className="hint">{c.network}</span>
                </td>
                <td className="sub num" data-l="Limits per payment">{c.limits}</td>
                <td className="w" data-l="Payout fields">
                  <span className="chips">
                    {BANK_FIELDS.map((f) => (
                      <span key={f} className="badge mono">{f}</span>
                    ))}
                  </span>
                </td>
                <td className="w">
                  <span className={`badge ${c.locked ? "warn" : isOn ? "ok" : ""}`}>{c.locked ? c.locked.label : isOn ? "On" : "Off"}</span>
                  {c.locked && (
                    <>
                      <br />
                      <span className="hint">{c.locked.why}</span>
                    </>
                  )}
                </td>
                <td className="r">
                  <button
                    className={`switch${isOn ? " on" : ""}`}
                    type="button"
                    role="switch"
                    aria-checked={isOn}
                    aria-label={`Turn ${name} ${isOn ? "off" : "on"}`}
                    disabled={!!c.locked}
                    onClick={() => setOn((prev) => ({ ...prev, [c.id]: !isOn }))}
                  >
                    <i />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
