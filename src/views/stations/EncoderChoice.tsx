// =============================================================================
// SYNWAVE - src/views/stations/EncoderChoice.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// Which encoder codes a station, and what each one can do. Only the encoders
// the station service publishes can be chosen; nothing is offered without them.
import type { ChannelMode, EncoderCapability, StationEncoder, StationsReport } from "../../api/types";
import { ENCODER_TEXT, type EncoderTexts } from "../../encoderText";
import type { Language } from "../../i18n";
import { fill } from "../../multiplexEditorText";
import { STATION_EDITOR_TEXT } from "../../stationEditorText";

export const STATION_ENCODERS: readonly StationEncoder[] = ["synwave", "odr"];
const NAMES: Record<StationEncoder, string> = { synwave: "SYNWAVE-ENCODER", odr: "ODR-AudioEnc" };

export function encoderName(kind: string, own: EncoderTexts): string {
  if (kind === "synwave" || kind === "odr") return NAMES[kind];
  return kind === "custom" ? own.other : kind === "none" ? own.none : kind;
}

type EncoderCapabilityModes = Record<ChannelMode, number[]>;

export interface EncoderOffer {
  /** Which encoders are installed; null with a service that does not publish them. */
  installed: StationsReport["encoders"] | null;
  /** What each encoder can do; null with a service that does not publish it. */
  capabilities: EncoderCapability[] | null;
  /** The encoder the service uses for a station that names none. */
  general: string;
  /** What codes this station now, when the service says. */
  inUse?: string;
}

export function EncoderChoice({ offer, chosen, external, language, onChoose }: {
  offer: EncoderOffer; chosen: StationEncoder | ""; external: boolean; language: Language; onChoose: (next: StationEncoder | "") => void;
}) {
  const own = ENCODER_TEXT[language];
  const { installed, general, inUse, capabilities } = offer;
  const parts = STATION_EDITOR_TEXT[language];
  const effective = chosen || general;
  const reason = external ? own.whyExternal : effective === "none" ? own.whyNone : effective === "custom" ? own.whyCustom : "";
  const missing = !external && installed !== null && installed !== undefined && (effective === "synwave" || effective === "odr") && installed[effective] === false;
  return (
    <div className="encoder-choice" data-testid="encoder-choice">
      {installed ? (
        <label>{own.choose}
          <select name="encoder" value={chosen} disabled={external} aria-describedby="station-encoder-help"
            onChange={(event) => onChoose(event.target.value as StationEncoder | "")}>
            <option value="">{fill(own.general, { name: encoderName(general, own) })}</option>
            {STATION_ENCODERS.map((one) => (
              <option key={one} value={one} disabled={installed[one] !== true && chosen !== one}>
                {NAMES[one]}{installed[one] === true ? "" : ` (${own.missing})`}
              </option>
            ))}
          </select>
        </label>
      ) : (
        <p className="hint" data-testid="encoders-not-published">{fill(own.notPublished, { name: encoderName(general, own) })}</p>
      )}
      <p className="hint" id="station-encoder-help">
        {reason}{missing ? ` ${own.whyMissing}` : ""}{!external && inUse ? ` ${fill(own.now, { name: encoderName(inUse, own) })}` : ""}
      </p>
      {installed && !capabilities && <p className="hint">{own.noCaps}</p>}
      {capabilities && (
        <details data-testid="encoder-comparison">
          <summary>{own.compare}</summary>
          <table>
            <thead>
              <tr><th scope="col">{own.feature}</th>{capabilities.map((one) => <th key={one.id} scope="col" aria-current={effective === one.id && !external ? "true" : undefined}>{one.name}</th>)}</tr>
            </thead>
            <tbody>
              <tr><th scope="row">{own.installed}</th>{capabilities.map((one) => <td key={one.id}>{one.installed ? own.yes : own.no}</td>)}</tr>
              {(["dab+", "dab"] as const).map((codec) => (
                <tr key={codec}><th scope="row">{codec.toUpperCase()}: {own.modes}, {own.rates}</th>{capabilities.map((one) => (
                  <td key={one.id}>{Object.entries(one.codecs[codec]?.channel_modes ?? {}).map(([mode, rates]) => (
                    <div key={mode}>{parts[`cm_${mode as keyof EncoderCapabilityModes}`]}: {Math.min(...rates)}-{Math.max(...rates)}</div>
                  ))}{one.codecs[codec] ? null : own.no}</td>
                ))}</tr>
              ))}
              <tr><th scope="row">{own.sbr}</th>{capabilities.map((one) => {
                const sbr = one.codecs["dab+"]?.sbr;
                return <td key={one.id}>{!sbr ? own.no : [sbr.selectable ? own.sbrChoose : "",
                  sbr.always_up_to_kbps ? fill(own.sbrAlways, { kbps: sbr.always_up_to_kbps }) : "",
                  sbr.automatic_up_to_kbps ? fill(own.sbrAuto, { kbps: sbr.automatic_up_to_kbps }) : ""].filter(Boolean).join("; ")}</td>;
              })}</tr>
              <tr><th scope="row">{own.options}</th>{capabilities.map((one) => (
                <td key={one.id}>{one.options?.some((option) => option.field === "psy_model") ? own.psy : "-"}</td>
              ))}</tr>
            </tbody>
          </table>
          <p className="hint">{own.checked}</p>
        </details>
      )}
    </div>
  );
}
