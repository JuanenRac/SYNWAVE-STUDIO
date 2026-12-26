// =============================================================================
// SYNWAVE - src/views/AnalyzerCharts.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The signals found as bars that can be chosen, and the channel power and SNR of
// the readings received while the page is open. Levels are relative and
// uncalibrated; a figure that was not read is left out, never drawn as zero.
import { useEffect, useRef, useState } from "react";
import type { Language } from "../i18n";
import { SCREENS_TEXT } from "../screensText";

export const TREND_KEPT = 120;

export interface SignalBar {
  label: string;
  power: number | null;
  detail: string;
}

export function SignalBars({ language, signals }: { language: Language; signals: SignalBar[] }) {
  const own = SCREENS_TEXT[language];
  const [chosen, setChosen] = useState<number | null>(null);
  const known = signals.flatMap((signal) => (signal.power === null ? [] : [signal.power]));
  if (known.length === 0) return null;
  const low = Math.min(...known) - 6;
  const span = Math.max(1, Math.max(...known) - low);
  const picked = chosen === null ? undefined : signals[chosen];
  return (
    <figure className="signal-bars">
      <figcaption>{own.signalsChart}</figcaption>
      <ol>
        {signals.map((signal, index) => (
          <li key={index}>
            <button type="button" data-bar={index} aria-pressed={chosen === index} aria-label={`${signal.label}: ${signal.detail}`} onClick={() => setChosen(chosen === index ? null : index)}>
              <svg viewBox="0 0 10 40" preserveAspectRatio="none" aria-hidden="true" focusable="false">
                {signal.power !== null && <rect x="1" width="8" y={40 - ((signal.power - low) / span) * 38} height={((signal.power - low) / span) * 38} />}
              </svg>
              <span>{signal.label}</span>
            </button>
          </li>
        ))}
      </ol>
      <p className="hint" data-testid="signal-detail">{picked === undefined ? own.pickSignal : `${picked.label}: ${picked.detail}`}</p>
    </figure>
  );
}

function Trend({ values, name, unit }: { values: (number | null)[]; name: string; unit: string }) {
  const known = values.flatMap((value) => (value === null ? [] : [value]));
  if (known.length < 2) return null;
  const low = Math.min(...known);
  const span = Math.max(...known) - low || 1;
  const points = values.flatMap((value, index) => (value === null ? [] : [`${((index / (values.length - 1)) * 100).toFixed(2)},${(28 - ((value - low) / span) * 26).toFixed(2)}`]));
  const title = `${name}: ${low.toFixed(1)}…${(low + span).toFixed(1)} ${unit}`;
  return (
    <figure className="trend">
      <svg viewBox="0 0 100 30" preserveAspectRatio="none" role="img" aria-label={title}>
        <title>{title}</title>
        <polyline points={points.join(" ")} />
      </svg>
      <figcaption>{title}</figcaption>
    </figure>
  );
}

/** Keeps the figures of each new reading seen while the page is open, and draws them. */
export function SessionTrend({ language, sequence, power, snr }: { language: Language; sequence: unknown; power: number | null; snr: number | null }) {
  const own = SCREENS_TEXT[language];
  const last = useRef<unknown>(undefined);
  const [seen, setSeen] = useState<{ power: number | null; snr: number | null }[]>([]);
  useEffect(() => {
    if (sequence === undefined || sequence === null || last.current === sequence) return;
    last.current = sequence;
    setSeen((old) => [...old.slice(1 - TREND_KEPT), { power, snr }]);
  }, [sequence, power, snr]);
  if (seen.length < 2) return null;
  return (
    <div className="trends" data-testid="session-trend">
      <p className="hint">{own.sessionTrend}</p>
      <Trend values={seen.map((item) => item.power)} name={own.powerWord} unit="dBFS" />
      <Trend values={seen.map((item) => item.snr)} name={own.snrWord} unit="dB" />
    </div>
  );
}
