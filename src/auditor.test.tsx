// @vitest-environment jsdom
// =============================================================================
// SYNWAVE - src/auditor.test.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The auditor: only the audit and its check are asked for, and the new transmit
// condition has a text in every language.
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { Client } from "./api/client";
import { ROLES, TX_CONDITIONS } from "./api/types";
import { label, TEXT } from "./i18n";
import { auditOnly } from "./model";
import { useStudio } from "./useStudio";
import { Security } from "./views/Security";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const AUDITOR = { actor: "eva", role: "auditor", permissions: ["audit" as const] };
let host: HTMLDivElement;
let root: Root;
let seen: string[];
let check: { status: number; body: Record<string, unknown> };

const transport = (async (input: RequestInfo | URL) => {
  const path = String(input);
  seen.push(path);
  if (path === "/api/v1/audit/verify") return new Response(JSON.stringify(check.body), { status: check.status });
  const data = path === "/api/v1/me" ? AUDITOR : path === "/api/v1/audit/events" ? { entries: [] }
    : { actor: "eva", role: "auditor", kind: "token", two_factor: false };
  return new Response(JSON.stringify({ status: "ok", data }));
}) as typeof fetch;

const settle = () => act(async () => new Promise((done) => setTimeout(done, 20)));
const verify = () => act(async () => host.querySelector<HTMLButtonElement>('[data-action="audit-verify"]')!.click());

beforeEach(() => {
  seen = [];
  check = { status: 200, body: { status: "ok", data: { intact: true, entries: 3, unsealed: 0, broken_at: null, head: "a" } } };
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

async function start() {
  const client = new Client({ token: "t" }, "", transport);
  await client.identify();
  await act(async () => root.render(<Security text={TEXT.en} client={client} me={AUDITOR} />));
  await settle();
  return client;
}

describe("auditor", () => {
  it("is a role that may be given to a user", () => {
    expect(ROLES).toContain("auditor");
    expect(auditOnly(AUDITOR)).toBe(true);
    expect(auditOnly({ actor: "a", role: "administrator", permissions: ["read", "audit"] })).toBe(false);
    expect(auditOnly(null)).toBe(false);
  });

  it("asks for nothing of the status and opens no live channel", async () => {
    const client = new Client({ token: "t" }, "", transport);
    await client.identify();
    let opened = 0;
    function Probe() {
      useStudio(client, () => undefined, () => {
        opened += 1;
        return { send: () => undefined, close: () => undefined, onopen: null, onmessage: null, onclose: null };
      });
      return null;
    }
    await act(async () => root.render(<Probe />));
    await settle();
    expect(seen).toEqual(["/api/v1/me"]);
    expect(opened).toBe(0);
  });

  it("reads the audit and checks its chain", async () => {
    await start();
    expect(host.textContent).toContain(TEXT.en.auditorNote);
    await verify();
    await settle();
    expect(host.querySelector('[data-testid="audit-check"]')?.textContent).toContain(TEXT.en.auditIntact);
    check = { status: 200, body: { status: "ok", data: { intact: false, entries: 4, unsealed: 1, broken_at: 2, head: null } } };
    await verify();
    await settle();
    expect(host.querySelector('[data-testid="audit-check"] [role="alert"]')?.textContent).toBe(`${TEXT.en.auditBroken}: 3`);
  });

  it("says when the server cannot check the chain", async () => {
    check = { status: 404, body: { status: "error", error: { code: "NOT_FOUND", message: "no" } } };
    await start();
    await verify();
    await settle();
    expect(host.querySelector('[data-testid="audit-check"]')?.textContent).toBe(TEXT.en.auditNoCheck);
  });

  it("has a text for every transmit condition, SIGNAL_READY included, in every language", () => {
    expect(TX_CONDITIONS).toContain("SIGNAL_READY");
    for (const texts of Object.values(TEXT)) {
      for (const condition of TX_CONDITIONS) expect(label(texts, "cond", condition)).not.toBe(condition);
      expect(label(texts, "role", "auditor")).not.toBe("auditor");
    }
  });
});
