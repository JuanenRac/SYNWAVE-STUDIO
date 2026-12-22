// =============================================================================
// SYNWAVE - src/locales.test.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The eight languages say the same things: every code the server can send has a text in each of them,
// no text is empty or left in English, and the Portuguese is the one of Portugal.
import { describe, expect, it } from "vitest";
import { ACCOUNT_REASONS, API_CODES, CONFIG_STATES, COMMIT_GUARDS, HEALTHS, MUTE_STATUSES, QUALITIES, RF_CONDITIONS, RULE_RESULTS, SEVERITIES, TRANSMITTER_STATES } from "./api/types";
import { TRANSACTION_STEPS } from "./api/client";
import { AREAS, LANGUAGE_NAMES, TEXT, label, type Language } from "./i18n";
import { THEMES } from "./theme";

const LANGUAGES = Object.keys(LANGUAGE_NAMES) as Language[];
const FOREIGN = LANGUAGES.filter((language) => language !== "en");
const CJK = /[\u3040-\u30ff\u3400-\u9fff]/;

describe("the eight languages", () => {
  it("are exactly en, es, de, fr, it, ja, zh and pt", () => {
    expect([...LANGUAGES].sort()).toEqual(["de", "en", "es", "fr", "it", "ja", "pt", "zh"]);
    expect(Object.keys(TEXT).sort()).toEqual([...LANGUAGES].sort());
  });

  it("name every language in its own language and without repeats", () => {
    const names = Object.values(LANGUAGE_NAMES);
    expect(new Set(names).size).toBe(names.length);
    expect(names.every((name) => name.trim() === name && name.length > 1)).toBe(true);
  });

  it("have a text for every area of the menu", () => {
    for (const language of LANGUAGES) {
      for (const area of AREAS) expect(TEXT[language][area], `${language} ${area}`).toBeTruthy();
    }
  });

  it("have a text for every code of the server in each family", () => {
    const families: [string, readonly string[]][] = [
      ["q", QUALITIES], ["health", HEALTHS], ["sev", SEVERITIES], ["tx", TRANSMITTER_STATES], ["cfg", CONFIG_STATES],
      ["result", RULE_RESULTS], ["guard", COMMIT_GUARDS], ["err", [...API_CODES, "NETWORK"]], ["step", TRANSACTION_STEPS],
      ["rf", RF_CONDITIONS],
      ["mute", [...MUTE_STATUSES, "NO_REPORT", "UNKNOWN"]],
      ["theme", THEMES.map((theme) => theme.id)],
      ["acc", ACCOUNT_REASONS],
    ];
    for (const language of LANGUAGES) {
      for (const [prefix, codes] of families) {
        for (const code of codes) {
          const text = (TEXT[language] as Record<string, string>)[`${prefix}_${code}`];
          expect(text, `${language} ${prefix}_${code}`).toBeTruthy();
          expect(label(TEXT[language], prefix, code), `${language} ${prefix}_${code}`).toBe(text);
        }
      }
    }
  });

  it("have no text for a code that does not exist (no key left over after a rename)", () => {
    const known = new Set<string>([
      ...QUALITIES.map((c) => `q_${c}`), ...HEALTHS.map((c) => `health_${c}`), ...SEVERITIES.map((c) => `sev_${c}`),
      ...TRANSMITTER_STATES.map((c) => `tx_${c}`), ...CONFIG_STATES.map((c) => `cfg_${c}`), ...RULE_RESULTS.map((c) => `result_${c}`),
      ...COMMIT_GUARDS.map((c) => `guard_${c}`), ...[...API_CODES, "NETWORK"].map((c) => `err_${c}`),
      ...TRANSACTION_STEPS.map((c) => `step_${c}`), ...RF_CONDITIONS.map((c) => `rf_${c}`),
      ...[...MUTE_STATUSES, "NO_REPORT", "UNKNOWN"].map((c) => `mute_${c}`),
      ...THEMES.map((theme) => `theme_${theme.id}`), ...ACCOUNT_REASONS.map((c) => `acc_${c}`),
    ]);
    const prefixed = /^(q|health|sev|tx|cfg|result|guard|err|step|rf|mute|theme|acc)_/;
    for (const key of Object.keys(TEXT.en).filter((name) => prefixed.test(name))) expect(known.has(key), key).toBe(true);
  });

  it("falls back to the code itself when the server sends one nobody knows", () => {
    for (const language of LANGUAGES) expect(label(TEXT[language], "err", "FROM_THE_FUTURE")).toBe("FROM_THE_FUTURE");
  });

  it("have no empty, padded, unfinished or multi-line text", () => {
    for (const language of LANGUAGES) {
      for (const [key, value] of Object.entries(TEXT[language])) {
        expect(value.trim(), `${language} ${key}`).toBe(value);
        expect(value.length, `${language} ${key}`).toBeGreaterThan(0);
        expect(/\b(TODO|FIXME|XXX|lorem)\b/i.test(value), `${language} ${key}`).toBe(false);
        expect(value.includes("\n"), `${language} ${key}`).toBe(false);
      }
    }
  });

  it("end a sentence the same way in every language (a question stays a question)", () => {
    for (const language of FOREIGN) {
      for (const key of ["muteConfirm", "clearConfirm", "commitConfirm"] as const) {
        const english = TEXT.en[key];
        expect(english.includes("?"), key).toBe(true);
        // Japanese asks with the particle か before the full stop.
        expect(/[?？]|か。/.test(TEXT[language][key]), `${language} ${key}`).toBe(true);
      }
    }
  });

  it("use the script of their language and only that one", () => {
    for (const key of Object.keys(TEXT.en) as (keyof typeof TEXT.en)[]) {
      expect(CJK.test(TEXT.en[key]), `en ${key}`).toBe(false);
      for (const language of ["es", "de", "fr", "it", "pt"] as const) expect(CJK.test(TEXT[language][key]), `${language} ${key}`).toBe(false);
    }
    for (const language of ["ja", "zh"] as const) {
      const share = Object.values(TEXT[language]).filter((text) => CJK.test(text)).length / Object.keys(TEXT.en).length;
      expect(share, language).toBeGreaterThan(0.9);
    }
  });

  it("are translated: most texts differ from the English one", () => {
    const total = Object.keys(TEXT.en).length;
    for (const language of FOREIGN) {
      const same = Object.entries(TEXT[language]).filter(([key, value]) => value === TEXT.en[key as keyof typeof TEXT.en]).length;
      expect(same / total, `${language} repeats ${same} of ${total} English texts`).toBeLessThan(0.25);
    }
  });

  it("write the Portuguese of Portugal, not the one of Brazil", () => {
    const brazilian = /\b(arquivo|arquivos|usu[aá]rio|usu[aá]rios|tela|telas|celular|salvar|baixar|rodar|voc[eê]|equipe|gerenciar|atualiza[cç][aã]o de tela)\b/i;
    for (const [key, value] of Object.entries(TEXT.pt)) expect(brazilian.test(value), `pt ${key}: ${value}`).toBe(false);
    // The words that tell the two apart: Portugal says "utilizador" and "ecrã", never "usuário" and "tela".
    const all = Object.values(TEXT.pt).join(" ");
    expect(all).toMatch(/utilizador/i);
    expect(all).not.toMatch(/usu[aá]rio/i);
  });
});
