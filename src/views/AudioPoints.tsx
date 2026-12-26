// =============================================================================
// SYNWAVE - src/views/AudioPoints.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The points of the audio path: levels at the input and the output, together or
// apart, and listening in this browser to one point at a time. The server holds
// the permissions; a point that is not measured from real sound is marked.
import { useEffect, useRef, useState } from "react";
import { isOutput, type AudioMeters, type AudioPointId, type AudioView } from "../api/audio";
import type { Client } from "../api/client";
import type { Identity } from "../api/types";
import { AUDIO_TEXT } from "../audioText";
import type { Language } from "../i18n";
import { LevelMeter } from "../instruments/LevelMeter";
import { may } from "../model";
import { play as playStream } from "../stationsAudio";
import { Icon } from "./Icon";
import { ViewSwitch, type Sides } from "./ViewSwitch";

const VIEW_MS = 5000;
export const POINT_METER_MS = 500;

export function AudioPoints({ language, client, me, play = playStream }: {
  language: Language; client: Client; me: Identity | null; play?: typeof playStream;
}) {
  const own = AUDIO_TEXT[language];
  const [view, setView] = useState<AudioView | null>(null);
  const [chosen, setChosen] = useState("");
  const [sides, setSides] = useState<Sides>("both");
  const [meters, setMeters] = useState<(AudioMeters & { seq: number }) | null>(null);
  const [playing, setPlaying] = useState("");
  const [failed, setFailed] = useState(false);
  const [version, setVersion] = useState(0);
  const sound = useRef<AbortController | null>(null);
  const source = view?.sources.find((one) => one.id === chosen) ?? view?.sources[0];
  const id = source?.id ?? "";

  const stop = () => {
    sound.current?.abort();
    sound.current = null;
    setPlaying("");
  };
  useEffect(() => () => sound.current?.abort(), []);

  useEffect(() => {
    let shown = true;
    const read = async () => {
      try {
        const { data } = await client.audio();
        if (shown) setView(data);
      } catch {
        // an older server has no points: the card stays hidden
      }
    };
    void read();
    const timer = setInterval(() => void read(), VIEW_MS);
    return () => { shown = false; clearInterval(timer); };
  }, [client, version]);

  useEffect(() => {
    setMeters(null);
    if (!id) return;
    let shown = true;
    let seq = 0;
    const read = async () => {
      try {
        const { data } = await client.audioMeters(id);
        if (shown) setMeters({ ...data, seq: ++seq });
      } catch {
        if (shown) setMeters(null);
      }
    };
    void read();
    const timer = setInterval(() => void read(), POINT_METER_MS);
    return () => { shown = false; clearInterval(timer); };
  }, [client, id]);

  if (!view || !source) return null;

  const listen = (point: AudioPointId) => {
    const key = `${source.id} ${point}`;
    const wasThis = playing === key;
    stop();
    if (wasThis) return;
    const controller = new AbortController();
    sound.current = controller;
    setPlaying(key);
    setFailed(false);
    void play((signal) => client.pointAudio(source.id, point, signal), controller.signal)
      .catch(() => { if (!controller.signal.aborted) setFailed(true); })
      .finally(() => { if (sound.current === controller) stop(); });
  };

  const allow = async (on: boolean) => {
    if (!on) stop();
    setFailed(false);
    try {
      await client.audioSettings(on);
    } catch {
      setFailed(true);
    }
    setVersion((old) => old + 1);
  };

  return (
    <section className="proc-box proc-points">
      <h2>{own.title}</h2>
      <div className="proc-points-bar">
        <label>{own.source}
          <select value={source.id} onChange={(event) => { stop(); setChosen(event.target.value); }}>
            {view.sources.map((one) => <option key={one.id} value={one.id}>{one.name}</option>)}
          </select>
        </label>
        <ViewSwitch value={sides} own={own} onChange={setSides} />
        {may(me, "configure") && (
          <label className="proc-allow">
            <input type="checkbox" role="switch" checked={view.listen} onChange={(event) => void allow(event.target.checked)} />
            {own.listening}
          </label>
        )}
      </div>
      {!view.listen && <p className="hint">{own.off}</p>}
      {failed && <p role="alert">{own.failed}</p>}
      <div className="proc-meters">
        {source.points.filter((one) => sides === "both" || (sides === "output") === isOutput(one.point)).map((one) => {
          const name = own.points[one.point];
          const levels = meters?.source === source.id ? meters.points.find((level) => level.point === one.point) : undefined;
          const on = playing === `${source.id} ${one.point}`;
          return (
            <div className="proc-io" key={one.point} data-point={one.point}>
              <header>
                <button type="button" className="icon-button" aria-pressed={on} aria-label={`${on ? own.stop : own.listen}: ${name}`} title={`${on ? own.stop : own.listen}: ${name}`}
                  disabled={!view.listen} onClick={() => listen(one.point)}>
                  <Icon name={on ? "stop" : "listen"} />
                </button>
                <h3>{name}</h3>
                {one.simulated && <span className="proc-simulated" role="img" aria-label={own.simulated} title={own.simulated}>&#9888;</span>}
              </header>
              <LevelMeter stamp={meters?.seq ?? 0} intervalMs={POINT_METER_MS} simulated={one.simulated}
                channels={[0, 1].map((index) => ({ name: `${name} ${index === 0 ? "L" : "R"}`, short: index === 0 ? "L" : "R",
                  peak: levels?.peak_dbfs?.[index] ?? null, rms: levels?.rms_dbfs?.[index] ?? null, clip: (levels?.peak_dbfs?.[index] ?? -99) >= 0 }))} />
            </div>
          );
        })}
      </div>
    </section>
  );
}
