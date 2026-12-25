// =============================================================================
// SYNWAVE - src/views/stations/StationForm.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// One service of the live multiplex: what it is, where its audio comes from,
// how it is coded and its picture.
import { useEffect, useRef, useState, type FormEvent } from "react";
import type { ChannelMode, Leveller, PsyModel, Station, StationFields, StationsReport } from "../../api/types";
import { ENCODER_TEXT } from "../../encoderText";
import { LEVELLING_TEXT } from "../../levellingText";
import { BITRATES, CAPACITY, CHANNEL_MODES, levelName, MP2_BITRATES, unitsOf } from "../../dabAudio";
import type { Language, Texts } from "../../i18n";
import { fill, type EditorTexts } from "../../multiplexEditorText";
import type { StationEditorTexts } from "../../stationEditorText";
import type { StationTexts } from "../../stationsText";
import { Ask } from "./Ask";
import { LanguageCodeSelect } from "../LanguageCodeSelect";
import { EncoderChoice, encoderName, type EncoderOffer } from "./EncoderChoice";

/** What a change of these restarts the multiplexer; the rest only restarts the audio of the station. */
const MUX_FIELDS = ["label", "short_label", "genre", "language", "sid", "bitrate_kbps", "codec", "protection", "enabled", "name", "external_encoder"] as const;

export const EMPTY: StationFields = {
  name: "", label: "", short_label: "", url: "", backup_url: "", fallback_file: "", text: "", genre: 0, language: 10, sid: "",
  bitrate_kbps: 96, loudness: true, enabled: true, logo_from_stream: true, codec: "dab+", protection: 3, external_encoder: "",
};
export const fieldsOf = (station: Station) =>
  ({
    ...Object.fromEntries((Object.keys(EMPTY) as (keyof StationFields)[]).map((key) => [key, station[key] ?? EMPTY[key]])), sbr: station.sbr === true,
    ...(station.tls_verify === undefined ? {} : { tls_verify: station.tls_verify }),
    ...(station.channel_mode === undefined ? {} : { channel_mode: station.channel_mode }),
    ...(station.encoder === undefined ? {} : { encoder: station.encoder }),
    ...(station.psy_model === undefined ? {} : { psy_model: station.psy_model }),
    ...(station.leveller === undefined ? {} : { leveller: station.leveller }),
  }) as unknown as StationFields;

/** Where an external encoder of a new station is listened for until a person writes another place. */
const EXTERNAL_START = "zmq:127.0.0.1:9201";
/** Whether an address is followed over https, and whether it is an HLS playlist there. */
export const overHttps = (url: string) => /^https:\/\//i.test(url.trim());
export const hlsOverHttps = (url: string) => overHttps(url) && /\.m3u8($|[?#])/i.test(url.trim());

const EXTERNAL_NAMES = { zmq: "ZeroMQ", tcp: "TCP (EDI)", udp: "UDP (EDI)" } as const;

export function StationForm({ own, more, parts, externals, zmqOff, modes, language, text, start, adding, busy, sbr, tls, addressOnly, offer, levellers, languages, editor, used, counted, output, problem, onSave, onCancel, onLogo, onLogoRemove }: {
  own: StationTexts; more: EditorTexts; parts: StationEditorTexts;
  /** How an external encoder can reach the multiplexer; null when the service takes none. */
  externals: StationsReport["external_inputs"] | null;
  /** ZeroMQ inputs are not allowed in the network settings. */
  zmqOff: boolean;
  /** The channel modes the station service takes, per coding; null when it takes none. */
  modes: StationsReport["channel_modes"] | null; language: Language; text: Texts; start: StationFields; adding: boolean; busy: boolean; sbr: boolean;
  /** The station service takes the certificate switch of a station. */
  tls: boolean;
  /** The service found the saved address to be an HLS playlist, whatever its name. */
  addressOnly: boolean;
  /** The encoders of the station service. */
  offer: EncoderOffer;
  /** The levellers that can run; null when the service takes no choice. */
  levellers: StationsReport["levellers"] | null;
  languages: StationsReport["languages"];
  editor: boolean; used: number; counted: number; output: boolean; problem: string | null;
  onSave: (fields: StationFields, picture: File | null) => void; onCancel: () => void;
  onLogo?: (picture: File) => void; onLogoRemove?: () => void;
}) {
  const [fields, setFields] = useState(start);
  // A new station has no number yet: its picture waits here until it is added.
  const [picture, setPicture] = useState<File | null>(null);
  const box = useRef<HTMLFormElement>(null);
  const [asking, setAsking] = useState(false);
  useEffect(() => {
    box.current?.querySelector<HTMLInputElement>('input[name="name"]')?.focus({ preventScroll: true });
    box.current?.scrollIntoView?.({ block: "nearest" });
  }, []);
  const input = (key: "name" | "label" | "short_label" | "url" | "backup_url" | "fallback_file" | "text" | "sid", title: string, max: number, type = "text") => (
    <label>{title}
      <input name={key} type={type} maxLength={max} value={fields[key]} required={key === "name"}
        onChange={(event) => setFields({ ...fields, [key]: event.target.value })} />
    </label>
  );
  const check = (key: "loudness" | "enabled" | "logo_from_stream", title: string) => (
    <label className="check"><input name={key} type="checkbox" checked={fields[key]} onChange={(event) => setFields({ ...fields, [key]: event.target.checked })} /> {title}</label>
  );
  const codec = fields.codec ?? "dab+";
  const protection = fields.protection ?? 3;
  const rates = codec === "dab" ? MP2_BITRATES : BITRATES;
  const units = unitsOf(fields.bitrate_kbps, protection, codec);
  const total = used - counted + (fields.enabled ? units : 0);
  const restarts = adding || MUX_FIELDS.some((key) => (fields[key] ?? "") !== (start[key] ?? ""));
  const offered = modes === null || modes === undefined ? null : (modes[codec] ?? []);
  const mode = fields.channel_mode ?? "stereo";
  const takes = (one: ChannelMode) => (offered === null ? one === "stereo" : offered.includes(one));
  const external = fields.external_encoder ?? "";
  // With an external encoder or none at all there is nothing here to set how the audio is coded.
  const elsewhere = Boolean(externals) && external !== "";
  const uncoded = elsewhere || (fields.encoder || offer.general) === "none";
  // What the encoder that codes this station publishes; without it the service decides as before.
  const able = uncoded ? undefined : offer.capabilities?.find((one) => one.id === (fields.encoder || offer.general));
  const coded = able?.codecs[codec];
  const allowed = coded?.channel_modes[mode];
  const badRate = allowed !== undefined && !allowed.includes(fields.bitrate_kbps);
  const shownRates = allowed === undefined ? rates : badRate ? [...allowed, fields.bitrate_kbps].sort((a, b) => a - b) : allowed;
  const noSbr = able !== undefined && coded?.sbr?.selectable !== true;
  const hasPsy = offer.capabilities?.some((one) => one.options?.some((option) => option.field === "psy_model")) === true;
  const psy = able?.options?.find((option) => option.field === "psy_model" && option.codecs.includes(codec));
  const psyFrom = offer.capabilities?.find((one) => one.options?.some((option) => option.field === "psy_model"));
  const words = ENCODER_TEXT[language];
  const [kind = "zmq", address = "", port = ""] = external.split(":");
  const listenAt = (next: { kind?: string; address?: string; port?: string }) =>
    setFields({ ...fields, external_encoder: `${next.kind ?? kind}:${(next.address ?? address).replace(/:/g, "")}:${next.port ?? port}` });
  const save = () => {
    // A service without a choice refuses the field, so it is only sent where it is offered.
    const { sbr: chosen, codec: coding, protection: level, channel_mode: channels, external_encoder: encoder, tls_verify: verify, encoder: coder, psy_model: model, leveller: level_by, ...rest } = fields;
    onSave({
      ...rest, ...(sbr ? { sbr: codec === "dab+" && chosen === true } : {}), ...(editor ? { codec: coding ?? "dab+", protection: level ?? 3 } : {}),
      ...(offered !== null && offered.length > 0 ? { channel_mode: channels ?? "stereo" } : {}),
      ...(externals ? { external_encoder: encoder ?? "" } : {}),
      ...(offer.installed ? { encoder: coder ?? "" } : {}),
      ...(hasPsy ? { psy_model: model ?? "" } : {}),
      ...(levellers ? { leveller: level_by ?? "" } : {}),
      ...(tls ? { tls_verify: verify !== false } : {}),
    }, picture);
  };
  return (
    <form ref={box} className="station-form" data-testid="station-form" onSubmit={(event: FormEvent) => {
      event.preventDefault();
      if (editor && output && restarts) setAsking(true);
      else save();
    }}>
      <fieldset>
        <legend>{fields.name || own.add}</legend>
        <fieldset className="form-part" data-part="service">
          <legend>{parts.serviceGroup}</legend>
          <div className="form-grid">
            {input("name", own.name, 64)}
            {input("label", own.label, 16)}
            {input("short_label", own.short, 8)}
            {input("sid", own.sid, 4)}
            {input("text", own.text, 128)}
            <label>{own.genre}
              <input name="genre" type="number" min={0} max={31} value={fields.genre} onChange={(event) => setFields({ ...fields, genre: Number(event.target.value) })} />
            </label>
            <LanguageCodeSelect label={own.language} name="language" screen={language} value={fields.language} offered={languages}
              onChange={(value) => setFields({ ...fields, language: value ?? 0 })} />
            {check("enabled", own.enabled)}
          </div>
        </fieldset>
        <fieldset className="form-part" data-part="audio">
          <legend>{parts.audioGroup}</legend>
          <div className="form-grid">
            {input("url", own.url, 500, "url")}
            {input("backup_url", own.backup, 500, "url")}
            {tls && (overHttps(fields.url) || overHttps(fields.backup_url)) && (
              <label className="check"><input name="tls" type="checkbox" checked={fields.tls_verify !== false} onChange={(event) => setFields({ ...fields, tls_verify: event.target.checked })} /> {own.tls}</label>
            )}
            {input("fallback_file", own.file, 128)}
            {check("loudness", own.loudness)}
            {levellers && (
              <label>{LEVELLING_TEXT[language].leveller}
                <select name="leveller" value={fields.leveller ?? ""} disabled={!fields.loudness}
                  onChange={(event) => setFields({ ...fields, leveller: event.target.value as Leveller | "" })}>
                  <option value="">{LEVELLING_TEXT[language].general}</option>
                  {(["synwave", "loudnorm"] as const).map((one) => (
                    <option key={one} value={one} disabled={levellers[one] === false}>{LEVELLING_TEXT[language][one]}{levellers[one] === false ? ` (${LEVELLING_TEXT[language].missing})` : ""}</option>
                  ))}
                </select>
              </label>
            )}
            <label className="check"><input name="external-encoder" type="checkbox" checked={Boolean(externals) && external !== ""} disabled={!externals} aria-describedby="station-external-help"
              onChange={(event) => setFields({ ...fields, external_encoder: event.target.checked ? EXTERNAL_START : "" })} /> {parts.external}</label>
            {externals && external !== "" && (
              <>
                <label>{parts.externalKind}
                  <select name="external-kind" value={kind} onChange={(event) => listenAt({ kind: event.target.value })}>
                    {externals.map((one) => <option key={one} value={one}>{EXTERNAL_NAMES[one]}</option>)}
                  </select>
                </label>
                <label>{parts.externalAddress}<input name="external-address" maxLength={15} required value={address} onChange={(event) => listenAt({ address: event.target.value })} /></label>
                <label>{parts.externalPort}<input name="external-port" type="number" min={1} max={65535} required value={port} onChange={(event) => listenAt({ port: event.target.value })} /></label>
              </>
            )}
          </div>
          {tls && (overHttps(fields.url) || overHttps(fields.backup_url)) && fields.tls_verify === false && <p className="problem" role="note">{own.tlsOff}</p>}
          {tls && fields.tls_verify !== false && (hlsOverHttps(fields.url) || hlsOverHttps(fields.backup_url) || (addressOnly && fields.url === start.url && fields.backup_url === start.backup_url))
            && <p className="problem" role="note">{own.tlsHls}</p>}
          <p className="hint" id="station-external-help">{externals ? parts.externalHelp : parts.externalWhy}</p>
          {externals && external !== "" && kind === "zmq" && zmqOff && <p className="problem" data-testid="zmq-off">{own.a_ZMQ_OFF}</p>}
        </fieldset>
        <fieldset className="form-part" data-part="coding">
          <legend>{parts.codingGroup}</legend>
          <EncoderChoice offer={offer} chosen={fields.encoder ?? ""} external={elsewhere} language={language}
            onChoose={(encoder) => setFields({ ...fields, encoder })} />
          <div className="form-grid">
            {editor && (
              <label>{more.codec}
                <select name="codec" value={codec} onChange={(event) => {
                  const next = event.target.value === "dab" ? "dab" : "dab+";
                  const kept = fields.channel_mode !== undefined && !CHANNEL_MODES[next].includes(fields.channel_mode) ? { channel_mode: "stereo" as const } : {};
                  setFields({ ...fields, ...kept, codec: next, bitrate_kbps: next === "dab" && !MP2_BITRATES.includes(fields.bitrate_kbps) ? 128 : fields.bitrate_kbps });
                }}>
                  <option value="dab+">{more.dabPlus}</option>
                  <option value="dab">{more.dabClassic}</option>
                </select>
              </label>
            )}
            {editor && (
              <label>{parts.channelMode}
                <select name="channel_mode" value={mode} disabled={offered === null || uncoded} aria-describedby="station-channel-help"
                  onChange={(event) => setFields({ ...fields, channel_mode: event.target.value as ChannelMode })}>
                  {CHANNEL_MODES[codec].map((one) => <option key={one} value={one} disabled={!takes(one) || (coded !== undefined && coded.channel_modes[one] === undefined)}>{parts[`cm_${one}`]}</option>)}
                </select>
              </label>
            )}
            <label>{own.bitrate}
              <select name="bitrate_kbps" value={fields.bitrate_kbps} onChange={(event) => setFields({ ...fields, bitrate_kbps: Number(event.target.value) })}>
                {shownRates.map((rate) => <option key={rate} value={rate} disabled={allowed !== undefined && !allowed.includes(rate)}>{rate}</option>)}
              </select>
            </label>
            {editor && (
              <label>{more.protection}
                <select name="protection" value={protection} onChange={(event) => setFields({ ...fields, protection: Number(event.target.value) })}>
                  {[1, 2, 3, 4].map((level) => <option key={level} value={level}>{levelName(level, codec)}</option>)}
                </select>
                <span className="hint">{more.protectionHint}</span>
              </label>
            )}
            <label className="check"><input name="sbr" type="checkbox" checked={!uncoded && !noSbr && sbr && codec === "dab+" && fields.sbr === true} disabled={!sbr || codec === "dab" || uncoded || noSbr} aria-describedby="station-sbr-help"
              onChange={(event) => setFields({ ...fields, sbr: event.target.checked })} /> {own.sbr}</label>
            {hasPsy && (
              <label>{words.psy}
                <select name="psy_model" value={fields.psy_model ?? ""} disabled={psy === undefined} onChange={(event) => setFields({ ...fields, psy_model: event.target.value as PsyModel | "" })}>
                  <option value="">{words.psy_default}</option>
                  {(["improved", "classic", "tuned"] as const).map((one) => <option key={one} value={one}>{words[`psy_${one}`]}</option>)}
                </select>
                {psy === undefined && !uncoded && psyFrom && <span className="hint">{fill(words.psyOnly, { name: encoderName(psyFrom.id, words) })}</span>}
              </label>
            )}
          </div>
          {badRate && <p className="problem" role="alert">{fill(words.badRate, { rate: fields.bitrate_kbps })}</p>}
          {editor && <p className="hint" id="station-channel-help">{offered === null ? parts.cmNone : parts.cmSome}</p>}
          <p className="hint" id="station-sbr-help">{own.sbrHelp}{sbr ? "" : ` ${own.sbrMissing}`}</p>
          <p className="hint">{own.defaults}</p>
        </fieldset>
        <fieldset className="form-part" data-part="picture">
          <legend>{parts.pictureGroup}</legend>
          {check("logo_from_stream", own.streamLogo)}
          <div className="logo-field">
            <label>{own.uploadLogo}
              <input name="logo" type="file" accept="image/png,image/jpeg,image/gif,image/webp" disabled={busy} onChange={(event) => {
                const chosen = event.target.files?.[0] ?? null;
                if (onLogo) { if (chosen) onLogo(chosen); } else setPicture(chosen);
              }} />
            </label>
            {onLogoRemove && <button type="button" data-action="station-logo-remove" disabled={busy} onClick={onLogoRemove}>{own.removeLogo}</button>}
          </div>
        </fieldset>
        {problem !== null && <p role="alert" className="problem">{own.failed}: {problem}</p>}
        {editor && <p data-testid="capacity-preview" className={total > CAPACITY ? "problem" : "hint"}>{fill(more.willUse, { units, total })}{total > CAPACITY ? ` ${more.tooFull}` : ""}</p>}
        {editor && output && <p className="interrupt" data-testid="interrupts">{restarts ? more.restartsMux : more.restartsStation}</p>}
        {asking && <Ask words={parts.confirmRestart} action="station-restart" busy={busy} text={text} onNo={() => setAsking(false)} onYes={() => { setAsking(false); save(); }} />}
        <div className="row">
          <button type="submit" data-action="station-save" disabled={busy || asking || badRate || (editor && total > CAPACITY)}>{own.save}</button>
          <button type="button" data-action="station-cancel" onClick={onCancel}>{text.cancel}</button>
        </div>
      </fieldset>
    </form>
  );
}
