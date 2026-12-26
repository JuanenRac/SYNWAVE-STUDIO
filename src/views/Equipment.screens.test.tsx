// =============================================================================
// SYNWAVE - src/views/Equipment.screens.test.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// Continuity, recorder, black box and roles: switched off says so, an offer only
// leads to the emission screen, nothing is invented and a change of roles is
// confirmed before it is sent.
// @vitest-environment jsdom
import { act, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Client } from "../api/client";
import { ACTIONS } from "../api/types";
import { EQUIPMENT_TEXT } from "../equipmentText";
import { LANGUAGE_NAMES, TEXT, type Language } from "../i18n";
import { SCREENS_TEXT } from "../screensText";
import { auditBars } from "./AuditChart";
import { Continuity } from "./Continuity";
import { bytesText, Recorder } from "./Recorder";
import { Roles } from "./Roles";
import { Panel } from "./visual/Panel";
import { blocksOf, minutesOf, nowOf } from "./WeekTimeline";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | null = null;
let host: HTMLElement;

afterEach(async () => {
  await act(async () => root?.unmount());
  root = null;
  host?.remove();
});

interface Sent {
  method: string;
  path: string;
  body?: Record<string, unknown>;
}

/** Answers by the start of the path; a path without an answer is not found, like an older server. */
function server(answers: Record<string, unknown>) {
  const sent: Sent[] = [];
  const fetcher = (async (input: RequestInfo | URL, init: RequestInit = {}) => {
    const path = String(input);
    const body = typeof init.body === "string" ? (JSON.parse(init.body) as Record<string, unknown>) : undefined;
    sent.push({ method: init.method ?? "GET", path, ...(body ? { body } : {}) });
    const found = Object.keys(answers).sort((a, b) => b.length - a.length).find((key) => path === key || path.startsWith(`${key}?`));
    const reply = (status: number, rest: Record<string, unknown>) => new Response(JSON.stringify({ system_boot_id: "b", status: status < 300 ? "ok" : "error", ...rest }), { status });
    return found === undefined ? reply(404, { error: { code: "NOT_FOUND" } }) : reply(200, { data: answers[found] });
  }) as typeof fetch;
  return { sent, client: new Client({ token: "tok" }, "", fetcher) };
}

async function draw(node: ReactNode) {
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  await act(async () => root!.render(node));
  await act(async () => new Promise((done) => setTimeout(done, 0)));
  return host;
}

const click = async (selector: string) => act(async () => host.querySelector<HTMLElement>(selector)!.click());
const me = { actor: "maria", role: "administrator", permissions: [...ACTIONS] };

const continuity = {
  enabled: true, available: true, link: "ok", resume: { state: "offered", reason: "power came back" }, standby: { state: "waiting", reason: "" },
  was_on_air_at_cut: true, peer_alarm: "PEER_FAILED", take: { orders: ["transmitter.arm", "transmitter.activate"], arm_enabled: true },
  peer: { receives: true, sends: false, sent_ok: null, last_report_at: null }, simulated: true,
};

describe("continuity", () => {
  it("offers to go to the emission screen and sends no order of its own", async () => {
    const { sent, client } = server({ "/api/continuity": continuity });
    const opened = vi.fn();
    const page = await draw(<Continuity language="en" text={TEXT.en} client={client} me={me} onOpen={opened} />);
    expect(page.querySelector('[data-testid="peer-alarm"]')!.textContent).toBe(EQUIPMENT_TEXT.en.alarm_PEER_FAILED);
    expect(page.querySelectorAll('[data-action="take"]')).toHaveLength(1);
    await click('[data-action="take"]');
    expect(opened).toHaveBeenCalledTimes(1);
    expect(sent.every((request) => request.method === "GET")).toBe(true);
  });

  it("says it is switched off and draws no offer", async () => {
    const { client } = server({ "/api/continuity": { ...continuity, enabled: false, link: "off", resume: null, standby: null, peer_alarm: null } });
    const page = await draw(<Continuity language="en" text={TEXT.en} client={client} me={me} onOpen={() => {}} />);
    expect(page.querySelector('[data-testid="continuity-off"]')).not.toBeNull();
    expect(page.querySelector('[data-action="take"]')).toBeNull();
  });

  it("says so when the server does not have it", async () => {
    const { client } = server({});
    const page = await draw(<Continuity language="es" text={TEXT.es} client={client} me={me} onOpen={() => {}} />);
    expect(page.textContent).toContain(EQUIPMENT_TEXT.es.tooOld);
  });

  it("offers nothing to take when arming is switched off", async () => {
    const { client } = server({ "/api/continuity": { ...continuity, take: { ...continuity.take, arm_enabled: false } } });
    const page = await draw(<Continuity language="en" text={TEXT.en} client={client} me={me} onOpen={() => {}} />);
    expect(page.querySelector('[data-action="take"]')).toBeNull();
    expect(page.textContent).toContain(EQUIPMENT_TEXT.en.armOff);
  });
});

const recorder = {
  enabled: true, link: "ok", downloads: true, mark_alarms: true, marks_lost: 0, bytes: 2048, dropped_bytes: 0, errors: 0, stopped_no_space: false,
  marks: 1, audio_codec: "opus", audio_fallback: false,
};
const now = Date.now();
const file = { file: "2026-01-01/1_audio.opus", stream: "audio", start_ms: now - 60_000, end_ms: null, bytes: 10, complete: false, marked: true };
const recorded = {
  "/api/recorder": recorder,
  "/api/recorder/list": { items: [file], next_from_ms: null },
  "/api/recorder/marks": { items: [{ t_ms: now - 30_000, source: "server", text: "alarm" }], next_from_ms: null },
  "/api/blackbox": { enabled: true, readable: true, supervisor: null, captures: [{ id: "bb-1-test", cause: "test", fault_ms: 5, complete: true, simulated: true, bytes: 100, written_at: "2026-01-01T00:00:00Z", kept: false }] },
};

describe("recorder and black box", () => {
  it("draws the files and marks and opens the figures of one", async () => {
    const { client } = server(recorded);
    const page = await draw(<Recorder language="en" text={TEXT.en} client={client} me={me} />);
    expect(page.querySelector(`rect[data-file="${file.file}"]`)).not.toBeNull();
    expect(page.querySelector('[data-testid="marks"]')!.textContent).toContain("alarm");
    await click(`ul[data-testid="files"] button`);
    expect(page.querySelector('[data-testid="file-detail"]')!.textContent).toContain(file.file);
    expect(page.querySelector('[data-action="download"]')).not.toBeNull();
  });

  it("keeps a capture with the word of the person", async () => {
    const { sent, client } = server({ ...recorded, "/api/blackbox/bb-1-test/keep": { id: "bb-1-test", kept: true } });
    await draw(<Recorder language="en" text={TEXT.en} client={client} me={me} />);
    await click('[data-action="capture-keep"]');
    expect(sent.find((request) => request.method === "POST")).toEqual({ method: "POST", path: "/api/blackbox/bb-1-test/keep", body: { keep: true } });
  });

  it("asks for nothing of a recorder switched off and says so", async () => {
    const { sent, client } = server({ "/api/recorder": { ...recorder, enabled: false, link: "off" }, "/api/blackbox": { enabled: false, readable: null, captures: [], supervisor: null } });
    const page = await draw(<Recorder language="en" text={TEXT.en} client={client} me={me} />);
    expect(page.querySelector('[data-testid="recorder-off"]')).not.toBeNull();
    expect(page.querySelector('[data-testid="blackbox-off"]')).not.toBeNull();
    expect(sent.some((request) => request.path.startsWith("/api/recorder/"))).toBe(false);
  });

  it("writes sizes, and a dash for what was not read", () => {
    expect(bytesText(null)).toBe("—");
    expect(bytesText(512)).toBe("512 B");
    expect(bytesText(2048)).toBe("2.0 KiB");
    expect(bytesText(20 * 1024 * 1024)).toBe("20 MiB");
  });
});

const roles = {
  editable: true, air_editable: false, locked: ["administer", "arm", "transmit", "level_ceiling"], changed: [],
  security_file: { read: ["viewer", "administrator"], inhibit: ["operator"], configure: ["engineer"] },
  actions: ["read", "configure", "inhibit", "administer", "arm"],
  roles: [
    { role: "viewer", permissions: ["read"], users: [] },
    { role: "operator", permissions: ["inhibit"], users: [{ actor: "ana", kind: "user", disabled: false }] },
    { role: "engineer", permissions: ["configure"], users: [] },
    { role: "administrator", permissions: ["read", "administer"], users: [] },
  ],
};

describe("roles", () => {
  it("locks what never changes and sends a whole list after a confirmation", async () => {
    const { sent, client } = server({ "/api/admin/roles": roles });
    const page = await draw(<Roles language="en" text={TEXT.en} client={client} />);
    const box = (name: string) => page.querySelector<HTMLInputElement>(`input[name="${name}"]`)!;
    expect(box("administer-administrator").disabled).toBe(true);
    expect(box("arm-operator").disabled).toBe(true);
    expect(box("inhibit-operator").disabled).toBe(true);
    expect(box("read-administrator").disabled).toBe(true);
    await click('input[name="configure-operator"]');
    await click('[data-action="roles-save"]');
    expect(sent.filter((request) => request.method === "POST")).toHaveLength(0);
    await click('[data-action="roles-confirm"]');
    expect(sent.find((request) => request.method === "POST")!.body).toEqual({ confirm: true, permissions: { configure: ["operator", "engineer"] } });
  });

  it("is only read while the server has it switched off", async () => {
    const { client } = server({ "/api/admin/roles": { ...roles, editable: false, locked: roles.actions } });
    const page = await draw(<Roles language="en" text={TEXT.en} client={client} />);
    expect(page.querySelector('[data-testid="roles-off"]')).not.toBeNull();
    expect([...page.querySelectorAll<HTMLInputElement>("input[type=checkbox]")].every((box) => box.disabled)).toBe(true);
  });

  it("shows the list of an older server that only reads it", async () => {
    const { client } = server({ "/api/admin/roles": { actions: roles.actions, roles: roles.roles } });
    const page = await draw(<Roles language="en" text={TEXT.en} client={client} />);
    expect(page.querySelector('[data-testid="roles-off"]')!.textContent).toBe(EQUIPMENT_TEXT.en.tooOld);
    expect([...page.querySelectorAll<HTMLInputElement>("input[type=checkbox]")].every((box) => box.disabled)).toBe(true);
  });
});

describe("folding cards", () => {
  it("starts open, folds and keeps what is inside", async () => {
    const page = await draw(<Panel title="Files" glyph="file">inside</Panel>);
    const toggle = page.querySelector<HTMLButtonElement>(".panel-toggle")!;
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    await act(async () => toggle.click());
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(page.querySelector<HTMLElement>(".panel-body")!.hidden).toBe(true);
    expect(page.textContent).toContain("inside");
  });
});

describe("graphs", () => {
  it("place the entries of a day, over midnight too, and where the server says it is now", () => {
    expect(minutesOf("24:00")).toBe(1440);
    expect(minutesOf("7:00")).toBeNull();
    const entry = (start: string, end: string) => ({ id: start, name: "", days: [1], start, end, changes: {} });
    expect(blocksOf([entry("08:00", "10:00"), entry("23:00", "01:00"), entry("", "")]).map((block) => [block.from, block.to])).toEqual([[480, 600], [1380, 1440]]);
    expect(nowOf("2024-01-07T13:30:00")).toEqual({ day: 7, minute: 810 });
    expect(nowOf(undefined)).toBeNull();
  });

  it("count the audit over its own span, refused apart", () => {
    const entry = (at: string, outcome: string) => ({ timestamp_utc: at, actor: "a", role: "viewer", action: "x", target: "y", outcome });
    const bars = auditBars([entry("2026-01-01T00:00:00Z", "ACCEPTED"), entry("2026-01-02T00:00:00Z", "PERMISSION_DENIED")], 4)!;
    expect(bars.counts).toEqual([{ accepted: 1, other: 0 }, { accepted: 0, other: 0 }, { accepted: 0, other: 0 }, { accepted: 0, other: 1 }]);
    expect(auditBars([])).toBeNull();
  });
});

describe("words of the new screens", () => {
  it("are complete in the eight languages", () => {
    const languages = Object.keys(LANGUAGE_NAMES) as Language[];
    for (const table of [EQUIPMENT_TEXT, SCREENS_TEXT]) {
      const keys = Object.keys(table.en).sort();
      for (const language of languages) {
        expect(Object.keys(table[language]).sort(), language).toEqual(keys);
        for (const word of Object.values(table[language])) expect(String(word).trim().length, language).toBeGreaterThan(0);
      }
    }
    for (const action of ACTIONS) expect((EQUIPMENT_TEXT.en as Record<string, string>)[`act_${action}`], action).toBeTruthy();
  });
});
