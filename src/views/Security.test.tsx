// @vitest-environment jsdom
// =============================================================================
// SYNWAVE - src/views/Security.test.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The security area against a scripted server: what each role is offered.
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { Client, passwordToken } from "../api/client";
import type { Identity } from "../api/types";
import { TEXT } from "../i18n";
import { Security } from "./Security";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let host: HTMLDivElement;
let root: Root;
let seen: string[];

const answers: Record<string, unknown> = {
  "/api/auth/account": { actor: "ana", role: "administrator", kind: "user", two_factor: false },
  "/api/admin/users": { available: true, users: [{ name: "ana", role: "administrator", disabled: false, two_factor: false }, { name: "leo", role: "viewer", disabled: false, two_factor: true }] },
  "/api/v1/audit/events": { entries: [{ timestamp_utc: "2000-01-01T00:00:00Z", actor: "ana", role: "administrator", action: "auth.login", target: "account", outcome: "ACCEPTED" }] },
};
const transport = (async (input: RequestInfo | URL, init: RequestInit = {}) => {
  seen.push(`${init.method ?? "GET"} ${String(input)}`);
  return new Response(JSON.stringify({ status: "ok", data: answers[String(input)] ?? {} }));
}) as typeof fetch;

async function start(me: Identity) {
  await act(async () => root.render(<Security text={TEXT.en} client={new Client({ token: "t" }, "", transport)} me={me} />));
  await act(async () => new Promise((done) => setTimeout(done, 20)));
}

beforeEach(() => {
  seen = [];
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

describe("the security area", () => {
  it("offers an administrator the users and the audit, and nothing destructive on their own account", async () => {
    await start({ actor: "ana", role: "administrator", permissions: ["read", "audit"] });
    expect(host.querySelector('[data-user="ana"] [data-action="user-delete"]')).toBeNull();
    expect(host.querySelector('[data-user="leo"] [data-action="user-delete"]')).not.toBeNull();
    expect(host.querySelector('[data-testid="audit"]')?.textContent).toContain("auth.login");
  });

  it("shows an error, and no empty audit, for an audit answer without entries", async () => {
    const kept = answers["/api/v1/audit/events"];
    answers["/api/v1/audit/events"] = {};
    await start({ actor: "ana", role: "viewer", permissions: ["read", "audit"] });
    answers["/api/v1/audit/events"] = kept;
    expect(host.querySelector('[role="alert"]')?.textContent).toBe(TEXT.en.err_INTERNAL_FAULT);
    expect(host.querySelector('[data-testid="security"]')?.textContent).not.toContain(TEXT.en.noAudit);
    expect(host.querySelector('[data-testid="audit"]')).toBeNull();
  });

  it("offers a viewer only the own account", async () => {
    await start({ actor: "ana", role: "viewer", permissions: ["read"] });
    expect(seen).toEqual(["GET /api/auth/account"]);
    expect(host.querySelector('[data-testid="two-factor"]')).not.toBeNull();
  });

  it("says how many recovery codes are left and offers new ones", async () => {
    answers["/api/auth/account"] = { actor: "ana", role: "viewer", kind: "user", two_factor: true, recovery_codes_left: 3 };
    await start({ actor: "ana", role: "viewer", permissions: ["read"] });
    expect(host.querySelector('[data-testid="recovery-left"]')?.textContent).toContain("3");
    expect(host.querySelector('[data-testid="recovery-renew"]')).not.toBeNull();
    expect(host.querySelector('[data-testid="recovery-codes"]')).toBeNull();
    answers["/api/auth/account"] = { actor: "ana", role: "administrator", kind: "user", two_factor: false };
  });

  it("shows the QR code of a new secret and then the recovery codes once", async () => {
    answers["/api/auth/account"] = { actor: "ana", role: "viewer", kind: "user", two_factor: false };
    answers["/api/auth/two-factor/start"] = { secret: "JBSWY3DP", uri: "otpauth://totp/SYNWAVE:ana?secret=JBSWY3DP&issuer=SYNWAVE" };
    answers["/api/auth/two-factor/confirm"] = { recovery_codes: ["AAAA-BBBB-CCCC-DDDD"] };
    await start({ actor: "ana", role: "viewer", permissions: ["read"] });
    const send = async (input: string, value: string) => {
      const field = host.querySelector<HTMLInputElement>(`input[name="${input}"]`)!;
      field.value = value;
      await act(async () => {
        field.form!.requestSubmit();
        await new Promise((done) => setTimeout(done, 20));
      });
    };
    // The first form is the change of password; the second starts the two steps.
    const starting = host.querySelectorAll<HTMLInputElement>('input[name="current"]')[1]!;
    starting.value = "a password of the test";
    await act(async () => {
      starting.form!.requestSubmit();
      await new Promise((done) => setTimeout(done, 20));
    });
    expect(host.querySelector('[data-testid="qr"] path')?.getAttribute("d")).toMatch(/^M4 4h1v1h-1z/);
    await send("code", "123456");
    expect(host.querySelector('[data-testid="recovery-codes"]')?.textContent).toContain("AAAA-BBBB-CCCC-DDDD");
    await act(async () => host.querySelector<HTMLButtonElement>('[data-testid="recovery-codes"] button')!.click());
    expect(host.querySelector('[data-testid="recovery-codes"]')).toBeNull();
    answers["/api/auth/account"] = { actor: "ana", role: "administrator", kind: "user", two_factor: false };
  });

  it("gives the reason of a refused sign in", async () => {
    const refusing = (async () => new Response(JSON.stringify({ status: "error", error: { code: "UNAUTHENTICATED", details: { reason: "code_required" } } }), { status: 401 })) as typeof fetch;
    await expect(passwordToken("ana", "x", "", "", refusing)).rejects.toMatchObject({ details: { reason: "code_required" } });
  });
});
