// =============================================================================
// SYNWAVE - src/views/Outputs.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// Every FM and DAB output at once. Each one is switched with its own setting,
// after a confirmation; nothing here arms or transmits.
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { ApiFailure, type Client } from "../api/client";
import type { DabOutput, FmOutput, Identity, Outputs as OutputList } from "../api/types";
import { label, type Language, type Texts } from "../i18n";
import { may } from "../model";
import { useProfile } from "../profile";
import { OUTPUTS_TEXT, type OutputsTexts } from "../outputsText";
import { Intro } from "./visual/Intro";
import { Glyph } from "./visual/Glyph";
import { Ring } from "./visual/Ring";

export const OUTPUTS_POLL_MS = 2000;

const fill = (template: string, value: string | number) => template.replace("{0}", String(value));
const shown = (value: string | number | null, unit = "") => (value === null ? "—" : unit === "" ? String(value) : `${value} ${unit}`);
const mhz = (hz: number | null) => (hz === null ? "—" : `${(hz / 1e6).toFixed(hz > 1.5e8 ? 3 : 2)} MHz`);

type Band = "fm" | "dab";

function Card({ big, share, ringName, own, title, enabled, rows, allowed, busy, asked, confirmText, cancelText, onAsk, onSwitch, onCancel, id }: {
  big: string; share?: number; ringName: string; own: OutputsTexts; id: string; title: string; enabled: boolean; rows: [string, ReactNode][]; allowed: boolean; busy: boolean; asked: boolean;
  confirmText: string; cancelText: string; onAsk: () => void; onSwitch: () => void; onCancel: () => void;
}) {
  return (
    <article className="channel" data-output={id} data-enabled={enabled}>
      <div className="output-head">
        <Glyph name={id.startsWith("fm") ? "modulator" : "multiplex"} size={24} />
        <h3>{title}</h3>
        <p role="status" className="lamp">{enabled ? own.on : own.off}</p>
      </div>
      <p className="big">{big}</p>
      {share !== undefined && <div className="rings"><Ring label={ringName} share={share} figure={`${Math.round(share * 100)} %`} /></div>}
      <dl className="facts">{rows.map(([name, value]) => <div key={name} data-missing={value === "—" || undefined}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
      {allowed && !asked && <button type="button" data-action="switch" disabled={busy} onClick={onAsk}>{enabled ? own.switchOff : own.switchOn}</button>}
      {allowed && asked && (
        <span className="confirm" role="alertdialog" aria-label={title}>
          <span>{fill(own.confirm, title)}</span>
          <button type="button" data-action="switch-confirm" disabled={busy} onClick={onSwitch}>{confirmText}</button>
          <button type="button" data-action="switch-cancel" onClick={onCancel}>{cancelText}</button>
        </span>
      )}
    </article>
  );
}

export function Outputs({ language, text, client, me, onChanged }: { language: Language; text: Texts; client: Client; me: Identity | null; onChanged: () => void }) {
  const own = OUTPUTS_TEXT[language];
  const has = useProfile();
  const [list, setList] = useState<OutputList | null>(null);
  const [problem, setProblem] = useState<"tooOld" | "old" | null>(null);
  const [asked, setAsked] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [refused, setRefused] = useState<string | null>(null);

  const read = useCallback(async () => {
    try {
      const { data } = await client.outputs();
      if (!Array.isArray(data.fm) || !Array.isArray(data.dab)) throw new ApiFailure("INTERNAL_FAULT");
      setList(data);
      setProblem(null);
    } catch (failure) {
      setProblem(failure instanceof ApiFailure && failure.code === "NOT_FOUND" ? "tooOld" : "old");
    }
  }, [client]);
  useEffect(() => {
    void read();
    const timer = setInterval(() => void read(), OUTPUTS_POLL_MS);
    return () => clearInterval(timer);
  }, [read]);

  const toggle = async (band: Band, output: FmOutput | DabOutput) => {
    setAsked(null);
    setBusy(true);
    setRefused(null);
    try {
      const { data } = await client.settings();
      await client.writeSettings(data.generation, { [`${band}.${output.channel}.enabled`]: !output.enabled }, true);
      onChanged();
    } catch (failure) {
      const known = failure instanceof ApiFailure ? failure : new ApiFailure("INTERNAL_FAULT");
      const errors = Array.isArray(known.details.errors) ? (known.details.errors as { setting: string; reason: string }[]) : [];
      setRefused([label(text, "err", known.code), ...errors.map((item) => `${item.setting}: ${(item as { code?: string }).code === "MODE_NOT_SUPPORTED" ? text.err_MODE_NOT_SUPPORTED : item.reason}`)].join(" "));
    }
    await read();
    setBusy(false);
  };

  const allowed = may(me, "configure") && problem === null;
  const card = (band: Band, output: FmOutput | DabOutput, title: string, rows: [string, ReactNode][]) => (
    <Card key={output.channel} own={own} big={mhz(output.frequency_hz)} ringName={own.capacity}
      share={"used_cu" in output && output.used_cu !== null ? output.used_cu / 864 : undefined} id={`${band}-${output.channel}`} title={title} enabled={output.enabled} rows={rows} allowed={allowed} busy={busy}
      asked={asked === `${band}-${output.channel}`} confirmText={text.confirm} cancelText={text.cancel}
      onAsk={() => setAsked(`${band}-${output.channel}`)} onSwitch={() => void toggle(band, output)} onCancel={() => setAsked(null)} />
  );

  return (
    <section className="broadcast outputs" data-testid="outputs">
      <h1>{text.outputs}</h1>
      <Intro language={language}>{own.intro}</Intro>
      {problem !== null && <p role="alert" className="problem">{own[problem]}</p>}
      {refused !== null && <p role="alert" className="problem">{own.refused}: {refused}</p>}
      {list !== null && (
        <>
          {has("fm") && <>
          <h2>{own.fm} · {fill(own.inUse, `${list.fm.filter((item) => item.enabled).length}/${list.fm.length}`)}</h2>
          <div className="channels">
            {list.fm.map((item) => card("fm", item, fill(own.station, item.channel), [
              [own.name, shown(item.name)], [own.deviation, shown(item.deviation_peak_hz, "Hz")],
            ]))}
          </div>
          </>}
          {has("dab") && <>
          <h2>{own.dab} · {fill(own.inUse, `${list.dab.filter((item) => item.enabled).length}/${list.dab.length}`)}</h2>
          <div className="channels">
            {list.dab.map((item) => card("dab", item, fill(own.multiplexN, item.channel), [
              [own.block, item.block], [own.name, shown(item.label)],
              [own.services, shown(item.services)], [own.capacity, item.used_cu === null ? "—" : `${item.used_cu}/864 CU`],
              [own.chain, item.chain === null ? own.none : `${item.chain.link} / ${item.chain.state ?? "—"}`],
            ]))}
          </div>
          </>}
        </>
      )}
    </section>
  );
}
