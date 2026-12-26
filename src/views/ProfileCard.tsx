// =============================================================================
// SYNWAVE - src/views/ProfileCard.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// What the factory fixed the unit for, drawn: the two bands and the figures of
// the power model. It only reads; the profile is fixed at the factory.
import type { Language } from "../i18n";
import { useEquipmentView } from "../profile";
import "./grid/grid.css";
import { PROFILE_TEXT } from "../profileText";
import { Mark } from "./Marks";
import { Glyph } from "./visual/Glyph";

export function ProfileCard({ language }: { language: Language }) {
  const view = useEquipmentView();
  if (view === null) return null;
  const own = PROFILE_TEXT[language];
  const broken = view.source === "unreadable";
  const model = view.power_model;
  const facts: [string, string | number | null, string][] = [
    [own.dac, view.dac_module, ""], [own.power, model.id, ""], [own.modules, model.pa_modules, ""],
    [own.fmPower, model.max_fm_w, "W"], [own.dabPower, model.max_dab_w, "W"], [own.ceiling, model.max_level_dbm, "dBm"],
  ];
  return (
    <section className="profile-card" data-testid="profile-card" data-source={view.source}>
      <h2>{own.title}</h2>
      {broken ? <p role="alert" className="problem">{own.unreadable}</p> : (
        <p><Mark shape={view.source === "factory" ? "circle" : "dashed"} sign={view.source === "factory" ? "✓" : "–"} text={view.source === "factory" ? own.factory : own.default} /></p>
      )}
      <ul className="bands" aria-label={view.purpose ? own[view.purpose] : own.title}>
        {(["fm", "dab"] as const).map((band) => (
          <li key={band} data-band={band} data-on={view.features[band] === true}>
            <Glyph name={band === "fm" ? "modulator" : "multiplex"} size={34} />
            <strong>{band.toUpperCase()}</strong>
            <span aria-hidden="true">{view.features[band] === true ? "✓" : "–"}</span>
          </li>
        ))}
      </ul>
      {view.purpose && <p data-testid="purpose"><strong>{own[view.purpose]}</strong>{view.purpose !== "FM_DAB" && <> · {own.hidden}</>}</p>}
      {facts.some(([, value]) => value !== null) && (
        <dl className="facts">{facts.filter(([, value]) => value !== null).map(([name, value, unit]) => <div key={name}><dt>{name}</dt><dd>{value} {unit}</dd></div>)}</dl>
      )}
    </section>
  );
}
