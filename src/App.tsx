// =============================================================================
// SYNWAVE - src/App.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D)
// GPL-3.0-or-later - see LICENSE
// =============================================================================
import { useState } from "react";
import { AREAS, LANGUAGE_NAMES, TEXT, type Language } from "./i18n";

/** The shell of Studio: the menu of the areas. No area does anything yet and no server is contacted. */
export function App({ initial = "en" }: { initial?: Language }) {
  const [language, setLanguage] = useState<Language>(initial);
  const [area, setArea] = useState<(typeof AREAS)[number]>("dashboard");
  const text = TEXT[language];
  return (
    <div className="shell">
      <header>
        <strong>SYN<span>WAVE</span> Studio</strong>
        <p role="status">{text.offline}</p>
        <label>
          {text.language}
          <select value={language} onChange={(event) => setLanguage(event.target.value as Language)}>
            {Object.entries(LANGUAGE_NAMES).map(([code, name]) => (
              <option key={code} value={code}>
                {name}
              </option>
            ))}
          </select>
        </label>
      </header>
      <nav>
        {AREAS.map((id) => (
          <button key={id} type="button" aria-current={id === area ? "page" : undefined} onClick={() => setArea(id)}>
            {text[id]}
          </button>
        ))}
      </nav>
      <main>
        <h1>{text[area]}</h1>
        <p>{text.pending}</p>
      </main>
    </div>
  );
}
