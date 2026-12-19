// @vitest-environment jsdom
// =============================================================================
// SYNWAVE - src/App.test.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D)
// GPL-3.0-or-later - see LICENSE
// =============================================================================
import { act, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";
import { AREAS, LANGUAGE_NAMES, TEXT, type Language } from "./i18n";
import { SESSION_KEY } from "./session";
import { alarm, FakeServer, FakeSocket, reading, system } from "./testServer";
import { QualityMark, RfMark, SeverityMark } from "./views/Marks";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let host: HTMLDivElement;
let root: Root;
let server: FakeServer;

const flush = () => act(async () => {
  await vi.advanceTimersByTimeAsync(0);
});
const find = <T extends Element = HTMLElement>(selector: string) => {
  const found = host.querySelector<T>(selector);
  if (!found) throw new Error(`nothing matches ${selector}`);
  return found;
};
const click = async (selector: string) => {
  act(() => find(selector).click());
  await flush();
};
const type = (selector: string, value: string) => {
  const input = find<HTMLInputElement>(selector);
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(input, value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
};

async function start() {
  act(() => root.render(<App initial="en" connections={{ transport: server.fetch, socket: (url) => new FakeSocket(url) }} />));
  await flush();
}

async function signIn(remember = false, token = "good-token") {
  await start();
  type('input[name="actor"]', "maria");
  type('input[name="token"]', token);
  if (remember) await click('input[name="remember"]');
  await click('button[type="submit"]');
}

beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
  FakeSocket.last = null;
  server = new FakeServer();
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.useRealTimers();
});

describe("texts", () => {
  it("has the thirteen areas and every key in the eight languages", () => {
    expect(AREAS).toHaveLength(13);
    expect(Object.keys(LANGUAGE_NAMES)).toHaveLength(8);
    for (const language of Object.keys(LANGUAGE_NAMES) as Language[]) {
      expect(Object.keys(TEXT[language]).sort()).toEqual(Object.keys(TEXT.en).sort());
      expect(Object.values(TEXT[language]).every((value) => value.length > 0)).toBe(true);
    }
  });

  it("starts with the sign-in form in the chosen language", () => {
    const markup = renderToStaticMarkup(<App initial="es" />);
    expect(markup).toContain(TEXT.es.loginTitle);
    expect(markup).toContain(TEXT.es.rememberHint);
  });
});

describe("marks", () => {
  it("tells every severity, quality and RF condition by shape, sign and words", () => {
    const drawn = (nodes: ReactNode[]) =>nodes.map((node) => {
      const markup = renderToStaticMarkup(<>{node}</>);
      return `${/data-shape="(\w+)"/.exec(markup)?.[1]} ${/<text[^>]*>(.*?)<\/text>/.exec(markup)?.[1]}`;
    });
    const severities = drawn((["INFO", "WARNING", "ERROR", "CRITICAL"] as const).map((s) => <SeverityMark severity={s} text={s} />));
    const conditions = drawn((["MUTED", "ACTIVE", "FAULT-MUTED", "UNKNOWN"] as const).map((c) => <RfMark condition={c} text={c} />));
    expect(new Set(severities).size).toBe(4);
    expect(new Set(conditions).size).toBe(4);
    expect(renderToStaticMarkup(<QualityMark quality="STALE" text="Stale" />)).toContain("Stale");
  });
});

describe("access", () => {
  it("refuses a wrong token and stays on the form", async () => {
    await signIn(true, "wrong");
    expect(find('[role="alert"]').textContent).toBe(TEXT.en.err_UNAUTHENTICATED);
    expect(localStorage.getItem(SESSION_KEY)).toBeNull();
  });

  it("does not store the token unless asked, and never puts it in an address", async () => {
    await signIn();
    expect(find('[data-testid="connection"]').textContent).toContain(TEXT.en.reconnecting);
    expect(JSON.stringify(localStorage)).not.toContain("good-token");
    expect(server.requests.every((request) => !request.path.includes("good-token"))).toBe(true);
    expect(FakeSocket.last?.url).not.toContain("good-token");
  });

  it("remembers when asked, signs in again by itself and forgets on sign out", async () => {
    await signIn(true);
    expect(localStorage.getItem(SESSION_KEY)).toContain("good-token");
    act(() => root.unmount());
    root = createRoot(host);
    await start();
    await click('[data-testid="sign-out"]');
    expect(localStorage.getItem(SESSION_KEY)).toBeNull();
    expect(host.textContent).toContain(TEXT.en.loginTitle);
  });

  it("goes back to the form when the server stops accepting the token", async () => {
    await signIn();
    server.token = "rotated";
    await act(async () => {
      await vi.advanceTimersByTimeAsync(2100);
    });
    expect(host.textContent).toContain(TEXT.en.loginTitle);
    expect(host.textContent).toContain(TEXT.en.err_UNAUTHENTICATED);
  });
});

describe("dashboard and live channel", () => {
  it("sends the token as the first message and shows what arrives", async () => {
    await signIn();
    const socket = FakeSocket.last!;
    act(() => socket.onopen?.());
    expect(JSON.parse(socket.sent[0]!)).toEqual({ type: "auth", token: "good-token" });
    act(() => socket.receive({ type: "snapshot", data: { boot_id: "boot-1", telemetry: [reading], alarms: [alarm], ...system } }));
    await flush();
    expect(find('[data-testid="connection"]').textContent).toContain(TEXT.en.connected);
    expect(find('[data-testid="rf"]').textContent).toContain(TEXT.en.rf_MUTED);
    expect(find("tbody tr").textContent).toContain("12 V");
    expect(find("tbody tr").dataset.quality).toBe("VALID");
    expect(host.textContent).toContain(TEXT.en.noTransmit);
  });

  it("marks telemetry that stops arriving as stale", async () => {
    await signIn();
    act(() => FakeSocket.last!.receive({ type: "snapshot", data: { boot_id: "boot-1", telemetry: [reading], alarms: [], ...system } }));
    await flush();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(5000);
    });
    expect(find("tbody tr").dataset.quality).toBe("STALE");
  });

  it("shows nothing as good when the server stops answering", async () => {
    await signIn();
    server.refuse = { "/system": "BUSY" };
    await act(async () => {
      await vi.advanceTimersByTimeAsync(8000);
    });
    expect(find('[data-testid="connection"]').textContent).toContain(TEXT.en.offline);
    expect(find('[data-testid="rf"]').textContent).toContain(TEXT.en.rf_UNKNOWN);
    expect(find('[data-testid="health"]').textContent).toBe(TEXT.en.health_UNKNOWN);
  });
});

describe("alarms", () => {
  it("acknowledges with the user as actor", async () => {
    await signIn();
    await click('[data-area="alarms"]');
    await click(".alarms button");
    const sent = server.requests.find((request) => request.path.endsWith("/a1/acknowledge"))!;
    expect(sent.body).toMatchObject({ actor: "maria", action: "alarm.acknowledge", target: "a1" });
    expect(host.textContent).toContain(`${TEXT.en.acknowledgedBy} maria`);
  });

  it("says when the role may not", async () => {
    server.refuse = { "/acknowledge": "PERMISSION_DENIED" };
    await signIn();
    await click('[data-area="alarms"]');
    await click(".alarms button");
    expect(host.textContent).toContain(TEXT.en.err_PERMISSION_DENIED);
  });
});

describe("configuration transaction", () => {
  const prepare = async () => {
    await signIn();
    await click('[data-area="profiles"]');
    type('input[name="setting-name"]', "test.level");
    type('input[name="setting-value"]', "5");
    await click('form button[type="submit"]');
    for (const step of ["stage", "validate", "prepare"]) await click(`[data-step="${step}"]`);
  };

  it("walks the steps and commits only after a confirmation", async () => {
    await prepare();
    await click('[data-step="commit"]');
    expect(server.requests.some((request) => request.path.endsWith("/commit"))).toBe(false);
    await click('[data-step="confirm"]');
    expect(find('[data-testid="txn-state"]').dataset.state).toBe("COMPLETE");
    const orders = server.requests.filter((request) => request.method === "POST");
    expect(orders[0]!.body).toMatchObject({ action: "config.create", parameters: { base_generation: 0, settings: { "test.level": 5 } } });
    expect(orders.map((request) => request.path.split("/").pop())).toEqual(["config-transactions", "stage", "validate", "prepare", "commit"]);
    expect(orders.some((request) => /\/(arm|transmit|start)/.test(request.path))).toBe(false);
  });

  it("names the guards that block a commit", async () => {
    await prepare();
    server.refuse = { "/commit": "INTERLOCK_OPEN" };
    await click('[data-step="commit"]');
    await click('[data-step="confirm"]');
    expect(host.textContent).toContain(TEXT.en.guard_MUTE_CONFIRMED);
    expect(find('[data-testid="txn-state"]').dataset.state).toBe("PREPARED");
  });

  it("does not send settings the API would refuse", async () => {
    await signIn();
    await click('[data-area="profiles"]');
    type('input[name="setting-name"]', "Bad name");
    await click('form button[type="submit"]');
    expect(host.textContent).toContain(TEXT.en.invalidSettings);
    expect(server.requests.some((request) => request.method === "POST")).toBe(false);
  });
});
