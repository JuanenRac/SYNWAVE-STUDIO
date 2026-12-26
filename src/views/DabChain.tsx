// =============================================================================
// SYNWAVE - src/views/DabChain.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The DAB chain service of the server computer, when the server reports it. Only
// a current answer writes figures; anything else is unknown. It only reads.
import type { DabChain } from "../api/types";
import { CHAIN_TEXT, type ChainTexts } from "../chainText";
import { dbfsOfSample } from "../dabAudio";
import type { Language, Texts } from "../i18n";
import { Mark } from "./Marks";
import { Facts, Level, MISSING } from "./snapshotParts";
import { NETWORK_TEXT } from "../networkText";
import { Intro } from "./visual/Intro";

const LINKS = ["ok", "stale", "unreadable", "invalid"] as const;

/** A value of the server as a text of this card; one this version does not know is a dash. */
const named = (own: ChainTexts, value: unknown) =>
  typeof value === "string" && Object.hasOwn(own, value) ? own[value as keyof ChainTexts] : MISSING;
const figure = (value: unknown) => (typeof value === "number" || (typeof value === "string" && value !== "") ? String(value) : MISSING);
const rows = <T,>(value: T[] | undefined): T[] => (Array.isArray(value) ? value.filter((item) => typeof item === "object" && item !== null) : []);

export function DabChainCard({ language, text, chain, old }: { language: Language; text: Texts; chain: DabChain; old: boolean }) {
  const own = CHAIN_TEXT[language];
  const net = NETWORK_TEXT[language];
  // Only an encoder that comes over ZeroMQ says its levels: without one there is no such column.
  const metered = (chain.subchannels ?? []).some((item) => typeof item.level_left === "number");
  const link = LINKS.includes(chain.link) ? chain.link : "invalid";
  const current = !old && link === "ok";
  // A dash unless the answer is current: nothing seen before stands in for it.
  const write = (value: unknown) => (current ? figure(value) : MISSING);
  const age = !old && typeof chain.age_ms === "number" ? `${(chain.age_ms / 1000).toFixed(1)} s` : MISSING;
  return (
    <article className="channel" data-testid="chain" data-link={old ? "old" : link}>
      <p className="row">
        <strong>{own.title}</strong>
        <span data-testid="simulated"><Mark shape="triangle" sign="!" tone="attention" text={text.simulatedReading} /></span>
      </p>
      <Intro language={language}>{own.intro}</Intro>
      <Facts name="chain" rows={[
        [own.link, own[`link_${old ? "old" : link}`]], [own.age, age], [own.state, current ? named(own, chain.state) : MISSING],
        [own.ensemble, write(chain.ensemble?.label)], [own.shortLabel, write(chain.ensemble?.short_label)], ["EId", write(chain.ensemble?.eid)],
        [own.frames, write(chain.frames)], [own.restarts, write(chain.restarts)], [own.stalls, write(chain.stalls)], [own.alarms, write(chain.alarms)],
        ...(typeof chain.multiplex_updates === "number" ? [[net.updates, write(chain.multiplex_updates)] as [string, string]] : []),
        ...(typeof chain.multiplex_refused === "string" ? [[net.refused, write(chain.multiplex_refused)] as [string, string]] : []),
      ]} />
      {current && (
        <div className="scroll">
          <table data-testid="chain-subchannels">
            <thead><tr><th>{own.subchannel}</th><th>{own.source}</th><th>kbit/s</th><th>{own.input}</th><th>{own.underruns}</th><th>{own.encoderFrames}</th>{metered && <th>{net.levels}</th>}</tr></thead>
            <tbody>
              {rows(chain.subchannels).map((item) => (
                <tr key={item.id}>
                  <td>{figure(item.id)}</td><td>{named(own, item.source)}</td><td>{figure(item.bitrate_kbps)}</td>
                  <td>{item.input_state === "disabled" ? net.disabled : named(own, item.input_state)}</td><td>{figure(item.underruns)}</td><td>{figure(item.encoder_frames)}</td>
                    {metered && <td>{typeof item.level_left === "number" ? (
                      <><Level value={dbfsOfSample(item.level_left)} written={`${dbfsOfSample(item.level_left)} dBFS`} name={`${net.levels} L ${item.id}`} />{" "}
                        <Level value={dbfsOfSample(item.level_right)} written={typeof item.level_right === "number" ? `${dbfsOfSample(item.level_right)} dBFS` : MISSING} name={`${net.levels} R ${item.id}`} /></>
                    ) : MISSING}</td>}
                </tr>
              ))}
            </tbody>
          </table>
          {rows(chain.destinations).length > 0 && (
            <table data-testid="chain-destinations">
              <caption>{net.reported}</caption>
              <thead><tr><th>#</th><th>{net.kind}</th><th>{net.enabled}</th><th>{net.packets}</th><th>{net.errors}</th><th>{net.connected}</th><th>{net.connections}</th><th>{net.discarded}</th></tr></thead>
              <tbody>
                {rows(chain.destinations).map((item) => (
                  <tr key={item.id}>
                    <td>{figure(item.id)}</td><td>{item.kind === "tcp" ? "TCP" : "UDP"}</td><td>{item.enabled ? net.yes : net.no}</td><td>{figure(item.packets)}</td><td>{figure(item.errors)}</td>
                    <td>{typeof item.connected === "boolean" ? (item.connected ? net.yes : net.no) : MISSING}</td><td>{figure(item.connections)}</td><td>{figure(item.discarded)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <table data-testid="chain-processes">
            <thead><tr><th>{own.program}</th><th>{own.state}</th><th>{own.restarts}</th><th>{own.stalls}</th><th>{own.lastExit}</th></tr></thead>
            <tbody>
              {rows(chain.processes).map((item) => (
                <tr key={item.name}>
                  <td>{figure(item.name)}</td><td>{named(own, item.state)}</td><td>{figure(item.restarts)}</td><td>{figure(item.stalls)}</td><td>{figure(item.last_exit)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </article>
  );
}
