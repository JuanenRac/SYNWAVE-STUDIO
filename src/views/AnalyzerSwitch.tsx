// =============================================================================
// SYNWAVE - src/views/AnalyzerSwitch.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The switch of the RF analyzer service of the computer of the server. It asks
// before it orders anything.
import { useState } from "react";
import type { AnalyzerService } from "../api/types";
import type { Texts } from "../i18n";
import type { SystemTexts } from "../systemText";
import { Intro } from "./visual/Intro";

export function AnalyzerSwitch({ own, text, service, busy, onSwitch }: { own: SystemTexts; text: Texts; service: AnalyzerService; busy: boolean; onSwitch: (on: boolean) => void }) {
  const [asked, setAsked] = useState(false);
  const next = !service.on;
  const state = !service.available ? own.anNoSwitch : !service.installed ? own.anNotInstalled : service.on ? own.anOn : own.anOff;
  return (
    <div data-testid="analyzer-service">
      <h3>{own.anTitle}</h3>
      <Intro>{own.anIntro}</Intro>
      <p data-testid="analyzer-state">{state}</p>
      {service.pending && <p role="status">{own.anPending}</p>}
      {service.last && !service.last.ok && !service.pending && <p role="alert" className="problem">{own.anFailed}</p>}
      {service.available && service.installed && (asked ? (
        <span className="confirm" role="alertdialog" aria-label={next ? own.anAskOn : own.anAskOff}>
          <span>{next ? own.anAskOn : own.anAskOff}</span>
          <button type="button" data-action="analyzer-confirm" disabled={busy} onClick={() => { setAsked(false); onSwitch(next); }}>{text.confirm}</button>
          <button data-icon="x" type="button" onClick={() => setAsked(false)}>{text.cancel}</button>
        </span>
      ) : (
        <button type="button" data-action="analyzer-switch" disabled={busy || service.pending === true} onClick={() => setAsked(true)}>{next ? own.anSwitchOn : own.anSwitchOff}</button>
      ))}
    </div>
  );
}
