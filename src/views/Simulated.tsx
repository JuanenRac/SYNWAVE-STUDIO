// =============================================================================
// SYNWAVE - src/views/Simulated.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The one notice that something on the page does not come from hardware. Whatever
// shows such a thing says so with <Simulated />, which writes nothing where it is;
// a yellow S stands in the top bar as long as anything says it (in a corner
// where there is no bar); its words show on hover, a long press or keyboard focus.
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { TEXT, type Language } from "../i18n";

const Report = createContext<(() => () => void) | null>(null);
const Place = createContext<((bar: HTMLElement | null) => void) | null>(null);

/** Where the notice stands: in the top bar of the console. */
export function SimulationSlot() {
  const place = useContext(Place);
  return <span className="simulation-slot" ref={place ?? undefined} />;
}

export function Simulated({ when = true }: { when?: boolean }) {
  const report = useContext(Report);
  useEffect(() => (when && report !== null ? report() : undefined), [when, report]);
  return null;
}

/** `always`: the server says its whole subsystem is simulated. */
export function SimulationScope({ language, always = false, children }: { language: Language; always?: boolean; children: ReactNode }) {
  const [saying, setSaying] = useState(0);
  const [bar, setBar] = useState<HTMLElement | null>(null);
  const report = useCallback(() => {
    setSaying((count) => count + 1);
    return () => setSaying((count) => count - 1);
  }, []);
  const words = TEXT[language].simulated;
  const notice = (always || saying > 0) && (
    <button type="button" className={bar === null ? "simulation-notice simulation-corner" : "simulation-notice"} data-testid="simulation-notice"
      data-icon="own" title={words} aria-label={words}>S</button>
  );
  return (
    <Report.Provider value={report}>
      <Place.Provider value={setBar}>
        {children}
        {bar === null ? notice : createPortal(notice, bar)}
      </Place.Provider>
    </Report.Provider>
  );
}
