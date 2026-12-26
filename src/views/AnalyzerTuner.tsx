// =============================================================================
// SYNWAVE - src/views/AnalyzerTuner.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// Where the receiver of the RF analyzer listens: frequency, width and gain.
// Reception only; nothing here reaches the transmitter. What is shown is what
// the analyzer says it has, never what was typed.
import { useState, type FormEvent } from "react";
import { ApiFailure, type Client } from "../api/client";
import type { AnalyzerDocument } from "../api/types";
import type { Language } from "../i18n";
import { useProfile } from "../profile";
import { DAB_BLOCKS } from "../spectrumMath";
import { TUNING_TEXT } from "../tuningText";

const STEPS_MHZ = [-1, -0.1, 0.1, 1];
const LOWEST_MHZ = 24;
const HIGHEST_MHZ = 1766;
const GAIN_MAX = 50;

interface Draft {
  frequency?: string;
  width?: string;
  gain?: string;
}

const number = (value: unknown): number | null => (typeof value === "number" && Number.isFinite(value) ? value : null);

export function AnalyzerTuner({ language, client, tuning, allowed }: { language: Language; client: Client; tuning: AnalyzerDocument; allowed: boolean }) {
  const own = TUNING_TEXT[language];
  const has = useProfile();
  const [draft, setDraft] = useState<Draft>({});
  const [said, setSaid] = useState<"sent" | "invalid" | "refused" | null>(null);
  const [busy, setBusy] = useState(false);
  const hz = number(tuning.frequency_hz);
  const span = number(tuning.sample_rate_hz);
  const gain = number(tuning.gain_db);
  if (hz === null || span === null || gain === null) return null;
  const spans = Array.isArray(tuning.spans_hz) ? tuning.spans_hz.filter((value): value is number => number(value) !== null) : [];
  const offered = spans.includes(span) ? spans : [span, ...spans];
  const locked = !allowed || tuning.tunable !== true || busy;
  const shown = { frequency: draft.frequency ?? String(hz / 1e6), width: draft.width ?? String(span), gain: draft.gain ?? String(gain) };
  const edit = (change: Draft) => {
    setSaid(null);
    setDraft((old) => ({ ...old, ...change }));
  };

  const send = async (event: FormEvent) => {
    event.preventDefault();
    const changes: Record<string, number> = {};
    if (draft.frequency !== undefined) {
      const mhz = Number(draft.frequency);
      if (draft.frequency.trim() === "" || !(mhz >= LOWEST_MHZ && mhz <= HIGHEST_MHZ)) return setSaid("invalid");
      changes.frequency_hz = Math.round(mhz * 1e6);
    }
    if (draft.width !== undefined) changes.sample_rate_hz = Number(draft.width);
    if (draft.gain !== undefined) {
      const value = Number(draft.gain);
      if (!(value > 0 && value <= GAIN_MAX)) return setSaid("invalid");
      changes.gain_db = value;
    }
    setBusy(true);
    try {
      await client.tuneAnalyzer(changes);
      setDraft({});
      setSaid("sent");
    } catch (failure) {
      setSaid(failure instanceof ApiFailure && failure.code === "INVALID_SCHEMA" ? "invalid" : "refused");
    }
    setBusy(false);
  };

  return (
    <section className="tuner" data-testid="tuner">
      <header>
        <h2>{own.title}</h2>
        <span className="tuner-tag">{own.receiveOnly}</span>
      </header>
      <p className="tuner-readout" data-testid="tuner-readout">
        <strong>{(hz / 1e6).toFixed(3)}</strong> <span>MHz</span>
        <small>{(span / 1e6).toFixed(3)} MHz · {gain} dB</small>
      </p>
      {tuning.tunable !== true && <p className="hint">{own.notTunable}</p>}
      {tuning.tunable === true && !allowed && <p className="hint">{own.notAllowed}</p>}
      <form onSubmit={(event) => void send(event)} noValidate>
        <div className="tuner-frequency">
          {STEPS_MHZ.slice(0, 2).map(stepButton)}
          <label>
            {own.frequency}
            <input name="tuner-frequency" type="number" step="0.001" min={LOWEST_MHZ} max={HIGHEST_MHZ} disabled={locked} value={shown.frequency}
              onChange={(event) => edit({ frequency: event.target.value })} />
          </label>
          {STEPS_MHZ.slice(2).map(stepButton)}
        </div>
        <div className="tuner-fields">
          {has("dab") && <label>
            {own.preset}
            <select name="tuner-block" disabled={locked} value="" onChange={(event) => edit({ frequency: event.target.value })}>
              <option value="">{own.choose}</option>
              {DAB_BLOCKS.map(([name, khz]) => <option key={name} value={String(khz / 1000)}>{name} · {(khz / 1000).toFixed(3)}</option>)}
            </select>
          </label>}
          <label>
            {own.width}
            <select name="tuner-width" disabled={locked} value={shown.width} onChange={(event) => edit({ width: event.target.value })}>
              {offered.map((value) => <option key={value} value={String(value)}>{(value / 1e6).toFixed(3)}</option>)}
            </select>
          </label>
          <label className="tuner-gain">
            {own.gain}: {shown.gain}
            <input name="tuner-gain" type="range" min="0.5" max={GAIN_MAX} step="0.5" disabled={locked} value={shown.gain}
              onChange={(event) => edit({ gain: event.target.value })} />
          </label>
        </div>
        <div className="tuner-actions">
          <button data-icon="check+" type="submit" disabled={locked || Object.keys(draft).length === 0}>{own.apply}</button>
          <button data-icon="undo" type="button" disabled={locked || Object.keys(draft).length === 0} onClick={() => { setDraft({}); setSaid(null); }}>{own.undo}</button>
          {said !== null && <p role={said === "sent" ? "status" : "alert"} className={said === "sent" ? "hint" : "problem"}>{own[said]}</p>}
        </div>
      </form>
    </section>
  );

  function stepButton(step: number) {
    const mhz = Number(shown.frequency);
    return (
      <button key={step} type="button" disabled={locked} aria-label={`${step < 0 ? own.down : own.up} ${Math.abs(step)} MHz`}
        onClick={() => edit({ frequency: String(Math.round(Math.min(HIGHEST_MHZ, Math.max(LOWEST_MHZ, mhz + step)) * 1000) / 1000) })}>
        {step > 0 ? `+${step}` : `−${-step}`}
      </button>
    );
  }
}
