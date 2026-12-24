// @vitest-environment jsdom
// =============================================================================
// SYNWAVE - src/views/Settings.test.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The settings area: it is built from the catalog, sends a change on the
// generation it was made on, confirms what is not live and goes back.
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it } from "vitest";
import { Client } from "../api/client";
import type { Identity, SettingsCatalog, SettingSpec, SettingsView } from "../api/types";
import { LANGUAGE_NAMES, TEXT, type Language } from "../i18n";
import { changesOf, edit, searchSettings } from "../settingsForm";
import { SETTINGS_TEXT } from "../settingsText";
import { SettingsPanel } from "./Settings";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const names = (name: string) => Object.fromEntries(Object.keys(LANGUAGE_NAMES).map((language) => [language, `${name} ${language}`]));
const spec = (id: string, more: Partial<SettingSpec> = {}): SettingSpec => ({
  id, group: id.split(".")[0]!, names: names(id), type: "integer", unit: null, min: null, max: null, step: null, values: null, max_length: null,
  default: 0, permission: "configure", apply: "live", instance: id.includes("{channel}") ? { dimension: "channel", max: 8 } : null, ...more,
});
const catalog: SettingsCatalog = {
  settings_version: "1.0", groups: { fm: names("FM group"), system: names("System group") },
  alarm_limits: { pattern: "alarm.<quantity>.<field>", fields: ["high_alarm"], permission: "configure", apply: "live" },
  settings: [
    spec("fm.{channel}.frequency_hz", { apply: "rf_off", default: 87_500_000 }),
    spec("fm.{channel}.preemphasis_us", { type: "enum", values: [0, 50, 75], apply: "live_gap", default: 50 }),
    spec("fm.{channel}.rds_ps", { type: "string", max_length: 8, permission: "programme", default: "" }),
    spec("system.name", { type: "string", max_length: 40, default: "SYNWAVE" }),
  ],
};
const values = {
  "fm.1.frequency_hz": 87_500_000, "fm.1.preemphasis_us": 50, "fm.1.rds_ps": "", "fm.2.frequency_hz": 90_000_000, "fm.2.preemphasis_us": 50,
  "fm.2.rds_ps": "", "system.name": "SYNWAVE",
};

class Server {
  view: SettingsView = { settings_version: "1.0", generation: 3, rf_off: true, can_rollback: true, values: { ...values } };
  bodies: { path: string; parameters: Record<string, unknown> }[] = [];
  refuse: { code: string; details?: Record<string, unknown> } | null = null;
  permissions = ["read", "programme", "configure"];

  readonly fetch = (async (input: RequestInfo | URL, init: RequestInit = {}) => {
    const path = new URL(String(input)).pathname;
    const reply = (status: number, rest: unknown) => new Response(JSON.stringify(rest), { status });
    const ok = (data: unknown) => reply(200, { status: "ok", data });
    if (path.endsWith("/me")) return ok({ actor: "maria", role: "engineer", permissions: this.permissions });
    if (path.endsWith("/settings/catalog")) return ok(catalog);
    if (path.endsWith("/telemetry/catalog")) {
      return ok({ groups: {}, quantities: [{ id: "pa.forward_power", names: names("Forward"), limits: { high_alarm: 300 } }] });
    }
    if (init.method !== "POST") return ok(this.view);
    const parameters = (JSON.parse(String(init.body)) as { parameters: Record<string, unknown> }).parameters;
    this.bodies.push({ path, parameters });
    if (this.refuse) return reply(409, { status: "error", error: this.refuse });
    const changes = (parameters.changes ?? {}) as Record<string, number>;
    this.view = { ...this.view, generation: this.view.generation + 1, values: { ...this.view.values, ...changes } };
    return ok({ resource: this.view });
  }) as typeof fetch;
}

let box: HTMLDivElement;
let root: Root;
afterEach(() => {
  act(() => root.unmount());
  box.remove();
});

async function render(server: Server, language: Language = "en") {
  const client = new Client({ token: "t" }, "http://server.test", server.fetch);
  const me = (await client.identify()).data as Identity;
  box = document.createElement("div");
  document.body.append(box);
  root = createRoot(box);
  await act(async () => root.render(<SettingsPanel language={language} text={TEXT[language]} client={client} me={me} generation={3} onChanged={() => undefined} />));
}
const control = (name: string) => box.querySelector<HTMLInputElement>(`[name="${name}"]`)!;
const button = (action: string) => box.querySelector<HTMLButtonElement>(`[data-action="${action}"]`)!;
const click = (action: string) => act(async () => button(action).click());
function write(name: string, value: string) {
  const element = control(name);
  const prototype = element.tagName === "SELECT" ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
  act(() => {
    Object.getOwnPropertyDescriptor(prototype, "value")!.set!.call(element, value);
    element.dispatchEvent(new Event(element.tagName === "SELECT" ? "change" : "input", { bubbles: true }));
  });
}

describe("the settings area", () => {
  it("builds the fields from the catalog, for the channel chosen, and searches them", async () => {
    await render(new Server(), "es");
    expect(control("fm.1.frequency_hz").value).toBe("87500000");
    expect(box.textContent).toContain("Valor de fábrica: 87500000");
    write("channel", "2");
    expect(control("fm.2.frequency_hz").value).toBe("90000000");
    write("search", "rds_ps");
    expect([...box.querySelectorAll("[data-setting]")].map((item) => item.getAttribute("data-setting"))).toEqual(["fm.2.rds_ps"]);
    write("search", "nothing-like-this");
    expect(box.textContent).toContain(SETTINGS_TEXT.es.noMatch);
  });

  it("sends the change typed, on the generation it was made on, with the types of the catalog", async () => {
    const server = new Server();
    await render(server);
    write("fm.1.preemphasis_us", "75");
    write("alarm.pa.forward_power.high_alarm", "280");
    expect(control("alarm.pa.forward_power.high_alarm").placeholder).toBe("300");
    await click("apply");
    expect(server.bodies).toEqual([{ path: "/api/v1/settings", parameters: { base_generation: 3, changes: { "fm.1.preemphasis_us": 75, "alarm.pa.forward_power.high_alarm": 280 } } }]);
    expect(box.textContent).toContain(SETTINGS_TEXT.en.applied);
    expect(box.querySelector('[data-testid="pending"]')).toBeNull();
  });

  it("asks before a change that the server wants confirmed, and sends confirm only then", async () => {
    const server = new Server();
    await render(server);
    server.refuse = { code: "INVALID_STATE", details: { reason: "confirmation_required", settings: [{ setting: "fm.1.frequency_hz", apply: "rf_off" }] } };
    write("fm.1.frequency_hz", "100500000");
    await click("apply");
    expect(box.querySelector('[role="alertdialog"]')!.textContent).toContain("fm.{channel}.frequency_hz en (Channel 1)");
    server.refuse = null;
    await click("confirm");
    expect(server.bodies.map((item) => item.parameters.confirm)).toEqual([undefined, true]);
  });

  it("says which setting was refused and keeps what was typed", async () => {
    const server = new Server();
    await render(server);
    server.refuse = { code: "INVALID_SCHEMA", details: { errors: [{ setting: "system.name", code: "INVALID_SCHEMA", reason: "longer than 40" }] } };
    write("system.name", "Something");
    await click("apply");
    expect(box.querySelector('[data-error="system.name"]')!.textContent).toContain("longer than 40");
    expect(control("system.name").value).toBe("Something");
  });

  it("says why a level above the licensed limit was refused, in the language of Studio", async () => {
    const server = new Server();
    catalog.settings.push(spec("fm.{channel}.level_db", { default: -6 }));
    try {
      await render(server, "es");
      server.refuse = { code: "INVALID_STATE", details: {
        reason: "above_licensed_limit", licensed_limit_db: -10,
        errors: [{ setting: "fm.1.level_db", code: "INVALID_STATE", reason: "above the licensed limit of -10 dB" }],
      } };
      write("fm.1.level_db", "-3");
      await click("apply");
      expect(box.querySelector('[data-error="fm.1.level_db"]')!.textContent).toContain("por encima del límite de la licencia, -10 dB");
      expect(control("fm.1.level_db").value).toBe("-3");
    } finally {
      catalog.settings.pop();
    }
  });

  it("says how many days of history the disk has room for, and why more were refused", async () => {
    const server = new Server();
    server.view = { ...server.view, values: { ...values, "system.history_days": 30 }, history_space: { bytes_per_day: 3_000_000, used_bytes: 2000, days_max: 40 } };
    catalog.settings.push(spec("system.history_days", { default: 30 }));
    try {
      await render(server);
      expect(box.querySelector('[data-testid="history-space"]')!.textContent).toBe("The disk has room for up to 40 days.");
      server.refuse = { code: "INVALID_STATE", details: { errors: [{ setting: "system.history_days", code: "INVALID_STATE", reason: "the disk has room for at most 40 days" }] } };
      write("system.history_days", "200");
      await click("apply");
      expect(box.querySelector('[data-error="system.history_days"]')!.textContent).toContain(SETTINGS_TEXT.en.noRoom);
    } finally {
      catalog.settings.pop();
    }
  });

  it("undoes the last change only after a confirmation", async () => {
    const server = new Server();
    await render(server);
    await click("rollback");
    expect(server.bodies).toEqual([]);
    await click("confirm");
    expect(server.bodies).toEqual([{ path: "/api/v1/settings/rollback", parameters: { base_generation: 3, confirm: true } }]);
  });

  it("blocks what needs RF off while it is not confirmed, and what the role may not change", async () => {
    const server = new Server();
    server.view = { ...server.view, rf_off: null };
    server.permissions = ["read", "programme"];
    await render(server);
    expect(control("fm.1.frequency_hz").disabled).toBe(true);
    expect(control("system.name").disabled).toBe(true);
    expect(control("fm.1.rds_ps").disabled).toBe(false);
    expect(box.querySelector('[data-testid="rf-not-off"]')).not.toBeNull();
  });
});

describe("the form of the settings", () => {
  const view: SettingsView = new Server().view;

  it("forgets a value typed back to the one in force", () => {
    expect(edit(edit({}, view, "system.name", "x"), view, "system.name", "SYNWAVE")).toEqual({});
  });

  it("refuses a number that is not one instead of sending a zero", () => {
    expect(changesOf(catalog, { "fm.1.frequency_hz": "" })).toBeNull();
    expect(changesOf(catalog, { "fm.1.frequency_hz": "abc" })).toBeNull();
    expect(changesOf(catalog, { "system.name": "" })).toEqual({ "system.name": "" });
  });

  it("finds a setting by any of its words", () => {
    expect(searchSettings(catalog, "group es name", "es").map((item) => item.id)).toEqual(["system.name"]);
  });

  it("is written in the eight languages with the same keys", () => {
    for (const language of Object.keys(LANGUAGE_NAMES) as Language[]) {
      expect(Object.keys(SETTINGS_TEXT[language])).toEqual(Object.keys(SETTINGS_TEXT.en));
      expect(Object.values(SETTINGS_TEXT[language]).every((value) => value.length > 0)).toBe(true);
    }
  });
});
