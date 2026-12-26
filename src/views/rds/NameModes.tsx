// =============================================================================
// SYNWAVE - src/views/rds/NameModes.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The ways of showing the station name, and what the placeholders stand for.
import { fill, PLACEHOLDERS, PS_ALIGNS, PS_MODES, STATION_LANGUAGE_NAMES, STATION_LANGUAGES, type When } from "../../rds/model";
import { changed, Check, Field, moved, Panel, Select } from "./Fields";
import type { EditorProps } from "./form";

export const EXAMPLE_FRAMES = [
  { enabled: true, text: "{station}", seconds: 5, repeats: 1 },
  { enabled: true, text: "{time}", seconds: 2, repeats: 1 },
  { enabled: true, text: "{wd}", seconds: 2, repeats: 1 },
];

export function NameModes({ form, edit, t, when }: EditorProps & { when: When }) {
  const mode = form.ps_mode ?? "static";
  const frames = form.ps_frames ?? [];
  const tooLong = (text: string) => ((fill(text, when) ?? "").trimEnd().length > 8 ? t.cut : undefined);
  return (
    <Panel title={t.name} name="ps-modes">
      <Select name="ps_mode" label={t.mode} value={mode} options={PS_MODES.map((key) => [key, t[`mode_${key}`]])}
        onChange={(value) => edit({ ps_mode: value as typeof mode })} />
      {mode !== "static" && <p className="hint rds-warning">{t.modeWarning}</p>}
      {mode !== "static" && <p className="rds-unsent">{t.notSent}</p>}
      <Select name="ps_align" label={t.align} value={form.ps_align ?? "left"} options={PS_ALIGNS.map((key) => [key, t[`align_${key}`]])}
        onChange={(value) => edit({ ps_align: value as "left" })} />
      {(mode === "scroll" || mode === "words" || mode === "blocks") && (
        <>
          <Field name="ps_text" label={t.longName} value={form.ps_text ?? ""} max={128} onChange={(ps_text) => edit({ ps_text })} />
          <Field name="ps_seconds" label={t.seconds} type="number" min={0.5} max={30} step={0.1} value={form.ps_seconds ?? 2} onChange={(value) => edit({ ps_seconds: Number(value) })} />
          {mode === "scroll" && <Field name="ps_step" label={t.step} type="number" min={1} max={8} value={form.ps_step ?? 1} onChange={(value) => edit({ ps_step: Number(value) })} />}
        </>
      )}
      {mode === "frames" && (
        <>
          <h4>{t.frames}</h4>
          {frames.map((frame, index) => (
            <div className="rds-row" key={index} data-frame={index}>
              <Check name={`frame-${index}-on`} text={t.on} checked={frame.enabled !== false} onChange={(enabled) => edit({ ps_frames: changed(frames, index, { enabled }) })} />
              <Field name={`frame-${index}-text`} label={t.text} value={frame.text} max={64} warning={tooLong(frame.text)} onChange={(text) => edit({ ps_frames: changed(frames, index, { text }) })} />
              <Field name={`frame-${index}-seconds`} label={t.seconds} type="number" min={0.5} max={60} step={0.1} value={frame.seconds} onChange={(value) => edit({ ps_frames: changed(frames, index, { seconds: Number(value) }) })} />
              <Field name={`frame-${index}-repeats`} label={t.repeats} type="number" min={1} max={16} value={frame.repeats} onChange={(value) => edit({ ps_frames: changed(frames, index, { repeats: Number(value) }) })} />
              <button type="button" title={t.up} disabled={index === 0} onClick={() => edit({ ps_frames: moved(frames, index, -1) })}>↑</button>
              <button type="button" title={t.down} disabled={index === frames.length - 1} onClick={() => edit({ ps_frames: moved(frames, index, 1) })}>↓</button>
              <button data-icon="trash" type="button" onClick={() => edit({ ps_frames: changed(frames, index, null) })}>{t.delete}</button>
            </div>
          ))}
          <p>
            <button type="button" data-action="add-frame" disabled={frames.length >= 32} onClick={() => edit({ ps_frames: [...frames, { enabled: true, text: "", seconds: 3, repeats: 1 }] })}>{t.addFrame}</button>
            <button type="button" data-action="example" disabled={frames.length > 29} onClick={() => edit({ ps_frames: [...frames, ...EXAMPLE_FRAMES] })}>{t.example}</button>
          </p>
        </>
      )}
      <Field name="station_name" label={t.stationName} value={form.station_name ?? ""} max={32} onChange={(station_name) => edit({ station_name })} />
      <Select name="station_language" label={t.stationLanguage} value={form.station_language ?? "en"} options={STATION_LANGUAGES.map((key) => [key, STATION_LANGUAGE_NAMES[key]])}
        onChange={(station_language) => edit({ station_language })} />
      <Field name="unknown_text" label={t.unknownText} value={form.unknown_text ?? ""} max={8} onChange={(unknown_text) => edit({ unknown_text })} />
      <Field name="frequency_mhz" label={t.frequency} type="number" min={0} max={107.9} step={0.1} value={form.frequency_mhz ?? 0} onChange={(value) => edit({ frequency_mhz: Number(value) })} />
      <p className="hint">{t.placeholders} {PLACEHOLDERS.map((name) => <code key={name} title={fill(name, when) ?? "—"}>{name} </code>)}</p>
    </Panel>
  );
}
