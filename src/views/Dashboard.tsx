// =============================================================================
// SYNWAVE - src/views/Dashboard.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
import type { Client } from "../api/client";
import { label, type Language, type Texts } from "../i18n";
import { Glance } from "./Glance";
import { StatusPanel } from "./StatusPanel";
import { LevelsConsole } from "./LevelsConsole";
import { Hero } from "./Hero";
import type { Area } from "../i18n";
import { isFresh, shownReading, shownValue } from "../model";
import type { StudioState } from "../useStudio";
import { isReal, readingKey } from "../quantities";
import { metricFeature, useProfile } from "../profile";
import { QualityMark } from "./Marks";
import { VISUAL_TEXT } from "../visualText";
import { DashboardChains } from "./visual/DashboardChains";
import { Glyph } from "./visual/Glyph";
import { Simulated } from "./Simulated";

export function Dashboard({ language, text, client, state, now, onChanged, onOpen }: {
  language: Language;
  text: Texts;
  client: Client;
  state: StudioState;
  now: number;
  onChanged: () => void;
  /** Opens the area of a tile. */
  onOpen?: (area: Area) => void;
}) {
  const fresh = isFresh(state.systemAt, now) && !state.offline;
  const system = state.system;
  const has = useProfile();
  const readings = state.readings.filter((reading) => has(metricFeature(reading.metric_id)));
  const since = state.readingsAt === null ? Number.POSITIVE_INFINITY : now - state.readingsAt;
  return (
    <>
      <h1>{text.dashboard}</h1>
      <Hero language={language} text={text} state={state} fresh={fresh} now={now} onOpen={onOpen} />
      <DashboardChains language={language} text={text} client={client} transmitter={fresh ? system?.transmitter : undefined} />
      <LevelsConsole language={language} client={client} />
      <StatusPanel text={text} client={client} state={state} now={now} onChanged={onChanged} />
      {!fresh && <p role="alert" className="problem">{text.notFresh}</p>}
      <Glance language={language} text={text} readings={state.readings} since={state.offline ? Number.POSITIVE_INFINITY : since} />
      <dl className="facts">
        <div><dt>{text.health}</dt>
        <dd data-testid="health">{label(text, "health", fresh && system ? system.health : "UNKNOWN")}</dd></div>
        <div><dt>{text.generation}</dt>
        <dd>{system ? system.config_generation : "—"}</dd></div>
        <div className="wide"><dt>{text.blockers}</dt>
        <dd>
          {!fresh || !system ? "—" : system.transmitter.blockers.length === 0 ? text.noBlockers : (
            <ul className="codes">{system.transmitter.blockers.map((blocker) => <li key={blocker}>{label(text, "cond", blocker) !== blocker && `${label(text, "cond", blocker)} `}<code>{blocker}</code></li>)}</ul>
          )}
        </dd></div>
      </dl>
      <details className="fold all-readings" data-testid="all-readings">
      <summary><Glyph name="gauge" size={16} />{VISUAL_TEXT[language].allReadings} ({readings.length})</summary>
      <h2>{text.telemetry}</h2>
      <div className="telemetry">
      <table>
        <thead>
          <tr><th>{text.metric}</th><th>{text.value}</th><th>{text.quality}</th><th>{text.age}</th></tr>
        </thead>
        <tbody>
          {readings.map((reading) => {
            const shown = shownReading(reading, since);
            const value = shownValue(shown);
            return (
              <tr key={readingKey(reading)} data-quality={shown.quality}>
                <td><code>{readingKey(reading)}</code></td>
                <td className={shown.quality === "VALID" ? undefined : "old"}>{value === null ? "—" : `${value} ${reading.unit}`}<Simulated when={value !== null && !isReal(reading)} /></td>
                <td><QualityMark quality={shown.quality} text={label(text, "q", shown.quality)} /></td>
                <td>{shown.ageMs === null || !Number.isFinite(shown.ageMs) ? "—" : `${Math.round(shown.ageMs / 1000)} s`}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      </div>
      </details>
    </>
  );
}
