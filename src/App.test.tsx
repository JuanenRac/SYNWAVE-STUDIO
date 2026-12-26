// @vitest-environment jsdom
// =============================================================================
// SYNWAVE - src/App.test.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
import "fake-indexeddb/auto";
import { act, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";
import { AREAS, LANGUAGE_NAMES, TEXT, type Language } from "./i18n";
import { SESSION_KEY } from "./session";
import { SESSION_END_TEXT } from "./sessionEndText";
import { alarm, FakeServer, FakeSocket, reading, system } from "./testServer";
import { QualityMark, RfMark, SeverityMark } from "./views/Marks";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let host: HTMLDivElement;
let root: Root;
let server: FakeServer;

const flush = () => act(async () => {
  await vi.advanceTimersByTimeAsync(0);
});
/** Encrypting and reading the key back take real turns of the event loop. */
const pause = globalThis.setTimeout;
const until = async (check: () => void) => {
  for (let turn = 0; turn < 200; turn += 1) {
    try {
      check();
      return;
    } catch {
      // Each act lets React draw what arrived meanwhile.
      await act(async () => {
        await new Promise((done) => pause(done, 10));
        await vi.advanceTimersByTimeAsync(0);
      });
    }
  }
  check();
};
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

const notices = () => host.querySelectorAll('[data-testid="simulation-notice"]').length;

async function signIn(remember = false, token = "good-token") {
  await start();
  await click('input[name="by-token"]');
  type('input[name="token"]', token);
  if (remember) await click('input[name="remember"]');
  await click('button[type="submit"]');
}

beforeEach(() => {
  vi.useFakeTimers({ toNotFake: ["setImmediate"] }); // IndexedDB works on it.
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
  it("has every area and every key in the eight languages", () => {
    expect(AREAS).toHaveLength(26);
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
    await until(() => expect(localStorage.getItem(SESSION_KEY)).not.toBeNull());
    expect(JSON.stringify(localStorage)).not.toContain("good-token");
    act(() => root.unmount());
    root = createRoot(host);
    await start();
    await until(() => find('[data-testid="sign-out"]'));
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
    expect(find('[data-testid="session-ended"]').textContent).toBe(SESSION_END_TEXT.en.ended);
  });

  it("says that the server restarted when that is why the session is gone", async () => {
    await signIn();
    server.token = "rotated";
    server.boot = "boot-2";
    await act(async () => {
      await vi.advanceTimersByTimeAsync(2100);
    });
    expect(find('[data-testid="session-ended"]').textContent).toBe(SESSION_END_TEXT.en.restarted);
  });
});

describe("identity and roles", () => {
  const offered = () => ({
    mute: host.querySelector('[data-action="mute"]') !== null,
    acknowledge: host.querySelector('[data-action="acknowledge"]') !== null,
    clear: host.querySelector('[data-action="clear-fault"]') !== null,
    configure: host.querySelector('[data-testid="no-configure"]') === null,
  });
  const latched = { ...alarm, severity: "CRITICAL" as const, latched: true };

  it("asks only for the token and shows the user and role the server says", async () => {
    server.role = "operator";
    await signIn();
    expect(host.querySelector('input[name="actor"]')).toBeNull();
    expect(find('[data-testid="user"]').textContent).toBe(`${TEXT.en.user}: maria (${TEXT.en.role_operator})`);
  });

  it("offers nothing the role may not do", async () => {
    server.alarms = [latched];
    server.role = "viewer";
    server.permissions = ["read"];
    await signIn();
    await click('[data-area="alarms"]');
    expect(offered()).toEqual({ mute: false, acknowledge: false, clear: false, configure: false });
    expect(find('[data-area="profiles"]').textContent).toBe(TEXT.en.profiles);
    expect(host.querySelector('[data-testid="no-configure"]')?.textContent).toBe(TEXT.en.noConfigure);
    expect(host.querySelector("form")).toBeNull();
  });

  it("offers each action with its own permission", async () => {
    server.alarms = [latched];
    server.permissions = ["read", "clear_fault"];
    await signIn();
    await click('[data-area="alarms"]');
    expect(offered()).toEqual({ mute: false, acknowledge: false, clear: true, configure: false });
  });

  it("asks who the token is again when the server has started again", async () => {
    await signIn();
    expect(offered().mute).toBe(true);
    server.boot = "boot-2";
    server.role = "viewer";
    server.permissions = ["read"];
    await act(async () => {
      await vi.advanceTimersByTimeAsync(2100);
    });
    expect(offered().mute).toBe(false);
    expect(find('[data-testid="user"]').textContent).toContain(TEXT.en.role_viewer);
  });

  it("says that a server without that question is too old", async () => {
    server.refuse = { "/me": "NOT_FOUND" };
    await signIn();
    expect(find('[role="alert"]').textContent).toBe(TEXT.en.serverTooOld);
  });
});

describe("RF mute request", () => {
  const sent = () => server.requests.filter((request) => request.path.endsWith("/api/v1/rf/inhibit"));

  it("is sent only after a confirmation, with the user of the token", async () => {
    await signIn();
    await click('[data-action="mute"]');
    await click('[data-action="mute-cancel"]');
    await click('[data-action="mute"]');
    expect(sent()).toHaveLength(0);
    await click('[data-action="mute-confirm"]');
    expect(sent()).toHaveLength(1);
    expect(sent()[0]!.body).toMatchObject({ actor: "maria", action: "rf.inhibit", target: "rf" });
    expect(find('[data-testid="rf-mute"]').textContent).toContain(TEXT.en.muteSent);
    // Every order Studio sent: none of them leads towards transmission.
    expect(server.requests.some((request) => /\/(arm|tx|transmit|start|activate)\b/.test(request.path))).toBe(false);
  });

  it("stays offered when the server stops answering, and says when it was not applied", async () => {
    await signIn();
    server.refuse = { "/system": "BUSY", "/rf/inhibit": "INTERNAL_FAULT" };
    await act(async () => {
      await vi.advanceTimersByTimeAsync(8000);
    });
    await click('[data-action="mute"]');
    await click('[data-action="mute-confirm"]');
    const shown = find('[data-testid="rf-mute"]').textContent;
    expect(shown).toContain(TEXT.en.err_INTERNAL_FAULT);
    expect(shown).not.toContain(TEXT.en.muteSent);
  });
});

describe("clearing a latched fault", () => {
  const sent = () => server.requests.filter((request) => request.path.endsWith("/maintenance/clear-fault"));
  const open = async () => {
    server.alarms = [{ ...alarm, severity: "CRITICAL", latched: true }];
    await signIn();
    await click('[data-area="alarms"]');
  };

  it("is sent only after a confirmation and names the alarm", async () => {
    await open();
    await click('[data-action="clear-fault"]');
    await click('[data-action="clear-cancel"]');
    await click('[data-action="clear-fault"]');
    expect(sent()).toHaveLength(0);
    await click('[data-action="clear-confirm"]');
    expect(sent()[0]!.body).toMatchObject({ actor: "maria", action: "fault.clear", target: "a1", parameters: { alarm_id: "a1" } });
    expect(host.querySelector('[data-action="clear-fault"]')).toBeNull();
  });

  it("says why the server kept it", async () => {
    await open();
    server.refuse = { "/clear-fault": "INTERLOCK_OPEN" };
    await click('[data-action="clear-fault"]');
    await click('[data-action="clear-confirm"]');
    expect(host.textContent).toContain(TEXT.en.err_INTERLOCK_OPEN);
    expect(host.querySelector('[data-action="clear-fault"]')).not.toBeNull();
  });

  it("is not offered for an alarm that is not latched", async () => {
    await signIn();
    await click('[data-area="alarms"]');
    expect(host.querySelector('[data-action="clear-fault"]')).toBeNull();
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

describe("transmitter status panel", () => {
  const snapshot = (telemetry = [reading], alarms = [alarm]) => act(() => FakeSocket.last!.receive({
    type: "snapshot", data: { boot_id: "boot-1", telemetry, alarms, ...system },
  }));

  it("shows the state, the RF condition, the telemetry and the active alarms", async () => {
    await signIn();
    snapshot();
    await flush();
    expect(find('[data-testid="panel-transmitter"]').textContent).toContain(TEXT.en.tx_STOPPED);
    expect(find('[data-testid="panel-rf"]').textContent).toContain(TEXT.en.rf_MUTED);
    expect(find('[data-testid="panel-telemetry"]').dataset.old).toBe("false");
    expect(find('[data-testid="panel-telemetry"]').textContent).toContain(`${TEXT.en.q_VALID}: 1`);
    expect(find(".panel-alarms li").textContent).toContain("SIM_SENSOR_FAULT");
  });

  it("acknowledges from the panel with the user as actor", async () => {
    await signIn();
    await click('[data-action="panel-acknowledge"]');
    const sent = server.requests.find((request) => request.path.endsWith("/a1/acknowledge"))!;
    expect(sent.body).toMatchObject({ actor: "maria", action: "alarm.acknowledge", target: "a1" });
    expect(find(".panel-alarms li").textContent).toContain(`${TEXT.en.acknowledgedBy} maria`);
  });

  it("does not offer to acknowledge to a role that may not", async () => {
    server.permissions = ["read"];
    await signIn();
    expect(host.querySelector('[data-action="panel-acknowledge"]')).toBeNull();
    expect(find(".panel-alarms li")).toBeTruthy();
  });

  it("says that telemetry that stops arriving is old", async () => {
    await signIn();
    snapshot();
    await flush();
    expect(find('[data-testid="panel-telemetry"]').dataset.old).toBe("false");
    await act(async () => {
      await vi.advanceTimersByTimeAsync(5000);
    });
    expect(find('[data-testid="panel-telemetry"]').dataset.old).toBe("true");
    expect(find('[data-testid="panel-telemetry"]').textContent).toContain(TEXT.en.telemetryOld);
    expect(find('[data-testid="panel-telemetry"]').textContent).toContain(`${TEXT.en.q_STALE}: 1`);
  });

  it("shows unknown, not the last state, when the server stops answering", async () => {
    await signIn();
    server.refuse = { "/system": "BUSY" };
    await act(async () => {
      await vi.advanceTimersByTimeAsync(8000);
    });
    expect(find('[data-testid="panel-transmitter"]').textContent).not.toContain(TEXT.en.tx_STOPPED);
    expect(find('[data-testid="panel-rf"]').textContent).toContain(TEXT.en.rf_UNKNOWN);
  });

  it("lists five active alarms and counts the rest", async () => {
    server.alarms = Array.from({ length: 7 }, (_, index) => ({ ...alarm, alarm_id: `a${index}`, code: `SIM_${index}` }));
    await signIn();
    expect(host.querySelectorAll(".panel-alarms li")).toHaveLength(5);
    expect(find('[data-testid="panel-more"]').textContent).toContain("2");
  });

  it("keeps the request to mute RF in the header in every area and when the server is silent", async () => {
    await signIn();
    for (const area of ["dashboard", "alarms", "profiles", "rf"]) {
      await click(`[data-area="${area}"]`);
      expect(find('header [data-action="mute"]')).toBeTruthy();
    }
    server.refuse = { "/system": "BUSY" };
    await act(async () => {
      await vi.advanceTimersByTimeAsync(8000);
    });
    expect(find('header [data-action="mute"]')).toBeTruthy();
    await click('[data-action="mute"]');
    await click('[data-action="mute-confirm"]');
    expect(server.requests.some((request) => request.path.endsWith("/api/v1/rf/inhibit"))).toBe(true);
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

describe("the request to mute in the page", () => {
  const panel = () => find('[data-testid="panel-mute"]');

  it("says that nothing is reported by a server that does not track it", async () => {
    await signIn();
    expect(panel().getAttribute("data-mute")).toBe("NO_REPORT");
    expect(host.querySelector('[data-testid="mute-state"]')).toBeNull();
  });

  it("tells a request from a confirmation", async () => {
    const before = system.transmitter;
    try {
      system.transmitter = { ...before, mute_request: { status: "REQUESTED", requested_at: "", deadline: "" } };
      await signIn();
      expect(panel().textContent).toContain(TEXT.en.mute_REQUESTED);
      expect(find('[data-testid="mute-state"]').getAttribute("data-mute")).toBe("REQUESTED");
    } finally {
      system.transmitter = before;
    }
  });
});

describe("the notice of something simulated", () => {
  it("is written once, whatever area is open", async () => {
    await signIn();
    await until(() => expect(notices()).toBe(1));
    for (const area of ["dashboard", "alarms", "rf", "fm", "dab", "nodes", "validation", "about"]) {
      await click(`[data-area="${area}"]`);
      expect(notices()).toBe(1);
      // Its own words are the only ones about it on the page.
      const page = host.querySelector("main")!.cloneNode(true) as HTMLElement;
      for (const help of page.querySelectorAll("details")) help.remove();
      expect(page.textContent).not.toMatch(/simulated/i);
    }
  });
});
