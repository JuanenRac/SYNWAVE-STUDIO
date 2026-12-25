// @vitest-environment jsdom
// =============================================================================
// SYNWAVE - src/views/SecretInput.test.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The eye shows what is typed and hides it again.
import { act } from "react";
import { createRoot } from "react-dom/client";
import { describe, expect, it } from "vitest";
import { LANGUAGE_NAMES, type Language } from "../i18n";
import { SECRET_WORDS, SecretInput } from "./SecretInput";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe("a secret field", () => {
  it("is shown and hidden by its eye", () => {
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    act(() => root.render(<SecretInput name="token" />));
    const input = host.querySelector("input")!;
    const eye = host.querySelector("button")!;
    expect(input.type).toBe("password");
    expect(eye.getAttribute("type")).toBe("button");
    act(() => eye.click());
    expect(input.type).toBe("text");
    expect(eye.getAttribute("aria-pressed")).toBe("true");
    act(() => eye.click());
    expect(input.type).toBe("password");
    act(() => root.unmount());
    host.remove();
  });

  it("has its words in the eight languages", () => {
    expect(Object.keys(SECRET_WORDS).sort()).toEqual((Object.keys(LANGUAGE_NAMES) as Language[]).sort());
  });
});
