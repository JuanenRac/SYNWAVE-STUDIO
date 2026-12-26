// =============================================================================
// SYNWAVE - src/views/LiveSpectrum.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The live spectrum and waterfall of the RF analyzer: zoom and drag, two
// markers and their difference, pause, max hold and average, band labels and
// export to PNG or CSV. It only shows what the server passed on.
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import type { AnalyzerDocument } from "../api/types";
import { SPECTRUM_TEXT } from "../spectrumText";
import type { Language } from "../i18n";
import { average, binAt, csv, frequencyAt, FULL, maxHold, merge, pan, shareOf, spanOf, written, zoom, type Axis, type Frame, type View } from "../spectrumMath";
import { Mark } from "./Marks";
import { MISSING } from "./snapshotParts";
import { draw, layout, type Scene } from "./spectrumCanvas";
import { Simulated } from "./Simulated";

const TOPS = [0, -10, -20, -30, -40, -50];
const RANGES = [40, 60, 80, 100, 120];
/** 0 is the average the analyzer itself holds since its tuning last changed. */
const DEPTHS = [4, 8, 16, 32, 0];
const HEIGHT = 520;

const object = (value: unknown): AnalyzerDocument => (typeof value === "object" && value !== null && !Array.isArray(value) ? (value as AnalyzerDocument) : {});
const number = (value: unknown): number | null => (typeof value === "number" && Number.isFinite(value) ? value : null);
const origin = (value: unknown): boolean | null => (typeof value === "boolean" ? value : null);
const levelsOf = (value: unknown): number[] | null => (Array.isArray(value) && value.length > 1 && value.every((item) => number(item) !== null) ? (value as number[]) : null);

interface Measured {
  axis: Axis;
  /** A different tuning, size or origin starts a new history. */
  key: string;
  frames: Frame[];
  max: number[] | null;
  mean: number[] | null;
}

/** The documents of the analyzer as frames; null when there is no spectrum to draw. */
export function measured(spectrum: AnalyzerDocument, waterfall: AnalyzerDocument): Measured | null {
  const document = object(spectrum.spectrum);
  const levels = levelsOf(document.levels);
  const first = number(document.first_offset_hz);
  const bin = number(document.bin_hz);
  if (levels === null || first === null || bin === null || bin <= 0) return null;
  const centre = number(document.center_hz);
  const simulated = origin(spectrum.simulated);
  const sequence = number(spectrum.sequence) ?? 0;
  const rows = (Array.isArray(waterfall.rows) ? waterfall.rows : []).map(object).flatMap((row) => {
    const found = levelsOf(row.levels);
    const at = number(row.sequence);
    const same = found !== null && found.length === levels.length && (row.center_hz === undefined || number(row.center_hz) === centre);
    return same ? [{ sequence: at, levels: found, simulated: row.simulated === undefined ? simulated : origin(row.simulated) }] : [];
  });
  // Rows without a number are taken as the blocks right before the last one.
  const frames = rows.map((row, index) => ({ ...row, sequence: row.sequence ?? sequence - (rows.length - 1 - index) }));
  if ((frames.at(-1)?.sequence ?? -1) < sequence) frames.push({ sequence, levels, simulated });
  const whole = (value: unknown) => {
    const found = levelsOf(value);
    return found !== null && found.length === levels.length ? found : null;
  };
  return {
    axis: { first: (centre ?? 0) + first, step: bin, bins: levels.length, absolute: centre !== null },
    key: `${centre}|${first}|${bin}|${levels.length}|${simulated}`,
    frames,
    max: whole(document.max_hold),
    mean: whole(document.average),
  };
}

function save(name: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

const themed = (element: Element) => {
  const style = getComputedStyle(element);
  return (token: string) => style.getPropertyValue(token).trim() || "#808080";
};

export function LiveSpectrum({ language, spectrum, waterfall }: { language: Language; spectrum: AnalyzerDocument; waterfall: AnalyzerDocument }) {
  const own = SPECTRUM_TEXT[language];
  const [shown, setShown] = useState<(Measured & { frames: Frame[] }) | null>(null);
  const [paused, setPaused] = useState(false);
  /** Frames up to this number are left out of max hold and average, and so is what the analyzer had gathered. */
  const [since, setSince] = useState<number | null>(null);
  const [view, setView] = useState<View>(FULL);
  const [markers, setMarkers] = useState<(number | null)[]>([null, null]);
  const [next, setNext] = useState(0);
  const [cursor, setCursor] = useState<number | null>(null);
  const [showMax, setShowMax] = useState(true);
  const [showMean, setShowMean] = useState(true);
  const [bands, setBands] = useState(true);
  const [depth, setDepth] = useState(8);
  const [top, setTop] = useState(0);
  const [range, setRange] = useState(100);
  const [width, setWidth] = useState(1000);
  const canvas = useRef<HTMLCanvasElement>(null);
  const pointers = useRef(new Map<number, number>());
  const dragged = useRef(0);

  useEffect(() => {
    if (paused) return;
    const now = measured(spectrum, waterfall);
    setShown((old) => {
      if (now === null) return null;
      const same = old !== null && old.key === now.key;
      return { ...now, frames: merge(same ? old.frames : [], now.frames) };
    });
  }, [spectrum, waterfall, paused]);

  // A new tuning: what was looked at and left out no longer means anything.
  const key = shown?.key;
  useEffect(() => {
    setView(FULL);
    setSince(null);
    setCursor(null);
  }, [key]);

  const present = shown !== null;
  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    const measure = () => setWidth(Math.max(280, Math.round(element.clientWidth) || 1000));
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [present]);

  const axis = shown?.axis;
  const latest = shown?.frames.at(-1);
  const counted = shown === null ? [] : since === null ? shown.frames : shown.frames.filter((frame) => frame.sequence > since);
  const max = shown === null ? null : maxHold(counted, since === null ? shown.max : null);
  const mean = shown === null ? null : depth === 0 && since === null && shown.mean !== null ? shown.mean : average(counted, depth === 0 ? counted.length : depth);
  const stamp = shown === null ? null : shown.frames.some((frame) => frame.simulated === true) ? own.simulated
    : shown.frames.some((frame) => frame.simulated !== false) ? own.unknownOrigin : null;

  const scene = (): Scene | null => shown === null ? null : {
    axis: shown.axis, view, top, range, frames: shown.frames, bands, stamp, title: `SYNWAVE · ${own.relative}`,
    max: showMax ? max : null, mean: showMean ? mean : null, cursor,
    markers: markers.flatMap((hz, index) => (hz === null ? [] : [{ name: `M${index + 1}`, hz }])),
  };

  // On the page the corner notice says it; the saved picture, which leaves the page, keeps the words on it.
  const synthetic = stamp !== null && stamp === own.simulated;

  useEffect(() => {
    const element = canvas.current;
    const context = element?.getContext("2d");
    const now = scene();
    if (!element || !context || now === null) return;
    const ratio = window.devicePixelRatio || 1;
    element.width = Math.round(width * ratio);
    element.height = Math.round(HEIGHT * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    draw(context, width, HEIGHT, synthetic ? { ...now, stamp: null } : now, themed(element));
  });

  /** The share of the plot, from 0 to 1, under a point of the window. */
  const shareUnder = (clientX: number) => {
    const bounds = canvas.current!.getBoundingClientRect();
    const box = layout(width, HEIGHT);
    const scale = bounds.width > 0 ? width / bounds.width : 1;
    return Math.min(1, Math.max(0, ((clientX - bounds.left) * scale - box.left) / box.plotWidth));
  };
  const nearest = useCallback((hz: number, of: Axis) => of.first + of.step * (binAt(of, hz) ?? Math.round((hz - of.first) / of.step)), []);

  const place = (hz: number) => {
    if (!axis) return;
    const at = nearest(hz, axis);
    setMarkers((old) => old.map((value, index) => (index === next ? at : value)));
    setNext((old) => (old + 1) % 2);
  };
  const closer = (factor: number, anchor = 0.5) => axis && setView((old) => zoom(old, factor, anchor, axis.bins));

  // The wheel zooms around what is under it; the page must not scroll meanwhile, so the listener cannot be passive.
  const bins = axis?.bins;
  useEffect(() => {
    const element = canvas.current;
    if (!element || bins === undefined) return;
    const wheel = (event: WheelEvent) => {
      event.preventDefault();
      const anchor = shareUnder(event.clientX);
      setView((old) => zoom(old, event.deltaY < 0 ? 1.25 : 0.8, anchor, bins));
    };
    element.addEventListener("wheel", wheel, { passive: false });
    return () => element.removeEventListener("wheel", wheel);
  });

  const down = (event: PointerEvent<HTMLCanvasElement>) => {
    if (pointers.current.size === 0) dragged.current = 0;
    pointers.current.set(event.pointerId, event.clientX);
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };
  const move = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!axis) return;
    const before = pointers.current.get(event.pointerId);
    if (before === undefined) {
      setCursor(nearest(frequencyAt(axis, view, shareUnder(event.clientX)), axis));
      return;
    }
    const pixels = layout(width, HEIGHT).plotWidth;
    const other = [...pointers.current].find(([id]) => id !== event.pointerId)?.[1];
    pointers.current.set(event.pointerId, event.clientX);
    dragged.current += Math.abs(event.clientX - before);
    if (other === undefined) setView((old) => pan(old, -(event.clientX - before) / pixels));
    else if (Math.abs(before - other) > 1) {
      // Two fingers: the distance between them is the zoom.
      dragged.current += 10;
      closer(Math.abs(event.clientX - other) / Math.abs(before - other), shareUnder((event.clientX + other) / 2));
    }
  };
  const up = (event: PointerEvent<HTMLCanvasElement>) => {
    const known = pointers.current.delete(event.pointerId);
    if (known && axis && dragged.current < 5 && pointers.current.size === 0 && event.type === "pointerup") place(frequencyAt(axis, view, shareUnder(event.clientX)));
  };

  const keys = (event: KeyboardEvent<HTMLCanvasElement>) => {
    if (!axis) return;
    const sideways = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
    const at = cursor ?? frequencyAt(axis, view, 0.5);
    if (sideways !== 0 && event.shiftKey) setView((old) => pan(old, sideways * 0.1));
    else if (sideways !== 0) {
      const moved = Math.min(axis.first + spanOf(axis), Math.max(axis.first, at + sideways * Math.max(axis.step, (spanOf(axis) * (view.to - view.from)) / 200)));
      setCursor(nearest(moved, axis));
    } else if (event.key === "+") closer(2, Math.min(1, Math.max(0, shareOf(axis, view, at))));
    else if (event.key === "-") closer(0.5);
    else if (event.key === "0") setView(FULL);
    else if (event.key === "Enter") place(at);
    else return;
    event.preventDefault();
  };

  const toPeak = () => {
    if (!axis || !latest) return;
    let best: number | null = null;
    latest.levels.forEach((level, index) => {
      const share = shareOf(axis, view, axis.first + index * axis.step);
      if (share >= 0 && share <= 1 && (best === null || level > latest.levels[best]!)) best = index;
    });
    if (best !== null) place(axis.first + best * axis.step);
  };

  const exportCsv = () => {
    if (!axis || !latest) return;
    save("synwave-spectrum.csv", new Blob([csv(axis, latest.levels, max, mean, latest.simulated)], { type: "text/csv" }));
  };
  const exportPng = () => {
    const now = scene();
    const element = canvas.current;
    if (!now || !element) return;
    const picture = document.createElement("canvas");
    picture.width = 1600;
    picture.height = 900;
    const context = picture.getContext("2d");
    if (!context) return;
    draw(context, 1600, 900, { ...now, cursor: null }, themed(element));
    picture.toBlob((blob) => blob && save("synwave-spectrum.png", blob), "image/png");
  };

  if (shown === null || !axis || !latest) {
    return (
      <>
        <h2>{own.title}</h2>
        <p className="hint">{own.title}: {MISSING}</p>
      </>
    );
  }

  const level = (values: number[] | null, hz: number) => {
    const bin = binAt(axis, hz);
    return values === null || bin === null ? null : values[bin]!;
  };
  const dbfs = (value: number | null) => (value === null ? MISSING : `${value.toFixed(1)} dBFS`);
  const [first, second] = markers;
  const delta = () => {
    if (first === null || first === undefined || second === null || second === undefined) return null;
    const a = level(latest.levels, first);
    const b = level(latest.levels, second);
    const hz = second - first;
    return (
      <tr data-marker="delta">
        <th scope="row">Δ (M2 − M1)</th>
        <td>{`${(hz / 1000).toFixed(1)} kHz`}</td>
        <td>{a === null || b === null ? MISSING : `${(b - a).toFixed(1)} dB`}</td>
        <td>{MISSING}</td>
      </tr>
    );
  };
  const check = (name: string, value: boolean, set: (value: boolean) => void, label: string) => (
    <label><input type="checkbox" name={name} checked={value} onChange={(event) => set(event.target.checked)} /> {label}</label>
  );
  const choose = (name: string, value: number, set: (value: number) => void, options: number[], label: string, write: (option: number) => string) => (
    <label>{label}
      <select name={name} value={value} onChange={(event) => set(Number(event.target.value))}>
        {options.map((option) => <option key={option} value={option}>{write(option)}</option>)}
      </select>
    </label>
  );

  return (
    <section className="live-spectrum" data-testid="live-spectrum" data-paused={paused} data-from={view.from.toFixed(4)} data-to={view.to.toFixed(4)}>
      <h2>{own.title}</h2>
      <Simulated when={synthetic} />
      {stamp !== null && !synthetic && <p data-testid="live-origin"><Mark shape="triangle" sign="!" tone="attention" text={stamp} /></p>}
      <div className="live-bar">
        <button type="button" data-action="pause" data-icon={paused ? "play" : "pause"} aria-pressed={paused} onClick={() => setPaused((old) => !old)}>{paused ? own.resume : own.pause}</button>
        <button type="button" data-action="zoom-in" onClick={() => closer(2)}>{own.zoomIn}</button>
        <button type="button" data-action="zoom-out" onClick={() => closer(0.5)}>{own.zoomOut}</button>
        <button type="button" data-action="zoom-full" onClick={() => setView(FULL)}>{own.fullSpan}</button>
        <button type="button" data-action="reset-traces" onClick={() => setSince(latest.sequence)}>{own.reset}</button>
        <button type="button" data-action="export-png" onClick={exportPng}>{own.exportPng}</button>
        <button type="button" data-action="export-csv" onClick={exportCsv}>{own.exportCsv}</button>
      </div>
      <div className="live-bar">
        {check("max-hold", showMax, setShowMax, own.maxHold)}
        {check("average", showMean, setShowMean, own.average)}
        {check("bands", bands, setBands, own.bands)}
        {choose("depth", depth, setDepth, DEPTHS, own.averageOf, (option) => (option === 0 ? own.sinceTuning : String(option)))}
        {choose("top", top, setTop, TOPS, own.topLevel, (option) => `${option} dBFS`)}
        {choose("range", range, setRange, RANGES, own.range, (option) => `${option} dB`)}
      </div>
      {paused && <p data-testid="live-paused"><Mark shape="square" sign="–" tone="attention" text={own.paused} /></p>}
      <canvas ref={canvas} tabIndex={0} role="img" aria-label={`${own.title}. ${own.keys}`} data-rows={shown.frames.length} style={{ height: HEIGHT }}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={() => setCursor(null)} onKeyDown={keys} />
      <p className="live-legend">
        <span data-legend="latest">━ {own.latest}</span>
        {showMax && <span data-legend="max">╍ {own.maxHold}</span>}
        {showMean && <span data-legend="average">┄ {own.average}</span>}
        <span data-testid="live-cursor">{own.cursor}: {cursor === null ? MISSING : `${written(axis, cursor)} · ${dbfs(level(latest.levels, cursor))}`}</span>
      </p>
      <p className="hint">{own.hint}</p>
      <div className="live-bar" role="group" aria-label={own.markers}>
        <span>{own.nextSets}</span>
        {[0, 1].map((index) => (
          <label key={index}><input type="radio" name="next-marker" checked={next === index} onChange={() => setNext(index)} /> M{index + 1}</label>
        ))}
        <button type="button" data-action="marker-peak" onClick={toPeak}>{own.toPeak}</button>
        <button type="button" data-action="marker-clear" onClick={() => { setMarkers([null, null]); setNext(0); }}>{own.clearMarkers}</button>
      </div>
      <div className="scroll">
        <table data-testid="live-markers">
          <thead><tr><th>{own.markers}</th><th>{own.frequency}</th><th>{own.level}</th><th>{own.maxHold}</th></tr></thead>
          <tbody>
            {markers.map((hz, index) => (
              <tr key={index} data-marker={index + 1}>
                <th scope="row">M{index + 1}</th>
                <td>{hz === null ? MISSING : written(axis, hz)}</td>
                <td>{dbfs(hz === null ? null : level(latest.levels, hz))}</td>
                <td>{dbfs(hz === null ? null : level(max, hz))}</td>
              </tr>
            ))}
            {delta()}
          </tbody>
        </table>
      </div>
    </section>
  );
}
