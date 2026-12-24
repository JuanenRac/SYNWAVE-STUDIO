// =============================================================================
// SYNWAVE - src/views/stations/SwitchesPanel.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The switches of the editor: each function on or off. They are kept by the
// server, which also refuses the orders of a function that is off.
import { STATION_SWITCHES, type StationSwitch, type StationSwitches } from "../../api/types";
import type { StationEditorTexts } from "../../stationEditorText";

export function SwitchesPanel({ parts, switches, allowed, busy, onChange }: {
  parts: StationEditorTexts; switches: StationSwitches; allowed: boolean; busy: boolean; onChange: (name: StationSwitch, on: boolean) => void;
}) {
  return (
    <div className="mux-panel" data-testid="switches">
      <p className="hint">{parts.switchesIntro}</p>
      <div className="switch-list">
        {STATION_SWITCHES.filter((name) => switches[name] !== undefined).map((name) => (
          <label className="check" key={name}>
            <input type="checkbox" name={`switch-${name}`} checked={switches[name]} disabled={!allowed || busy} onChange={(event) => onChange(name, event.target.checked)} />
            {parts[`sw_${name}`]}
          </label>
        ))}
      </div>
    </div>
  );
}
