// =============================================================================
// SYNWAVE - src/views/Multiplex.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The editor of the DAB multiplex: a document of this browser, saved to a file.
// It goes to the server only when a person applies it (ApplyMultiplex.tsx), and
// nothing leads to transmission.
import { useEffect, useMemo, useState } from "react";
import type { Client } from "../api/client";
import type { Identity } from "../api/types";
import { TEXT, type Language } from "../i18n";
import {
  ANNOUNCEMENT_TYPES, CAPACITY_CU, COMPONENT_TYPES, emptyMultiplex, largestBitrate, levelsOf, PROTECTIONS, problems, readMultiplex, saveDraft,
  savedDraft, sizeCu, toMuxConfig, usedCu,
  type AnnouncementType, type ComponentType, type Protection, type MultiplexDocument, type MuxEnsemble, type MuxService, type MuxSubchannel, type Problem,
} from "../multiplex";
import { MULTIPLEX_TEXT, type MultiplexTexts } from "../multiplexText";
import { OUTPUTS_TEXT } from "../outputsText";
import { STATION_EDITOR_TEXT } from "../stationEditorText";
import { ApplyMultiplex } from "./ApplyMultiplex";
import { CapacityBar } from "./CapacityBar";
import { ChainNetworkPanel } from "./ChainNetworkPanel";
import { ChainSourcesPanel } from "./ChainSourcesPanel";

const fill = (template: string, ...values: (string | number)[]) =>
  values.reduce<string>((done, value, index) => done.replace(`{${index}}`, String(value)), template);

function download(name: string, content: string, type: string): void {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

const place = (own: MultiplexTexts, problem: Problem) =>
  problem.where === "ensemble" ? own.whereEnsemble : problem.where === "multiplex" ? own.whereAll
    : fill(problem.where === "sub" ? own.whereSub : own.whereService, (problem.index ?? 0) + 1);

/** An empty field leaves the key out of the document. */
function optional<T extends object>(target: T, key: keyof T, value: unknown): T {
  const next = { ...target };
  if (value === undefined || value === "") delete next[key];
  else next[key] = value as T[keyof T];
  return next;
}

/** The first number of 0 to 63 that no sub-channel uses. */
const freeId = (subchannels: MuxSubchannel[]) => {
  let id = 0;
  while (subchannels.some((item) => item.id === id)) id += 1;
  return id;
};

/** Text that becomes a number only when it is one; what is typed stays as typed. */
function HexByte({ value, onChange }: { value: number | undefined; onChange: (value: number | undefined) => void }) {
  return (
    <input name="language-code" maxLength={2} size={3} value={value === undefined ? "" : value.toString(16).toUpperCase()}
      onChange={(event) => {
        const typed = event.target.value;
        if (typed === "") onChange(undefined);
        else if (/^[0-9a-fA-F]{1,2}$/.test(typed)) onChange(Number.parseInt(typed, 16));
      }} />
  );
}

function ClusterList({ value, onChange }: { value: number[] | undefined; onChange: (value: number[] | undefined) => void }) {
  const [typed, setTyped] = useState((value ?? []).join(", "));
  return (
    <input name="clusters" value={typed} onChange={(event) => {
      setTyped(event.target.value);
      const list = event.target.value.split(",").map((part) => part.trim()).filter((part) => part !== "").map(Number).filter(Number.isInteger);
      onChange(list.length === 0 ? undefined : list);
    }} />
  );
}

export function Multiplex({ language, client, me = null }: { language: Language; client?: Client; me?: Identity | null }) {
  const own = MULTIPLEX_TEXT[language];
  // Which of the multiplexes of the server the panels below read and order.
  const [channel, setChannel] = useState(1);
  const target = useMemo(() => (channel === 1 || !client ? client : client.forMultiplex(channel)), [client, channel]);
  const sections = STATION_EDITOR_TEXT[language];
  const [doc, setDoc] = useState<MultiplexDocument>(savedDraft);
  // A new number for each document opened, so that the fields with their own text start over.
  const [opened, setOpened] = useState(0);
  const [unreadable, setUnreadable] = useState(false);
  const [asked, setAsked] = useState(false);

  useEffect(() => saveDraft(doc), [doc]);

  const found = problems(doc);
  const used = usedCu(doc);
  const free = CAPACITY_CU - used;

  const replace = (next: MultiplexDocument) => {
    setDoc(next);
    setOpened((count) => count + 1);
    setUnreadable(false);
    setAsked(false);
  };
  const open = async (file: File | undefined) => {
    if (file === undefined) return;
    const read = readMultiplex(await file.text());
    if (read === null) setUnreadable(true);
    else replace(read);
  };

  const ensemble = (key: keyof MuxEnsemble, value: unknown) => setDoc((old) => ({ ...old, ensemble: optional(old.ensemble, key, value) }));
  const required = (key: "id" | "label" | "short_label", value: string) => setDoc((old) => ({ ...old, ensemble: { ...old.ensemble, [key]: value } }));
  const subchannel = (index: number, change: Partial<MuxSubchannel>) =>
    setDoc((old) => ({ ...old, subchannels: old.subchannels.map((item, at) => (at === index ? { ...item, ...change } : item)) }));
  // Set A is what is meant when nothing is written; only unequal protection has a level 5.
  const setProtection = (index: number, kind: Protection) => setDoc((old) => ({
    ...old, subchannels: old.subchannels.map((item, at) => (at === index
      ? { ...optional(item, "protection", kind === "eep-a" ? undefined : kind), level: kind === "uep" ? item.level : Math.min(item.level, 4) }
      : item)),
  }));
  const service = (index: number, change: (item: MuxService) => MuxService) =>
    setDoc((old) => ({ ...old, services: old.services.map((item, at) => (at === index ? change(item) : item)) }));
  const wholeOr = (value: string) => (value === "" || !Number.isInteger(Number(value)) ? undefined : Number(value));

  const addService = () => setDoc((old) => {
    const taken = new Set(old.services.map((item) => item.sid.toUpperCase()));
    let number = 0x4001;
    while (taken.has(number.toString(16).toUpperCase())) number += 1;
    const first = old.subchannels.find((item) => !old.services.some((other) => other.components.some((part) => part.subchannel === item.id)));
    return {
      ...old,
      services: [...old.services, {
        sid: number.toString(16).toUpperCase(), label: "", short_label: "",
        components: first ? [{ subchannel: first.id, type: "dab+" as ComponentType }] : [],
      }],
    };
  });

  return (
    <section className="multiplex">
      <h2>{own.title}</h2>
      <p className="hint">{own.intro}</p>
      <div className="row">
        {asked ? (
          <span className="confirm" role="alert">
            {own.newConfirm}
            <button type="button" data-action="new-confirm" onClick={() => replace(emptyMultiplex())}>{own.newDoc}</button>
          </span>
        ) : <button type="button" data-action="new" onClick={() => setAsked(true)}>{own.newDoc}</button>}
        <label>{own.open}<input type="file" name="multiplex-file" accept=".json,.conf,application/json,text/plain" onChange={(event) => {
          void open(event.target.files?.[0]);
          event.target.value = "";
        }} /></label>
        <button type="button" data-action="save-json" onClick={() => download("multiplex.json", `${JSON.stringify(doc, null, 2)}\n`, "application/json")}>{own.saveJson}</button>
        <button type="button" data-action="save-conf" disabled={found.length > 0} onClick={() => download("multiplex.conf", toMuxConfig(doc), "text/plain")}>{own.saveConf}</button>
      </div>
      {unreadable && <p role="alert" className="problem">{own.unreadable}</p>}

      <h3>{own.capacity}</h3>
      <CapacityBar total={CAPACITY_CU} label={own.capacity} legend={sections.capacityParts} free={sections.free} over={own.over}
        parts={doc.subchannels.map((item, index) => ({ key: String(index), label: `${sections.subchannel} ${item.id}`, units: sizeCu(item.bitrate_kbps, item.level, item.protection) ?? 0 }))} />
      <p data-testid="capacity" data-over={free < 0}>{fill(own.used, used, CAPACITY_CU, Math.max(0, free))}</p>
      <p className="hint" data-testid="fits">{fill(own.fits, "EEP-A 3", largestBitrate(Math.max(0, free), 3))}</p>

      <h3>{own.ensemble}</h3>
      <div className="fields">
        <label>{own.eid}<input name="eid" maxLength={4} value={doc.ensemble.id} onChange={(event) => required("id", event.target.value)} /></label>
        <label>{own.label}<input name="ensemble-label" maxLength={16} value={doc.ensemble.label} onChange={(event) => required("label", event.target.value)} /></label>
        <label>{own.short}<input name="ensemble-short" maxLength={8} value={doc.ensemble.short_label} onChange={(event) => required("short_label", event.target.value)} /></label>
        <label>{own.ecc}<input name="ecc" maxLength={2} value={doc.ensemble.ecc ?? ""} onChange={(event) => ensemble("ecc", event.target.value)} /></label>
        <label>{own.lto}<input name="lto" type="number" min={-24} max={24} value={doc.ensemble.lto_half_hours ?? ""} onChange={(event) => ensemble("lto_half_hours", wholeOr(event.target.value))} /></label>
        <label>{own.table}<input name="table" type="number" min={0} max={255} value={doc.ensemble.international_table ?? ""} onChange={(event) => ensemble("international_table", wholeOr(event.target.value))} /></label>
        <label className="check"><input type="checkbox" name="date-time" checked={doc.ensemble.date_time ?? false} onChange={(event) => ensemble("date_time", event.target.checked || undefined)} />{own.dateTime}</label>
        <label className="check"><input type="checkbox" name="alarm" checked={doc.ensemble.alarm ?? false} onChange={(event) => ensemble("alarm", event.target.checked || undefined)} />{own.alarm}</label>
      </div>

      <h3>{own.subchannels}</h3>
      <div className="scroll">
        <table data-testid="subchannels">
          <thead><tr><th>{own.subId}</th><th>{own.bitrate}</th><th>{own.protection}</th><th>{own.size}</th><th /></tr></thead>
          <tbody>
            {doc.subchannels.map((item, index) => (
              <tr key={`${opened}-${index}`}>
                <td><input name="subchannel-id" type="number" min={0} max={63} value={item.id} aria-label={own.subId} onChange={(event) => subchannel(index, { id: wholeOr(event.target.value) ?? 0 })} /></td>
                <td><input name="bitrate" type="number" min={8} max={1728} step={8} value={item.bitrate_kbps} aria-label={own.bitrate} onChange={(event) => subchannel(index, { bitrate_kbps: wholeOr(event.target.value) ?? 0 })} /></td>
                <td>
                  <select name="protection" value={item.protection ?? "eep-a"} aria-label={own.protection}
                    onChange={(event) => setProtection(index, event.target.value as Protection)}>
                    {PROTECTIONS.map((kind) => <option key={kind} value={kind}>{kind.toUpperCase()}</option>)}
                  </select>{" "}
                  <select name="level" value={item.level} aria-label={own.level} onChange={(event) => subchannel(index, { level: Number(event.target.value) })}>
                    {levelsOf(item.protection ?? "eep-a").map((level) => <option key={level} value={level}>{level}</option>)}
                  </select>
                </td>
                <td data-testid="size">{sizeCu(item.bitrate_kbps, item.level, item.protection) ?? "—"}</td>
                <td><button type="button" data-action="remove-sub" onClick={() => setDoc((old) => ({ ...old, subchannels: old.subchannels.filter((_, at) => at !== index) }))}>{own.remove}</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button type="button" data-action="add-sub" disabled={doc.subchannels.length >= 64}
        onClick={() => setDoc((old) => ({ ...old, subchannels: [...old.subchannels, { id: freeId(old.subchannels), bitrate_kbps: 96, level: 3 }] }))}>{own.addSub}</button>

      <h3>{own.services}</h3>
      {doc.services.map((item, index) => (
        <fieldset key={`${opened}-${index}`} data-testid="service">
          <legend>{fill(own.service, index + 1)}</legend>
          <div className="fields">
            <label>{own.sid}<input name="sid" maxLength={4} value={item.sid} onChange={(event) => service(index, (old) => ({ ...old, sid: event.target.value }))} /></label>
            <label>{own.label}<input name="service-label" maxLength={16} value={item.label} onChange={(event) => service(index, (old) => ({ ...old, label: event.target.value }))} /></label>
            <label>{own.short}<input name="service-short" maxLength={8} value={item.short_label} onChange={(event) => service(index, (old) => ({ ...old, short_label: event.target.value }))} /></label>
            <label>{own.language}<HexByte value={item.language} onChange={(value) => service(index, (old) => optional(old, "language", value))} /></label>
            <label>{own.pty}<input name="pty" type="number" min={0} max={31} value={item.programme_type ?? ""} onChange={(event) => service(index, (old) => optional(old, "programme_type", wholeOr(event.target.value)))} /></label>
            <label className="check"><input type="checkbox" name="slideshow" checked={item.slideshow ?? false} onChange={(event) => service(index, (old) => optional(old, "slideshow", event.target.checked || undefined))} />{own.slideshow}</label>
          </div>
          <fieldset className="checks">
            <legend>{own.announcements}</legend>
            {ANNOUNCEMENT_TYPES.map((type) => (
              <label className="check" key={type}>
                <input type="checkbox" name={`announcement-${type}`} checked={item.announcements?.includes(type) ?? false}
                  onChange={(event) => service(index, (old) => {
                    const chosen = ANNOUNCEMENT_TYPES.filter((one: AnnouncementType) => (one === type ? event.target.checked : old.announcements?.includes(one)));
                    return optional(old, "announcements", chosen.length === 0 ? undefined : chosen);
                  })} />
                {own[`an_${type}`]}
              </label>
            ))}
            <label>{own.clusters}<ClusterList value={item.clusters} onChange={(value) => service(index, (old) => optional(old, "clusters", value))} /></label>
          </fieldset>
          <fieldset>
            <legend>{own.components}</legend>
            {item.components.map((part, at) => (
              <div className="row" key={at}>
                <label>{own.subchannel}
                  <select name="component-subchannel" value={part.subchannel}
                    onChange={(event) => service(index, (old) => ({ ...old, components: old.components.map((one, n) => (n === at ? { ...one, subchannel: Number(event.target.value) } : one)) }))}>
                    {!doc.subchannels.some((sub) => sub.id === part.subchannel) && <option value={part.subchannel}>{part.subchannel} ?</option>}
                    {doc.subchannels.map((sub, n) => <option key={n} value={sub.id}>{sub.id}</option>)}
                  </select>
                </label>
                <label>{own.audio}
                  <select name="component-type" value={part.type}
                    onChange={(event) => service(index, (old) => ({ ...old, components: old.components.map((one, n) => (n === at ? { ...one, type: event.target.value as ComponentType } : one)) }))}>
                    {COMPONENT_TYPES.map((type) => <option key={type} value={type}>{type.toUpperCase()}</option>)}
                  </select>
                </label>
                <button type="button" data-action="remove-component" onClick={() => service(index, (old) => ({ ...old, components: old.components.filter((_, n) => n !== at) }))}>{own.remove}</button>
              </div>
            ))}
            <button type="button" data-action="add-component" disabled={doc.subchannels.length === 0 || item.components.length >= 12}
              onClick={() => service(index, (old) => ({ ...old, components: [...old.components, { subchannel: doc.subchannels[0]!.id, type: "dab+" }] }))}>{own.addComponent}</button>
          </fieldset>
          <button type="button" data-action="remove-service" onClick={() => {
            setDoc((old) => ({ ...old, services: old.services.filter((_, at) => at !== index) }));
            setOpened((count) => count + 1);
          }}>{own.remove}</button>
        </fieldset>
      ))}
      <button type="button" data-action="add-service" disabled={doc.services.length >= 64} onClick={addService}>{own.addService}</button>

      <h3>{own.problems}</h3>
      {found.length === 0 ? <p data-testid="multiplex-ok">{own.ok}</p> : (
        <ul data-testid="multiplex-problems">
          {found.map((problem, n) => <li key={n} data-code={problem.code}>{place(own, problem)}: {own[`p_${problem.code}`]}</li>)}
        </ul>
      )}
      {client && (
        <label>
          {OUTPUTS_TEXT[language].multiplex}
          <select name="multiplex-channel" value={channel} onChange={(event) => setChannel(Number(event.target.value))}>
            {[1, 2, 3, 4].map((number) => <option key={number} value={number}>{number}</option>)}
          </select>
        </label>
      )}
      <ChainNetworkPanel key={`network-${channel}`} language={language} subchannels={doc.subchannels.map((item) => item.id)} client={target} me={me} />
      <ChainSourcesPanel key={`sources-${channel}`} language={language} subchannels={doc.subchannels.map((item) => item.id)} client={target} me={me} />
      {target && <ApplyMultiplex key={`apply-${channel}`} language={language} text={TEXT[language]} client={target} me={me} conf={found.length === 0 ? toMuxConfig(doc) : null} />}
    </section>
  );
}
