// =============================================================================
// SYNWAVE - src/views/Equipment.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// A panel of readings: one card for each quantity and instance, with its value,
// its quality, its origin, a meter against the limits and the graph of this session.
// It only reads.
import { useCallback, useEffect, useState } from "react";
import { ApiFailure, type Client } from "../api/client";
import type { QuantityCatalog, QuantitySpec, Reading } from "../api/types";
import { label, type Language, type Texts } from "../i18n";
import { shownReading, shownValue } from "../model";
import { PANEL_TEXT, type PanelTexts } from "../panelText";
import { inGroups, isReal, levelOf, readingKey, scaleOf, unitText, type Trend } from "../quantities";
import type { StudioState } from "../useStudio";
import { History } from "./History";
import { ServiceLoads } from "./ServiceLoads";
import { Mark, QualityMark } from "./Marks";
import { Intro } from "./visual/Intro";
import { Glyph, type GlyphName } from "./visual/Glyph";

const fill = (template: string, ...values: (string | number)[]) =>
  values.reduce<string>((done, value, index) => done.replace(`{${index}}`, String(value)), template);

/** The graph of one quantity: a gap where there was no good value. Its figures are also written under it. */
function Sparkline({ points, label: name }: { points: (number | null)[]; label: string }) {
  const known = points.filter((point): point is number => point !== null);
  const low = Math.min(...known);
  const span = Math.max(...known) - low || 1;
  const x = (index: number) => (points.length < 2 ? 0 : (index / (points.length - 1)) * 100);
  const y = (value: number) => 28 - ((value - low) / span) * 26;
  const runs: string[][] = [[]];
  points.forEach((point, index) => {
    if (point === null) runs.push([]);
    else runs.at(-1)!.push(`${x(index).toFixed(2)},${y(point).toFixed(2)}`);
  });
  return (
    <svg className="trend" viewBox="0 0 100 30" preserveAspectRatio="none" role="img" aria-label={name}>
      <title>{name}</title>
      {runs.filter((run) => run.length > 0).map((run, index) => (
        run.length === 1
          ? <circle key={index} cx={run[0]!.split(",")[0]} cy={run[0]!.split(",")[1]} r="1" />
          : <polyline key={index} points={run.join(" ")} />
      ))}
    </svg>
  );
}

/** The drawing of a quantity, by the part of the unit it belongs to. */
const glyphOf = (id: string): GlyphName =>
  (id.includes("temperature") || id.startsWith("thermal") ? "temperature" : id.startsWith("fan") ? "fan" : id.startsWith("pa.") ? "transmitter" : "power");

/** The name of a quantity and, when there are several, which one. */
function instanceName(own: PanelTexts, spec: QuantitySpec, reading: Reading, language: Language): string {
  const name = spec.names[language] ?? spec.names.en ?? spec.id;
  const dimension = spec.instance?.dimension;
  if (reading.instance === undefined || dimension === undefined) return name;
  const words = own as Record<string, string>;
  return `${name} · ${fill(words[dimension] ?? "{0}", words[`${dimension}_${reading.instance}`] ?? reading.instance)}`;
}

function Card({ own, text, language, spec, reading, since, points }: {
  own: PanelTexts;
  text: Texts;
  language: Language;
  spec: QuantitySpec;
  reading: Reading;
  since: number;
  points: (number | null)[];
}) {
  const shown = shownReading(reading, since);
  const written = shownValue(shown);
  const number = written !== null && typeof reading.value === "number" ? reading.value : null;
  const name = instanceName(own, spec, reading, language);
  const known = points.filter((point): point is number => point !== null);
  const level = number !== null && shown.quality === "VALID" ? levelOf(spec, number) : null;
  const scale = number === null || spec.type !== "number" ? null : scaleOf(spec, [...known, number]);
  const round = (value: number) => value.toFixed(spec.decimals ?? 1);
  const value = written === null ? "—"
    : spec.type === "flag" ? (number === 1 ? own.yes : number === 0 ? own.no : written)
      : spec.type === "enum" ? (spec.id === "supply.load_shed"
        ? (own as Record<string, string>)[`load_${spec.values?.[written]}`] ?? spec.values?.[written] ?? written
        : spec.values?.[written] ?? written)
        : `${written} ${unitText(reading.unit)}`;
  return (
    <div className="card" data-key={readingKey(reading)} data-quality={shown.quality} data-level={level ?? undefined}
      data-old={shown.quality === "STALE" || undefined}>
      <span className="kind"><Glyph name={glyphOf(spec.id)} />{name}</span>
      <strong data-testid="value">{value}</strong>
      <span><QualityMark quality={shown.quality} text={label(text, "q", shown.quality)} /></span>
      {!isReal(reading) && <span data-testid="simulated"><Mark shape="triangle" sign="!" tone="attention" text={text.simulatedReading} /></span>}
      {level !== null && (
        <span data-testid="level">
          <Mark shape={level.endsWith("alarm") ? "octagon" : "diamond"} sign="!" tone={level.endsWith("alarm") ? "alarm" : "attention"} text={own[level]} />
        </span>
      )}
      {scale !== null && (
        <>
          <meter min={scale.min} max={scale.max} value={number!} aria-label={name} />
          <span className="scale"><span>{scale.min}</span><span>{scale.max} {unitText(reading.unit)}</span></span>
        </>
      )}
      {spec.type === "number" && (known.length > 1 ? (
        <>
          <Sparkline points={points} label={name} />
          <small>{fill(own.trend, round(Math.min(...known)), round(Math.max(...known)))}</small>
        </>
      ) : <small className="hint">{own.noTrend}</small>)}
    </div>
  );
}

export function Equipment({ language, text, client, state, now, trend, title, groups }: {
  language: Language;
  text: Texts;
  client: Client;
  state: StudioState;
  now: number;
  trend: Trend;
  title: string;
  groups: readonly string[];
}) {
  const own = PANEL_TEXT[language];
  const [catalog, setCatalog] = useState<QuantityCatalog | null>(null);
  const [problem, setProblem] = useState<"tooOld" | "failed" | null>(null);
  const read = useCallback(async () => {
    setProblem(null);
    try {
      const { data } = await client.quantityCatalog();
      if (!Array.isArray(data.quantities)) throw new ApiFailure("INTERNAL_FAULT");
      setCatalog(data);
    } catch (failure) {
      setProblem(failure instanceof ApiFailure && failure.code === "NOT_FOUND" ? "tooOld" : "failed");
    }
  }, [client]);
  useEffect(() => {
    void read();
  }, [read]);

  const since = state.readingsAt === null || state.offline ? Number.POSITIVE_INFINITY : now - state.readingsAt;
  const shown = catalog === null ? [] : groups.map((group) => ({ group, entries: inGroups(catalog, state.readings, group) }))
    .filter(({ entries }) => entries.length > 0);
  return (
    <section className="equipment">
      <h1>{title}</h1>
      <Intro language={language}>{own.intro} {own.limits}</Intro>
      {catalog === null && problem === null && <p>{own.loading}</p>}
      {problem !== null && (
        <p role="alert" className="problem">{own[problem]} <button type="button" data-action="retry" onClick={() => void read()}>{own.retry}</button></p>
      )}
      {state.offline && <p role="alert" className="problem">{text.notFresh}</p>}
      {catalog !== null && shown.length === 0 && <p>{own.none}</p>}
      {shown.map(({ group, entries }) => (
        <div key={group} data-group={group}>
          <h2>{catalog!.groups[group]?.[language] ?? group}</h2>
          <div className="status-cards">
            {entries.flatMap(({ spec, readings }) => readings.map((reading) => (
              <Card key={readingKey(reading)} own={own} text={text} language={language} spec={spec} reading={reading} since={since}
                points={trend.get(readingKey(reading)) ?? []} />
            )))}
          </div>
        </div>
      ))}
      {groups.includes("supply") && <ServiceLoads language={language} text={text} client={client} offline={state.offline} />}
      {shown.length > 0 && (
        <History language={language} text={text} client={client} choices={shown.flatMap(({ entries }) => entries.flatMap(({ spec, readings }) => (
          spec.type !== "number" ? [] : readings.map((reading) => ({
            key: readingKey(reading), metric: spec.id, instance: reading.instance,
            name: instanceName(own, spec, reading, language),
          })))))} />
      )}
    </section>
  );
}
