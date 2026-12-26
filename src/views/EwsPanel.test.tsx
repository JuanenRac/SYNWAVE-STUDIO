// @vitest-environment jsdom
// =============================================================================
// SYNWAVE - src/views/EwsPanel.test.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The emergency warning from Studio: off as shipped, the technician code, the confirmation, what is sent and what is
// said when the role or the server does not allow it.
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { EXTRA_TEXT } from "../broadcastAnalyzerText";
import { Client } from "../api/client";
import { CODE_LOCK_MS, CODE_TRIES, EWS_KEY, checkCode, defineCode, loadEws, saveEws, sha256, validCode } from "../ewsCode";
import { LANGUAGE_NAMES, TEXT, type Language } from "../i18n";
import { EwsPanel } from "./EwsPanel";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let box: HTMLDivElement;
let root: Root | null = null;
const sent: Record<string, unknown>[] = [];

const idle = { enabled: true, active: false, rds: true, text: "FLOOD", max_minutes: 30, simulated: true };
const warning = { ...idle, active: true, actor: "maria", until: "2000-01-01T00:30:00Z" };

async function render(view: Record<string, unknown> | null, allowed = true, language: Language = "en", refusal: string | null = null) {
  sent.length = 0;
  const transport = (async (input: RequestInfo | URL, init: RequestInit = {}) => {
    const path = new URL(String(input)).pathname;
    const answer = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
    if (path.endsWith("/me")) return answer({ status: "ok", data: { actor: "a", role: "operator", permissions: ["read", "programme"] } });
    if (view === null) return answer({ status: "error", error: { code: "NOT_FOUND" } }, 404);
    if (init.method !== "POST") return answer({ status: "ok", data: view });
    sent.push(JSON.parse(String(init.body)) as Record<string, unknown>);
    if (refusal !== null) return answer({ status: "error", error: { code: "INVALID_STATE", details: { reason: refusal } } }, 409);
    return answer({ status: "ok", data: { resource: view } });
  }) as typeof fetch;
  box = document.createElement("div");
  document.body.append(box);
  root = createRoot(box);
  await act(async () => root!.render(<EwsPanel language={language} text={TEXT[language]} client={new Client({ token: "t" }, "http://server.test", transport)} allowed={allowed} />));
}

function close() {
  if (root === null) return;
  act(() => root!.unmount());
  box.remove();
  root = null;
}

const find = <T extends HTMLElement = HTMLElement>(selector: string) => box.querySelector<T>(selector);
const click = (selector: string) => act(async () => find(selector)!.click());
const type = (name: string, value: string) => act(async () => {
  const field = find<HTMLInputElement>(`[name="${name}"]`)!;
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(field, value);
  field.dispatchEvent(new Event("input", { bubbles: true }));
});
const orders = () => sent.map((item) => [item.action, item.target, item.parameters]);
const switchedOn = () => saveEws({ ...defineCode(loadEws(), "4321"), on: true });

beforeEach(() => localStorage.clear());
afterEach(close);

describe("the technician code", () => {
  it("hashes as SHA-256", () => {
    expect(sha256("abc")).toBe("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
    expect(sha256("")).toBe("e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");
    expect(sha256("a".repeat(100))).toBe("2816597888e4a0d3a36b82b83316ab32680eb8f00f8cd3b904d681246d285a0e");
  });

  it("is 4 to 12 digits, keeps no clear copy and waits after too many wrong tries", () => {
    expect([validCode("123"), validCode("1234"), validCode("123456789012"), validCode("1234567890123"), validCode("12a4")])
      .toEqual([false, true, true, false, false]);
    let value = defineCode(loadEws(), "4321");
    expect(JSON.stringify(value)).not.toContain('"4321"');
    expect(checkCode(value, "4321", 0).result).toBe("ok");
    for (let i = 1; i < CODE_TRIES; i++) {
      const checked = checkCode(value, "0000", 0);
      expect(checked.result).toBe("wrong");
      value = checked.value;
    }
    value = checkCode(value, "0000", 0).value;
    expect(checkCode(value, "4321", 1).result).toBe("locked");
    saveEws(value);
    expect(checkCode(loadEws(), "4321", CODE_LOCK_MS - 1).result).toBe("locked");
    expect(checkCode(loadEws(), "4321", CODE_LOCK_MS).result).toBe("ok");
  });

  it("is off as shipped and with anything it cannot read", () => {
    expect(loadEws().on).toBe(false);
    localStorage.setItem(EWS_KEY, "nonsense");
    expect(loadEws().on).toBe(false);
    localStorage.setItem(EWS_KEY, JSON.stringify({ on: true, salt: "", hash: "" }));
    expect(loadEws().on).toBe(false);
  });
});

describe("emergency warning from Studio", () => {
  it("offers no launch until switched on, which defines the code with an eye to show it", async () => {
    await render(idle);
    expect(find('[data-action="ews-launch"]')).toBeNull();
    await click('[data-action="ews-switch"]');
    expect(box.querySelectorAll(".secret-eye")).toHaveLength(2);
    await type("ews-code", "4321");
    await type("ews-code-again", "4320");
    await click('[data-action="ews-allow-confirm"]');
    expect(find('[role="alert"]')!.textContent).toBe(EXTRA_TEXT.en.ewsCodeBad);
    await type("ews-code-again", "4321");
    await click('[data-action="ews-allow-confirm"]');
    expect(loadEws().on).toBe(true);
    expect(find('[data-action="ews-launch"]')).not.toBeNull();
    expect(sent).toHaveLength(0);
  });

  it("launches only with the right code and a confirmation", async () => {
    switchedOn();
    await render(idle);
    await click('[data-action="ews-launch"]');
    expect(box.textContent).toContain(EXTRA_TEXT.en.ewsLaunchAsk);
    expect(box.textContent).toContain("FLOOD");
    await type("ews-code", "1111");
    await click('[data-action="ews-start-confirm"]');
    expect(find('[role="alert"]')!.textContent).toBe(EXTRA_TEXT.en.ewsCodeWrong);
    expect(sent).toHaveLength(0);
    await type("ews-code", "4321");
    await click('[data-action="ews-start-confirm"]');
    expect(orders()).toEqual([["ews.start", "ews", { confirm: true }]]);
  });

  it("sends nothing when the confirmation is cancelled", async () => {
    switchedOn();
    await render(idle);
    await click('[data-action="ews-launch"]');
    await type("ews-code", "4321");
    await click('[data-action="ews-cancel"]');
    expect(sent).toHaveLength(0);
    expect(find('[data-action="ews-launch"]')).not.toBeNull();
  });

  it("ends with the code when switched on, and with the confirmation alone when not", async () => {
    switchedOn();
    await render(warning);
    await click('[data-action="ews-end"]');
    await type("ews-code", "4321");
    await click('[data-action="ews-stop-confirm"]');
    expect(orders()).toEqual([["ews.stop", "ews", { confirm: true }]]);
    close();
    localStorage.clear();
    await render(warning);
    await click('[data-action="ews-end"]');
    expect(find('[name="ews-code"]')).toBeNull();
    await click('[data-action="ews-stop-confirm"]');
    expect(orders()).toEqual([["ews.stop", "ews", { confirm: true }]]);
  });

  it("asks for the code already set when it is switched on again", async () => {
    saveEws(defineCode(loadEws(), "4321"));
    await render(idle);
    await click('[data-action="ews-switch"]');
    expect(find('[name="ews-code-again"]')).toBeNull();
    await type("ews-code", "0000");
    await click('[data-action="ews-allow-confirm"]');
    expect(loadEws().on).toBe(false);
    await type("ews-code", "4321");
    await click('[data-action="ews-allow-confirm"]');
    expect(loadEws().on).toBe(true);
  });

  it("says why the server refused", async () => {
    switchedOn();
    for (const [reason, words] of [["already_active", EXTRA_TEXT.en.ewsAlready], ["feature_off", EXTRA_TEXT.en.ewsServerOff]] as const) {
      await render(idle, true, "en", reason);
      await click('[data-action="ews-launch"]');
      await type("ews-code", "4321");
      await click('[data-action="ews-start-confirm"]');
      expect(find('[role="alert"]')!.textContent).toBe(words);
      close();
    }
  });

  it("says that the role lacks the permission, in the eight languages, and offers nothing", async () => {
    switchedOn();
    for (const language of Object.keys(LANGUAGE_NAMES) as Language[]) {
      await render({ ...warning, enabled: false, active: false }, false, language);
      expect(find('[data-testid="ews-state"]')!.textContent).toContain(EXTRA_TEXT[language].ewsDisabled);
      expect(find('[data-testid="ews-denied"]')!.textContent).toBe(EXTRA_TEXT[language].ewsDenied);
      expect(find('[data-testid="ews-server-off"]')!.textContent).toBe(EXTRA_TEXT[language].ewsServerOff);
      expect(box.querySelectorAll("button, input")).toHaveLength(0);
      close();
    }
  });

  it("draws nothing for a server without the warning", async () => {
    await render(null);
    expect(box.textContent).toBe("");
  });
});
