// @vitest-environment jsdom
// =============================================================================
// SYNWAVE - src/views/Menus.test.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// Validation and Network: drawn from the answers of the server, and saying so
// when the server does not have a route.
import { act, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { Client } from "../api/client";
import { TEXT } from "../i18n";
import { LINK_TEXT } from "../linkText";
import { Network } from "./Network";
import { Validation } from "./Validation";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let host: HTMLDivElement;
let root: Root;
const sent: string[] = [];
let answers: Record<string, unknown> = {};

const transport = (async (input: RequestInfo | URL, init: RequestInit = {}) => {
  const path = String(input);
  sent.push(`${init.method ?? "GET"} ${path} ${typeof init.body === "string" ? init.body : ""}`.trim());
  return path in answers
    ? new Response(JSON.stringify({ status: "ok", data: answers[path] }), { status: 200 })
    : new Response(JSON.stringify({ status: "error", error: { code: "NOT_FOUND" } }), { status: 404 });
}) as typeof fetch;
const client = () => new Client({ token: "t" }, "", transport);
const me = { actor: "ana", role: "administrator" as const, permissions: ["read" as const, "administer" as const] };
const render = (node: ReactNode) => act(async () => root.render(node));

beforeEach(() => {
  sent.length = 0;
  answers = {};
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

describe("validation", () => {
  it("lists the checks of the server with their result", async () => {
    answers["/api/v1/preflight"] = { ready: false, can_arm: false, simulated: true, checks: [{ id: "STATE_SAVED", group: "server", result: "PASS" }] };
    await render(<Validation language="en" text={TEXT.en} client={client()} />);
    expect(host.querySelector('tr[data-result="PASS"]')!.textContent).toContain(LINK_TEXT.en.c_STATE_SAVED);
    expect(host.querySelector('tr[data-result="PASS"] .mark')!.getAttribute("data-shape")).toBe("circle");
    expect(host.querySelector('[data-summary="PASS"] strong')!.textContent).toBe("1");
    expect(host.querySelector('[data-summary="BLOCK"] strong')!.textContent).toBe("0");
    expect(host.textContent).toContain(LINK_TEXT.en.notReady);
  });

  it("says that an older server does not offer it", async () => {
    await render(<Validation language="en" text={TEXT.en} client={client()} />);
    expect(host.textContent).toContain(LINK_TEXT.en.tooOld);
  });
});

describe("network", () => {
  it("switches pairing and keeps the other parts when a route is missing", async () => {
    answers["/api/pairing/settings"] = { pairing: false, discovery: true, kept: true, cert_fingerprint: null, discovery_port: 18546, public_port: 443 };
    await render(<Network language="en" text={TEXT.en} client={client()} me={me} />);
    await act(async () => host.querySelector<HTMLButtonElement>('[data-action="switch-pairing"]')!.click());
    expect(sent).toContain('POST /api/pairing/settings {"pairing":true}');
    expect(host.textContent).toContain(LINK_TEXT.en.tooOld);
  });
});
