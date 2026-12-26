// @vitest-environment jsdom
// =============================================================================
// SYNWAVE - src/icons/buttonIcons.test.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// A button with a sign keeps its words as name and tooltip, an order that
// matters keeps them in sight, and every sign used has a drawing.
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { decorate, ICON_BY_ACTION, installButtonIcons } from "./buttonIcons";

const make = (html: string): HTMLElement => {
  document.body.innerHTML = html;
  return document.body.firstElementChild as HTMLElement;
};

afterEach(() => {
  document.body.innerHTML = "";
  vi.useRealTimers();
});

describe("button signs", () => {
  it("keeps the words as name and tooltip", () => {
    const button = make('<button data-action="save">Save</button>');
    decorate(button);
    expect(button.getAttribute("data-ico")).toBe("save");
    expect(button.getAttribute("title")).toBe("Save");
    expect(button.textContent).toBe("Save");
    expect(button.hasAttribute("data-ico-text")).toBe(false);
  });

  it("keeps the words in sight on an order that matters", () => {
    for (const action of ["mute", "mute-confirm", "restart", "server-restart-confirm", "update-install", "arm-confirm", "user-delete"]) {
      const button = make(`<button data-action="${action}">words</button>`);
      decorate(button);
      expect(button.hasAttribute("data-ico-text"), action).toBe(true);
    }
  });

  it("leaves a button it does not know with its words only", () => {
    const button = make('<button data-action="take">Take</button>');
    decorate(button);
    expect(button.hasAttribute("data-ico")).toBe(false);
  });

  it("follows the words when they change and keeps a title of the view", async () => {
    make('<div><button data-action="save">Save</button><button data-action="cancel" title="own">Cancel</button></div>');
    const [save, cancel] = document.querySelectorAll("button");
    const stop = installButtonIcons(document.body);
    save.firstChild!.textContent = "Guardar";
    await Promise.resolve();
    expect(save.getAttribute("title")).toBe("Guardar");
    expect(cancel.getAttribute("title")).toBe("own");
    stop();
  });

  it("a long press shows the words and gives no order", () => {
    vi.useFakeTimers();
    const button = make('<button data-action="save">Save</button>');
    const order = vi.fn();
    button.addEventListener("click", order);
    const stop = installButtonIcons(document.body);
    button.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true }));
    vi.advanceTimersByTime(600);
    expect(document.querySelector(".icon-tip")?.textContent).toBe("Save");
    button.click();
    expect(order).not.toHaveBeenCalled();
    button.click();
    expect(order).toHaveBeenCalledTimes(1);
    stop();
  });

  it("has a drawing for every sign", () => {
    const css = readFileSync("src/icons/buttonIcons.css", "utf-8");
    for (const spec of new Set(Object.values(ICON_BY_ACTION))) {
      expect(css, spec).toContain(`[data-ico="${spec.replace("+", "")}"] {`);
    }
  });
});
