"use server";

import { refresh } from "next/cache";
import { EngineError, engineAdmin, errorMessage } from "@/lib/engine/client";

export type CatalogResult = { ok: true } | { ok: false; message: string };

type Kind = "network" | "asset";

const CODE = /^[A-Z0-9_]{2,20}$/;
const path = (kind: Kind) => (kind === "network" ? "/crypto/networks" : "/crypto/assets");
const label = (kind: Kind) => (kind === "network" ? "network" : "asset");

function checkCode(code: string): string | null {
  return CODE.test(code) ? null : "Codes are 2 to 20 characters: A to Z, 0 to 9 or _. For example TRC20 or USDT.";
}

function checkName(name: string): string | null {
  return name.trim() ? null : "Enter a name.";
}

function checkNetworks(networks: string[]): string | null {
  const bad = networks.find((n) => !CODE.test(n));
  return bad ? `"${bad}" isn't a valid network code.` : null;
}

async function run(context: string, fallback: string, call: () => Promise<unknown>, conflict?: string): Promise<CatalogResult> {
  try {
    await call();
  } catch (err) {
    if (conflict && err instanceof EngineError && err.status === 409) return { ok: false, message: conflict };
    if (err instanceof EngineError && err.status === 404) {
      refresh();
      return { ok: false, message: "It no longer exists. The list has been refreshed." };
    }
    return { ok: false, message: errorMessage(err, context, fallback) };
  }
  refresh();
  return { ok: true };
}

// Create ----------------------------------------------------------------------

export async function createNetwork(input: { code: string; name: string; active: boolean }): Promise<CatalogResult> {
  const code = input.code.trim().toUpperCase();
  const problem = checkCode(code) ?? checkName(input.name);
  if (problem) return { ok: false, message: problem };
  return run(
    "create network",
    "The network could not be added. Try again.",
    () => engineAdmin(path("network"), { method: "POST", body: { code, name: input.name.trim(), active: input.active } }),
    `A network with code ${code} already exists.`,
  );
}

export async function createAsset(input: { code: string; name: string; active: boolean; networks: string[] }): Promise<CatalogResult> {
  const code = input.code.trim().toUpperCase();
  const networks = input.networks.map((n) => n.trim().toUpperCase()).filter(Boolean);
  const problem = checkCode(code) ?? checkName(input.name) ?? checkNetworks(networks);
  if (problem) return { ok: false, message: problem };
  return run(
    "create asset",
    "The asset could not be added. Check its networks still exist and try again.",
    () => engineAdmin(path("asset"), { method: "POST", body: { code, name: input.name.trim(), active: input.active, networks } }),
    `An asset with code ${code} already exists.`,
  );
}

// Update ----------------------------------------------------------------------

export async function updateNetwork(code: string, input: { name: string; active: boolean }): Promise<CatalogResult> {
  const problem = checkName(input.name);
  if (problem) return { ok: false, message: problem };
  return run("update network", "The network could not be saved. Try again.", () =>
    engineAdmin(`${path("network")}/${encodeURIComponent(code)}`, { method: "PATCH", body: { name: input.name.trim(), active: input.active } }),
  );
}

export async function updateAsset(code: string, input: { name: string; active: boolean; networks: string[] }): Promise<CatalogResult> {
  const networks = input.networks.map((n) => n.trim().toUpperCase()).filter(Boolean);
  const problem = checkName(input.name) ?? checkNetworks(networks);
  if (problem) return { ok: false, message: problem };
  return run("update asset", "The asset could not be saved. Check its networks still exist and try again.", () =>
    engineAdmin(`${path("asset")}/${encodeURIComponent(code)}`, { method: "PATCH", body: { name: input.name.trim(), active: input.active, networks } }),
  );
}

// Delete ----------------------------------------------------------------------

export async function deleteCatalogEntry(kind: Kind, code: string): Promise<CatalogResult> {
  return run(
    `delete ${label(kind)}`,
    `The ${label(kind)} could not be deleted. Try again.`,
    () => engineAdmin(`${path(kind)}/${encodeURIComponent(code)}`, { method: "DELETE" }),
    `${code} is used by at least one corridor, so it can't be deleted. Turn it off instead: no new corridors can use it, and existing ones keep working.`,
  );
}
