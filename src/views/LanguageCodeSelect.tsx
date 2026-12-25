// =============================================================================
// SYNWAVE - src/views/LanguageCodeSelect.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The language of a service: every code of ETSI TS 101 756, with a search box.
import { useState } from "react";
import { hexCode, LANGUAGE_WORDS, languageChoices, languageCodeName, type OfferedLanguages } from "../dabLanguages";
import type { Language } from "../i18n";

export function LanguageCodeSelect({ label, name, value, screen, optional, offered, onChange }: {
  label: string;
  name: string;
  value: number | undefined;
  screen: Language;
  /** The service may be left without a language. */
  optional?: boolean;
  offered?: OfferedLanguages | undefined;
  onChange: (value: number | undefined) => void;
}) {
  const [search, setSearch] = useState("");
  const all = languageChoices(screen, "", offered);
  const found = search.trim() === "" ? all : languageChoices(screen, search, offered);
  // The chosen language stays in the list, whatever is searched.
  const chosen = value === undefined || found.some((item) => item.code === value) ? [] : [{ code: value, name: languageCodeName(value, screen, offered) }];
  return (
    <div className="language-code">
      <label>{label}
        <select name={name} value={value === undefined ? "" : String(value)}
          onChange={(event) => { setSearch(""); onChange(event.target.value === "" ? undefined : Number(event.target.value)); }}>
          {optional && <option value="">-</option>}
          {[...chosen, ...found].map((item) => <option key={item.code} value={item.code}>{item.name} ({hexCode(item.code)})</option>)}
        </select>
      </label>
      <input type="search" name={`${name}-search`} value={search} aria-label={`${label}: ${LANGUAGE_WORDS[screen].search}`} placeholder={LANGUAGE_WORDS[screen].search}
        onChange={(event) => setSearch(event.target.value)}
        // Enter in the search box must not send the form around it.
        onKeyDown={(event) => { if (event.key === "Enter") event.preventDefault(); }} />
    </div>
  );
}
