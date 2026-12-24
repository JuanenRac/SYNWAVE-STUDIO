// @vitest-environment jsdom
// =============================================================================
// SYNWAVE - src/views/Multiplex.test.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The editor itself: a multiplex is built by hand, its capacity follows and the
// draft stays.
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { MULTIPLEX_TEXT } from "../multiplexText";
import { Multiplex } from "./Multiplex";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let box: HTMLDivElement;
let root: Root;

const render = () => {
  box = document.createElement("div");
  document.body.append(box);
  root = createRoot(box);
  act(() => root.render(<Multiplex language="en" />));
};
const unmount = () => {
  act(() => root.unmount());
  box.remove();
};

beforeEach(() => {
  localStorage.clear();
  render();
});
afterEach(unmount);

const one = <T extends Element>(selector: string, at = 0) => box.querySelectorAll<T>(selector)[at]!;
const click = (selector: string) => act(() => one<HTMLButtonElement>(selector).click());
const type = (selector: string, value: string, at = 0) => act(() => {
  const input = one<HTMLInputElement>(selector, at);
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, value);
  input.dispatchEvent(new Event("input", { bubbles: true }));
});

describe("the multiplex editor", () => {
  it("builds a multiplex, follows its capacity and keeps the draft", () => {
    expect(one<HTMLButtonElement>('[data-action="save-conf"]').disabled).toBe(true);
    type('input[name="ensemble-label"]', "SYNWAVE Lab");
    type('input[name="ensemble-short"]', "SYNWAVE");
    click('[data-action="add-sub"]');
    click('[data-action="add-service"]');
    type('input[name="service-label"]', "Radio One");
    type('input[name="service-short"]', "One");
    expect(one('[data-testid="capacity"]').textContent).toContain("72 of 864");
    expect(one('[data-testid="multiplex-ok"]').textContent).toBe(MULTIPLEX_TEXT.en.ok);
    expect(one<HTMLButtonElement>('[data-action="save-conf"]').disabled).toBe(false);
    type('input[name="bitrate"]', "1728");
    expect(one('[data-testid="multiplex-problems"] [data-code="capacity"]').textContent).toContain("864");
    unmount();
    render();
    expect(one<HTMLInputElement>('input[name="service-label"]').value).toBe("Radio One");
    expect(one<HTMLInputElement>('input[name="bitrate"]').value).toBe("1728");
  });

  it("asks before discarding the draft", () => {
    type('input[name="ensemble-label"]', "Kept");
    click('[data-action="new"]');
    expect(one<HTMLInputElement>('input[name="ensemble-label"]').value).toBe("Kept");
    click('[data-action="new-confirm"]');
    expect(one<HTMLInputElement>('input[name="ensemble-label"]').value).toBe("");
  });
});
