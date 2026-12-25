// @vitest-environment jsdom
// =============================================================================
// SYNWAVE - src/help.test.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// Every screen of Studio has its help, in the eight languages, and can reach it.
import "fake-indexeddb/auto";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";
import { HELP_TEXT, HELP_TOPICS, helpTitle, searchHelp } from "./helpText";
import { AREAS, LANGUAGE_NAMES, TEXT, type Language } from "./i18n";
import { FakeServer, FakeSocket } from "./testServer";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const LANGUAGES = Object.keys(LANGUAGE_NAMES) as Language[];

describe("the help of every screen", () => {
  it("covers the sign-in page, the header and every area of the menu", () => {
    expect([...HELP_TOPICS]).toEqual(["signin", "header", ...AREAS]);
  });

  it("is written and translated in the eight languages", () => {
    for (const language of LANGUAGES) {
      const texts = HELP_TEXT[language];
      expect(Object.keys(texts.topics).sort(), language).toEqual([...HELP_TOPICS].sort());
      for (const topic of HELP_TOPICS) {
        const paragraphs = texts.topics[topic];
        expect(helpTitle(language, topic), `${language} ${topic}`).toBeTruthy();
        expect(paragraphs.length, `${language} ${topic}`).toBe(HELP_TEXT.en.topics[topic].length);
        for (const [index, paragraph] of paragraphs.entries()) {
          expect(paragraph.trim(), `${language} ${topic}`).toBe(paragraph);
          expect(paragraph.length, `${language} ${topic}`).toBeGreaterThan(10);
          if (language !== "en") expect(paragraph, `${language} ${topic}`).not.toBe(HELP_TEXT.en.topics[topic][index]);
        }
      }
    }
    expect(JSON.stringify(HELP_TEXT.pt)).not.toMatch(/\b(arquivo|usu[aá]rio|tela|salvar|baixar|voc[eê])\b/i);
  });

  it("is found by words of its title or text, without minding accents or case", () => {
    expect(searchHelp("en", "")).toHaveLength(HELP_TOPICS.length);
    expect(searchHelp("en", "waterfall")).toEqual(["analyzer"]);
    expect(searchHelp("es", "PROGRAMACION parrilla")).toContain("programme");
    expect(searchHelp("de", "nichts-davon-gibt-es")).toEqual([]);
  });
});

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

beforeEach(() => {
  vi.useFakeTimers({ toNotFake: ["setImmediate"] });
  localStorage.clear();
  FakeSocket.last = null;
  server = new FakeServer();
  // The scripted server has no audit entries to give.
  server.permissions = server.permissions.filter((action) => action !== "audit");
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.useRealTimers();
});

describe("the help in Studio", () => {
  it("is offered on the sign-in page and on every screen, and searched in the Help area", async () => {
    act(() => root.render(<App initial="en" connections={{ transport: server.fetch, socket: (url) => new FakeSocket(url) }} />));
    await flush();
    await click('[data-action="screen-help"]');
    expect(find("article[data-topic]").dataset.topic).toBe("signin");
    await click('input[name="by-token"]');
    type('input[name="token"]', "good-token");
    await click('button[type="submit"]');
    for (const area of AREAS) {
      if (area === "help") continue;
      await click(`[data-area="${area}"]`);
      expect(host.querySelector("article[data-topic]"), area).toBeNull();
      await click('[data-action="screen-help"]');
      expect(find("article[data-topic]").dataset.topic, area).toBe(area);
      // A screen that is empty says so in its help.
      expect(host.textContent!.includes(TEXT.en.pending), area).toBe(HELP_TEXT.en.topics[area][0]!.includes("not implemented yet"));
    }
    await click('[data-area="help"]');
    expect(host.querySelectorAll<HTMLElement>("article[data-topic]")).toHaveLength(HELP_TOPICS.length);
    type('input[name="help-search"]', "waterfall");
    expect([...host.querySelectorAll<HTMLElement>("article[data-topic]")].map((item) => item.dataset.topic)).toEqual(["analyzer"]);
    type('input[name="help-search"]', "zzzz");
    expect(host.textContent).toContain(HELP_TEXT.en.noMatch);
  }, 20_000);
});
