// @vitest-environment jsdom
// =============================================================================
// SYNWAVE - src/views/ChainNetwork.test.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The network settings of the DAB chain: everything off at first, the lines it
// writes for chain.conf, what it refuses and that nothing is applied from here.
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { chainLines, emptyNetwork, networkProblems, savedNetwork } from "../chainNetwork";
import { LANGUAGE_NAMES, type Language } from "../i18n";
import { NETWORK_TEXT } from "../networkText";
import { ChainNetworkPanel } from "./ChainNetworkPanel";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let box: HTMLDivElement;
let root: Root;
beforeEach(() => {
  localStorage.clear();
  box = document.createElement("div");
  document.body.append(box);
  root = createRoot(box);
  act(() => root.render(<ChainNetworkPanel language="en" subchannels={[1, 2]} />));
});
afterEach(() => {
  act(() => root.unmount());
  box.remove();
});

const one = <T extends Element>(selector: string) => box.querySelector<T>(selector)!;
const click = (selector: string) => act(() => one<HTMLElement>(selector).click());
const lines = () => one('[data-testid="chain-lines"]').textContent!.trim().split("\n");

describe("the network settings of the DAB chain", () => {
  it("starts closed and with everything off", () => {
    expect(box.querySelector('[data-testid="chain-lines"]')).toBeNull();
    click('[data-action="network-open"]');
    expect(lines()).toEqual(["mux.zmq_enabled = off", "mux.watch_multiplex = off"]);
    expect(one<HTMLButtonElement>('[data-action="apply-network"]').disabled).toBe(true);
    expect(box.textContent).toContain(NETWORK_TEXT.en.applyWhy);
  });

  it("writes the lines of an input and of a destination, which starts switched off", () => {
    click('[data-action="network-open"]');
    click('input[name="zmq-2"]');
    expect(one('[data-testid="network-problems"] [data-code="zmq_off"]').textContent).toContain("Input of sub-channel 2");
    expect(one<HTMLButtonElement>('[data-action="download-network"]').disabled).toBe(true);
    click('input[name="zmq_enabled"]');
    click('[data-action="add-destination"]');
    click('input[name="pft-1"]');
    expect(box.querySelector('[data-testid="network-problems"]')).toBeNull();
    expect(lines()).toEqual(["mux.zmq_enabled = on", "mux.watch_multiplex = off", "source.2 = zmq:127.0.0.1:9202",
      "mux.destination.1 = udp:127.0.0.1:12001 pft", "mux.destination.1.enabled = off"]);
    expect(savedNetwork().destinations).toHaveLength(1);
  });

  it("refuses a bad address or port and takes at most sixteen destinations", () => {
    const bad = { ...emptyNetwork(), destinations: [{ id: 1, kind: "udp" as const, address: "host", port: 70000, pft: false, fec: 2, enabled: true }] };
    expect(networkProblems(bad, []).map((item) => item.code)).toEqual(["address", "port", "fec"]);
    expect(chainLines(bad)).toContain("mux.destination.1.enabled = on");
    click('[data-action="network-open"]');
    for (let i = 0; i < 16; i += 1) click('[data-action="add-destination"]');
    expect(box.querySelectorAll("[data-destination]")).toHaveLength(16);
    expect(one<HTMLButtonElement>('[data-action="add-destination"]').disabled).toBe(true);
  });

  it("is written in the eight languages without an empty text", () => {
    for (const language of Object.keys(LANGUAGE_NAMES) as Language[]) {
      expect(Object.keys(NETWORK_TEXT[language])).toEqual(Object.keys(NETWORK_TEXT.en));
      expect(Object.values(NETWORK_TEXT[language]).every((value) => value.trim() !== "")).toBe(true);
    }
  });
});
