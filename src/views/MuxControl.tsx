// =============================================================================
// SYNWAVE - src/views/MuxControl.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The remote control of the DAB multiplexer, as the server offers it: what the
// multiplexer says it holds and the orders it takes, each confirmed by a person.
import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from "react";
import { ApiFailure, type Client } from "../api/client";
import type { Identity, MuxControlView, MuxOrder } from "../api/types";
import type { Language, Texts } from "../i18n";
import { may } from "../model";
import { MUX_CONTROL_TEXT, type MuxControlKey } from "../muxControlText";
import { Mark } from "./Marks";
import { refusal } from "./refusal";
import { Glyph } from "./visual/Glyph";
import { Panel } from "./visual/Panel";
import { Tile, Tiles } from "./visual/Tile";

export const MUX_CONTROL_POLL_MS = 5000;

const KINDS = ["alarm", "traffic", "transport", "warning", "news", "weather", "event", "special", "programme", "sport", "finance"] as const;

type Ask = (words: string, order: MuxOrder) => void;
type Own = Record<MuxControlKey, string>;

const hex = (sid: number) => sid.toString(16).toUpperCase();

function fields(event: FormEvent<HTMLFormElement>): FormData {
  event.preventDefault();
  return new FormData(event.currentTarget);
}

/** The name, and optionally the short one, of the ensemble or of a service. */
function Rename({ own, sid, current, ask }: { own: Own; sid?: string; current: string; ask: Ask }) {
  return (
    <form data-testid={`rename-${sid ?? "ensemble"}`} onSubmit={(event) => {
      const data = fields(event);
      const label = String(data.get("label") ?? "").trim();
      const short = String(data.get("short") ?? "").trim();
      ask(`${own.rename}: ${current} → ${label}`, { order: "label", ...(sid === undefined ? {} : { sid }), label, ...(short === "" ? {} : { short_label: short }) });
    }}>
      <label>{own.name}<input name="label" required maxLength={16} pattern='[^"]+' defaultValue={current.trim()} /></label>
      <label>{own.shortName}<input name="short" maxLength={8} pattern='[^"]*' /></label>
      <button type="submit">{own.rename}</button>
    </form>
  );
}

export function MuxControl({ language, text, client, me }: { language: Language; text: Texts; client: Client; me: Identity | null }) {
  const allowed = may(me, "configure") || may(me, "administer");
  const own = MUX_CONTROL_TEXT[language];
  const [channel, setChannel] = useState(1);
  const [view, setView] = useState<MuxControlView | null>(null);
  const [asked, setAsked] = useState<{ words: string; order: MuxOrder } | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ good: boolean; message: string } | null>(null);

  const read = useCallback(async () => {
    try {
      const data = (await client.muxControl(channel)).data;
      // A server without this route, or an answer without its lists, shows nothing.
      setView(Array.isArray(data?.services) && Array.isArray(data?.subchannels) ? data : null);
    } catch (failure) {
      // A server that does not answer is told by the header; what was read stays.
      if (!(failure instanceof ApiFailure && failure.code === "NETWORK")) setView(null);
    }
  }, [client, channel]);
  useEffect(() => {
    if (!allowed) return;
    void read();
    const poll = setInterval(() => void read(), MUX_CONTROL_POLL_MS);
    return () => clearInterval(poll);
  }, [allowed, read]);

  if (!allowed || view === null) return null;

  const ask: Ask = (words, order) => {
    setNotice(null);
    setAsked({ words, order });
  };
  const send = async (order: MuxOrder) => {
    setBusy(true);
    setAsked(null);
    try {
      await client.muxOrder({ ...order, confirm: true, channel });
      setNotice({ good: true, message: own.done });
    } catch (failure) {
      const details = failure instanceof ApiFailure ? failure.details : {};
      const reason = typeof details.reason === "string" ? (own as Record<string, string>)[details.reason] : undefined;
      const more = typeof details.detail === "string" ? details.detail : typeof details.field === "string" ? details.field : "";
      setNotice({ good: false, message: reason === undefined ? refusal(text, failure) : more === "" ? reason : `${reason}: ${more}` });
    }
    await read();
    setBusy(false);
  };

  const connected = view.enabled && view.link === "ok";
  const state = !view.enabled ? own.offTitle : view.link === "ok" ? own.linkOk : view.link === "off" ? own.unset
    : view.link === "not_authorised" ? own.linkRefused : own.linkUnreachable;
  const channels = (view.channels ?? []).filter((item) => item.configured || item.channel === channel);
  const card = (name: string, glyph: "stations" | "sliders" | "network" | "bell" | "file" | "rds", title: ReactNode, children: ReactNode) => (
    <li key={name} data-mux={name}>
      <Glyph name={glyph} size={28} />
      <strong>{title}</strong>
      {children}
    </li>
  );

  return (
    <Panel name="mux-control" title={own.title} glyph="multiplex"
      badge={<Mark shape={connected ? "circle" : view.enabled && view.link !== "off" ? "triangle" : "dashed"}
        sign={connected ? "✓" : view.enabled && view.link !== "off" ? "!" : "–"} tone={view.enabled && !connected && view.link !== "off" ? "attention" : "plain"} text={state} />}>
      <p className="hint">{own.note}</p>
      {view.enabled && channels.length > 1 && (
        <div className="tabs" role="group" aria-label={own.multiplex}>
          {channels.map((item) => (
            <button key={item.channel} type="button" data-action={`mux-channel-${item.channel}`} aria-pressed={channel === item.channel}
              onClick={() => { setAsked(null); setNotice(null); setChannel(item.channel); }}>{own.multiplex} {item.channel}</button>
          ))}
        </div>
      )}
      {!view.enabled && <p data-testid="mux-off">{own.offHint}</p>}
      {asked && (
        <p className="confirm" role="alertdialog" aria-label={own.ask}>
          <span>{own.ask} <strong>{asked.words}</strong></span>
          <button type="button" data-action="mux-confirm" disabled={busy} onClick={() => void send(asked.order)}>{text.confirm}</button>
          <button type="button" data-action="mux-cancel" onClick={() => setAsked(null)}>{text.cancel}</button>
        </p>
      )}
      {notice && <p role={notice.good ? "status" : "alert"} className={notice.good ? undefined : "problem"}>{notice.message}</p>}
      {connected && (
        <>
          <Tiles name="mux-control">
            <Tile glyph="multiplex" name={own.ensemble} value={view.ensemble?.label.trim() || "—"} />
            <Tile glyph="sliders" name={own.mode} value={view.ensemble?.mode ?? "—"} />
            <Tile glyph="swap" name={own.reconfiguring} value={view.reconfiguring === null ? "—" : view.reconfiguring ? own.yes : own.no} tone={view.reconfiguring ? "warn" : undefined} />
            <Tile glyph="restart" name={own.reconfigurations} value={view.reconfigurations ?? "—"} />
            <Tile glyph="check" name={own.updates} value={view.multiplex_updates ?? "—"} />
          </Tiles>
          {view.multiplex_refused && <p role="alert" className="problem" data-testid="mux-refused">{own.refusedLast}: {view.multiplex_refused}</p>}

          <h3>{own.services}</h3>
          <ul className="user-cards">
            {view.services.map((service) => card(`service-${hex(service.sid)}`, "stations", <>{service.label} <code>{hex(service.sid)}</code></>, (
              <>
                <Rename own={own} sid={hex(service.sid)} current={service.label} ask={ask} />
                <form data-testid={`pty-${hex(service.sid)}`} onSubmit={(event) => {
                  const code = Number(fields(event).get("code"));
                  ask(`${own.pty} ${code} · ${service.label}`, { order: "programme_type", sid: hex(service.sid), code });
                }}>
                  <label>{own.pty}<input name="code" type="number" min={0} max={31} step={1} required /></label>
                  <button type="submit">{own.set}</button>
                  <button type="button" data-action="pty-off" onClick={() => ask(`${own.ptyNone} · ${service.label}`, { order: "programme_type", sid: hex(service.sid), code: null })}>{own.ptyNone}</button>
                </form>
              </>
            )))}
          </ul>

          <h3>{own.subchannels}</h3>
          <ul className="user-cards">
            {view.subchannels.map((item) => card(`subchannel-${item.id}`, "sliders", <>{own.subchannel} {item.id}</>, (
              <>
                <span>{item.bitrate_kbps === null ? "—" : `${item.bitrate_kbps} kbit/s`}</span>
                {([true, false] as const).map((on) => (
                  <button key={String(on)} type="button" data-action={on ? "input-on" : "input-off"}
                    onClick={() => ask(`${on ? own.inputOn : own.inputOff} · ${own.subchannel} ${item.id}`, { order: "input", subchannel: item.id, on })}>
                    {on ? own.inputOn : own.inputOff}
                  </button>
                ))}
              </>
            )))}
          </ul>

          <ul className="user-cards">
            {card("ensemble", "rds", own.ensembleName, <Rename own={own} current={view.ensemble?.label ?? ""} ask={ask} />)}
            {card("destination", "network", own.destination, (
              <form data-testid="mux-destination" onSubmit={(event) => {
                event.preventDefault();
                const submit = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
                const destination = Number(new FormData(event.currentTarget).get("destination"));
                const on = submit?.value !== "off";
                ask(`${own.destination} ${destination}: ${on ? own.start : own.stop}`, { order: "destination", destination, on });
              }}>
                <label>{own.number}<input name="destination" type="number" min={1} max={16} step={1} defaultValue={1} required /></label>
                <button data-icon="play+" type="submit" value="on">{own.start}</button>
                <button data-icon="stop+" type="submit" value="off">{own.stop}</button>
              </form>
            ))}
            {card("announcement", "bell", own.announcement, (
              <form data-testid="mux-announcement" onSubmit={(event) => {
                event.preventDefault();
                const submit = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
                const data = new FormData(event.currentTarget);
                const cluster = Number(data.get("cluster"));
                if (submit?.value === "off") {
                  ask(`${own.announcement} ${cluster}: ${own.stop}`, { order: "announcement", cluster, on: false });
                  return;
                }
                const types = KINDS.filter((kind) => data.get(kind) !== null);
                const subchannel = Number(data.get("subchannel"));
                if (types.length === 0) return;
                ask(`${own.announcement} ${cluster}: ${types.map((kind) => own[kind]).join(", ")} · ${own.subchannel} ${subchannel}`,
                  { order: "announcement", cluster, on: true, types, subchannel });
              }}>
                <label>{own.cluster}<input name="cluster" type="number" min={1} max={255} step={1} defaultValue={1} required /></label>
                <label>{own.subchannel}<input name="subchannel" type="number" min={0} max={63} step={1} defaultValue={view.subchannels[0]?.id ?? 0} required /></label>
                <fieldset>
                  <legend>{own.kinds}</legend>
                  {KINDS.map((kind) => <label key={kind} className="check"><input type="checkbox" name={kind} />{own[kind]}</label>)}
                </fieldset>
                <button data-icon="play+" type="submit" value="on">{own.start}</button>
                <button data-icon="stop+" type="submit" value="off">{own.stop}</button>
              </form>
            ))}
            {card("file", "file", own.files, (
              <>
                <button type="button" data-action="mux-reload" onClick={() => ask(own.reload, { order: "reload" })}>{own.reload}</button>
                <button type="button" data-action="mux-reconfigure" onClick={() => ask(own.reconfigure, { order: "reconfigure" })}>{own.reconfigure}</button>
              </>
            ))}
          </ul>
        </>
      )}
    </Panel>
  );
}
