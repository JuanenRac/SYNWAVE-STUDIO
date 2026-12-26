// =============================================================================
// SYNWAVE - src/views/visual/SignalChains.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The FM and DAB chains drawn from the snapshots the server reports: source,
// processing, multiplex, modulator and transmitter. A figure the server does not
// give is a dash; what is not from hardware is marked. It only reads.
import type { DabSnapshot, FmSnapshot, Transmitter } from "../../api/types";
import { BROADCAST_TEXT } from "../../broadcastText";
import { label, type Language, type Texts } from "../../i18n";
import { VISUAL_TEXT } from "../../visualText";
import { MISSING, writer } from "../snapshotParts";
import { hasFigures, shownQuality } from "../useSnapshots";
import { ChainDiagram, type ChainNode, type NodeState } from "./ChainDiagram";

const fill = (template: string, value: string | number) => template.replace("{0}", String(value));
const flag = (believed: boolean, value: boolean | null, on: NodeState = "ok", off: NodeState = "off"): NodeState =>
  (!believed || value === null ? "none" : value ? on : off);

/** The last blocks of every chain: its amplifier and its output, as the server reads the transmitter. */
function airNodes(text: Texts, language: Language, transmitter: Transmitter | undefined): ChainNode[] {
  const rf = transmitter?.rf_condition ?? "UNKNOWN";
  const state: NodeState = rf === "ACTIVE" ? "ok" : rf === "FAULT-MUTED" ? "alarm" : rf === "MUTED" ? "off" : "none";
  return [
    {
      id: "amplifier", glyph: "transmitter", name: VISUAL_TEXT[language].amplifier, state,
      figure: transmitter ? label(text, "tx", transmitter.state) : MISSING,
      rows: [[text.transmitterState, transmitter ? label(text, "tx", transmitter.state) : MISSING]],
    },
    { id: "output", glyph: "transmitter", name: VISUAL_TEXT[language].output, state, figure: label(text, "rf", rf), rows: [[text.rfCondition, label(text, "rf", rf)]] },
  ];
}

export function FmChainDiagram({ language, text, snapshot, old, transmitter, rds2 }: {
  language: Language; text: Texts; snapshot: FmSnapshot; old: boolean; transmitter: Transmitter | undefined;
  /** The additional carriers of RDS2 are on. */
  rds2?: boolean;
}) {
  const own = BROADCAST_TEXT[language];
  const words = VISUAL_TEXT[language];
  const believed = hasFigures(shownQuality(snapshot.quality, old));
  const write = writer(own, believed);
  const { input, processing, mpx, rds } = snapshot;
  const mhz = snapshot.frequency_hz === null ? null : (snapshot.frequency_hz / 1e6).toFixed(2);
  const nodes: ChainNode[] = [
    {
      id: "source", glyph: "source", name: words.source, figure: write(input.source),
      state: !believed || input.silence === null ? "none" : input.silence ? "warn" : "ok",
      rows: [[own.source, write(input.source)], [own.silence, write(input.silence)], [own.peakLeft, write(input.peak_left_dbfs, "dBFS")], [own.peakRight, write(input.peak_right_dbfs, "dBFS")]],
    },
    {
      id: "processing", glyph: "processing", name: words.processing, figure: write(processing.preemphasis_us, "µs"), state: believed ? "ok" : "none",
      rows: [[own.preemphasis, write(processing.preemphasis_us, "µs")], [own.stereo, write(processing.stereo)], [own.limiter, write(processing.limiter)]],
    },
    {
      id: "multiplex", glyph: "multiplex", picture: "/rds.gif", name: rds2 ? "MUX Stereo + RDS/RDS2" : "MUX Stereo + RDS",
      figure: write(mpx.deviation_peak_hz === null ? null : Number((mpx.deviation_peak_hz / 1000).toFixed(1)), "kHz"),
      state: believed && mpx.deviation_peak_hz !== null ? (mpx.deviation_peak_hz > 75000 ? "warn" : "ok") : "none",
      rows: [[own.deviation, write(mpx.deviation_peak_hz, "Hz")], [own.mpxPower, write(mpx.power_dbr, "dBr")], [own.pilotDeviation, write(mpx.pilot_deviation_hz, "Hz")],
        [own.enabled, write(rds.enabled)], ["PI", write(rds.pi)], ["PS", write(rds.ps)], [own.radiotext, write(rds.rt)]],
    },
    {
      id: "modulator", glyph: "modulator", name: words.modulator, figure: write(mhz, "MHz"), state: flag(believed, snapshot.on_air),
      rows: [[own.frequency, write(mhz, "MHz")], [own.onAir, write(snapshot.on_air)]],
    },
    ...airNodes(text, language, transmitter),
  ];
  return <ChainDiagram language={language} title={`${words.chainFm} · ${fill(own.channel, snapshot.channel)}`} nodes={nodes}
    simulated={snapshot.origin !== "HARDWARE"} />;
}

export function DabChainDiagram({ language, text, snapshot, old, transmitter }: {
  language: Language; text: Texts; snapshot: DabSnapshot; old: boolean; transmitter: Transmitter | undefined;
}) {
  const own = BROADCAST_TEXT[language];
  const words = VISUAL_TEXT[language];
  const believed = hasFigures(shownQuality(snapshot.quality, old));
  const write = writer(own, believed);
  const { ensemble, capacity, edi, eti, errors } = snapshot;
  const mhz = snapshot.frequency_hz === null ? null : (snapshot.frequency_hz / 1e6).toFixed(3);
  const silent = snapshot.services.some((service) => service.audio?.silence === true);
  const codecs = [...new Set(snapshot.services.map((service) => (service.codec === "DAB_PLUS" ? "DAB+" : service.codec === "DAB_MP2" ? "MP2" : null)).filter(Boolean))].join(" / ");
  const rate = snapshot.subchannels.reduce((sum, item) => sum + item.bitrate_kbps, 0);
  const nodes: ChainNode[] = [
    {
      id: "source", glyph: "source", name: words.source, figure: write(believed ? `${snapshot.services.length} ${words.services}` : null),
      state: !believed ? "none" : silent ? "warn" : snapshot.services.length > 0 ? "ok" : "off",
      rows: believed ? snapshot.services.map((service) => [service.label, `${service.sid} · ${write(service.audio?.silence === true ? own.silence : service.dls)}`] as [string, string]) : [],
    },
    {
      id: "encoder", glyph: "encoder", name: words.encoder, figure: write(codecs), state: believed && codecs !== "" ? "ok" : "none",
      rows: [[own.codec, write(codecs)], ["kbit/s", write(believed ? rate : null)], [own.subchannels, write(believed ? snapshot.subchannels.length : null)]],
    },
    {
      id: "multiplex", glyph: "multiplex", name: words.multiplex, figure: write(believed ? `${capacity.used_cu}/${capacity.total_cu} CU` : null),
      state: !believed ? "none" : capacity.used_cu > capacity.total_cu || (errors.input_losses ?? 0) > 0 ? "warn" : "ok",
      rows: [[own.ensemble, write(ensemble.label)], ["EId", write(ensemble.eid)], [own.capacity, write(believed ? `${capacity.used_cu} / ${capacity.total_cu} CU` : null)], [`ETI · ${own.active}`, write(eti.active)], [`EDI · ${own.active}`, write(edi.active)]],
    },
    {
      id: "modulator", glyph: "modulator", name: words.modulator, figure: write(snapshot.block), state: flag(believed, snapshot.on_air),
      rows: [[own.block, write(snapshot.block)], [own.frequency, write(mhz, "MHz")], [own.onAir, write(snapshot.on_air)]],
    },
    ...airNodes(text, language, transmitter),
  ];
  return <ChainDiagram language={language} title={`${words.chainDab} · ${fill(own.channel, snapshot.channel)}`} nodes={nodes}
    simulated={snapshot.origin !== "HARDWARE"} />;
}
