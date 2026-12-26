// =============================================================================
// SYNWAVE - src/views/Simulated.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The one notice that something on the page does not come from hardware. Whatever
// shows such a thing says so with <Simulated />, which writes nothing where it is;
// the notice stands in a corner as long as anything says it.
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { TEXT, type Language } from "../i18n";
import { SHELL_TEXT } from "../shellText";
import { Mark } from "./Marks";

const Report = createContext<(() => () => void) | null>(null);

export function Simulated({ when = true }: { when?: boolean }) {
  const report = useContext(Report);
  useEffect(() => (when && report !== null ? report() : undefined), [when, report]);
  return null;
}

/** `always`: the server says its whole subsystem is simulated. */
export function SimulationScope({ language, always = false, children }: { language: Language; always?: boolean; children: ReactNode }) {
  const [saying, setSaying] = useState(0);
  const report = useCallback(() => {
    setSaying((count) => count + 1);
    return () => setSaying((count) => count - 1);
  }, []);
  return (
    <Report.Provider value={report}>
      {children}
      {(always || saying > 0) && (
        <p className="simulation-notice" role="note" data-testid="simulation-notice" title={TEXT[language].simulated}>
          <Mark shape="triangle" sign="!" tone="attention" text={SHELL_TEXT[language].simulation} />
        </p>
      )}
    </Report.Provider>
  );
}
