// =============================================================================
// SYNWAVE - src/views/Dab.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The DAB multiplex of each channel as the server reports it: ensemble, services,
// capacity, ETI frames, EDI packets and error counters. It only reads.
import { useCallback } from "react";
import type { Client } from "../api/client";
import type { DabChain, DabSnapshot, Transmitter } from "../api/types";
import { OUTPUTS_TEXT } from "../outputsText";
import { BROADCAST_TEXT, type BroadcastTexts } from "../broadcastText";
import type { Language, Texts } from "../i18n";
import { DabChainCard } from "./DabChain";
import { Facts, MISSING, Problem, SnapshotHead, writer } from "./snapshotParts";
import { hasFigures, shownQuality, useSnapshots } from "./useSnapshots";
import { Intro } from "./visual/Intro";
import { VISUAL_TEXT } from "../visualText";
import { CapacityBar } from "./CapacityBar";
import { Ring } from "./visual/Ring";
import { DabChainDiagram } from "./visual/SignalChains";

const fill = (template: string, value: string | number) => template.replace("{0}", String(value));
const CODEC = { DAB_PLUS: "DAB+", DAB_MP2: "DAB (MP2)" } as const;

function Ensemble({ language, own, text, snapshot, old, transmitter }: { language: Language; own: BroadcastTexts; text: Texts; snapshot: DabSnapshot; old: boolean; transmitter: Transmitter | undefined }) {
  const quality = shownQuality(snapshot.quality, old);
  const believed = hasFigures(quality);
  const write = writer(own, believed);
  const { ensemble, capacity, fic, msc, eti, edi, tist, errors } = snapshot;
  const mhz = snapshot.frequency_hz === null ? null : (snapshot.frequency_hz / 1e6).toFixed(3);
  return (
    <article className="channel" data-channel={snapshot.channel} data-quality={quality}>
      <SnapshotHead text={text} title={fill(own.channel, snapshot.channel)} quality={quality} origin={snapshot.origin} />
      <DabChainDiagram language={language} text={text} snapshot={snapshot} old={old} transmitter={transmitter} />
      <Facts name="ensemble" rows={[
        [own.block, write(snapshot.block)], [own.frequency, write(mhz, "MHz")], [own.onAir, write(snapshot.on_air)],
        [own.ensemble, write(ensemble.label)], [own.shortLabel, write(ensemble.short_label)], ["EId", write(ensemble.eid)], ["ECC", write(ensemble.ecc)],
      ]} />
      <h3>{own.capacity}</h3>
      <div className="rings">
        <Ring label={own.capacity} share={believed ? capacity.used_cu / capacity.total_cu : null} figure={believed ? `${Math.round((capacity.used_cu / capacity.total_cu) * 100)} %` : MISSING}
          tone={capacity.used_cu > capacity.total_cu ? "alarm" : "accent"} />
        <div className="ring-beside">
          <p data-testid="capacity">
            {believed && <meter min={0} max={capacity.total_cu} value={capacity.used_cu} aria-label={own.capacity} />}{" "}
            {believed ? `${capacity.used_cu} / ${capacity.total_cu} CU` : MISSING}
          </p>
          {believed && <CapacityBar label={own.services} legend={own.subchannels} free={VISUAL_TEXT[language].free} over={`+{over} CU`} total={capacity.total_cu}
            parts={snapshot.subchannels.map((item) => ({ key: String(item.id), units: item.size_cu, label: snapshot.services.find((service) => service.subchannel_ids.includes(item.id))?.label ?? String(item.id) }))} />}
        </div>
      </div>
      <h3>{own.services}</h3>
      {believed && (
        <div className="scroll">
          <table data-testid="services">
            <thead><tr><th>SId</th><th>{own.name}</th><th>{own.codec}</th><th>{own.subchannels}</th><th>PTY</th><th>{own.levels}</th><th>{own.silence}</th><th>DLS</th><th>{own.slideshow}</th></tr></thead>
            <tbody>
              {snapshot.services.map((service) => (
                <tr key={service.sid} data-sid={service.sid}>
                  <td>{service.sid}</td>
                  <td>{service.label}</td>
                  <td>{write(service.codec === null ? null : CODEC[service.codec])}</td>
                  <td>{service.subchannel_ids.join(", ")}</td>
                  <td>{write(service.programme_type)}</td>
                  <td>{write(service.audio?.level_left_dbfs)} / {write(service.audio?.level_right_dbfs)} dBFS</td>
                  <td>{write(service.audio?.silence)}</td>
                  <td>{write(service.dls)}</td>
                  <td>{write(service.slideshow)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <table data-testid="subchannels">
            <thead><tr><th>{own.subchannels}</th><th>{own.start}</th><th>CU</th><th>kbit/s</th><th>{own.protection}</th></tr></thead>
            <tbody>
              {snapshot.subchannels.map((item) => (
                <tr key={item.id}><td>{item.id}</td><td>{item.start_cu}</td><td>{item.size_cu}</td><td>{item.bitrate_kbps}</td><td>{item.protection.profile.replace("_", " ")} {item.protection.level}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {!believed && <p>{MISSING}</p>}
      <h3>ETI</h3>
      <Facts name="eti" rows={[
        [own.active, write(eti.active)], [own.frames, write(eti.frames)], [own.frameBytes, write(eti.frame_bytes)], ["FCT", write(eti.fct)], ["FP", write(eti.fp)],
        [own.crcErrors, write(eti.crc_errors)], [own.lost, write(eti.lost_frames)],
      ]} />
      <h3>EDI</h3>
      <Facts name="edi" rows={[
        [own.active, write(edi.active)], [own.transport, write(edi.transport)], [own.destination, write(edi.destination)], ["PFT", write(edi.pft)],
        ["FEC", write(edi.fec)], [own.packets, write(edi.packets)], [own.lost, write(edi.lost_packets)], [own.bitRate, write(edi.bits_per_second, "bit/s")],
      ]} />
      <h3>TIST</h3>
      <Facts name="tist" rows={[[own.present, write(tist.present)], [own.ticks, write(tist.ticks)], [own.offset, write(tist.offset_ms, "ms")]]} />
      <h3>{own.errors}</h3>
      <Facts name="errors" rows={[
        ["FIB", write(fic.fibs)], [`FIC: ${own.crcErrors}`, write(fic.crc_errors)], [own.mscFrames, write(msc.frames)],
        [own.rsCorrected, write(msc.rs_corrected)], [own.rsUncorrected, write(msc.rs_uncorrected)], [own.auErrors, write(msc.au_crc_errors)],
        [own.underruns, write(errors.input_underruns)], [own.inputLosses, write(errors.input_losses)], [own.lateFrames, write(errors.late_frames)],
      ]} />
    </article>
  );
}

export function Dab({ language, text, client, transmitter }: { language: Language; text: Texts; client: Client; transmitter?: Transmitter }) {
  const own = BROADCAST_TEXT[language];
  const { channels, chain, old, problem } = useSnapshots<DabSnapshot, DabChain | (DabChain & { channel: number })[]>(useCallback(async () => {
    const { data } = await client.dab();
    return { data: { channels: data.channels, chain: data.chains ?? data.chain } };
  }, [client]));
  return (
    <section className="broadcast" data-testid="dab">
      <h1>{text.dab}</h1>
      <Intro language={language}>{own.dabIntro}</Intro>
      <Problem own={own} problem={problem} old={old} text={text} />
      {channels === null && problem === null && <p>{own.loading}</p>}
      {channels?.length === 0 && <p>{own.none}</p>}
      {Array.isArray(chain) ? chain.map((item) => (
        <div key={item.channel} data-multiplex={item.channel}>
          <h2>{fill(OUTPUTS_TEXT[language].multiplexN, item.channel)}</h2>
          <DabChainCard language={language} text={text} chain={item} old={old} />
        </div>
      )) : typeof chain === "object" && chain !== null && <DabChainCard language={language} text={text} chain={chain} old={old} />}
      <div className="channels">{channels?.map((snapshot) => <Ensemble key={snapshot.channel} language={language} transmitter={transmitter} own={own} text={text} snapshot={snapshot} old={old} />)}</div>
    </section>
  );
}
