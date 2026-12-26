// =============================================================================
// SYNWAVE - src/views/Recorder.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The recorder of what goes on the air (status, files and marks over time, a
// copy of a period) and the captures of the black box. The server holds the
// permissions; nothing here reaches the transmitter.
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { ApiFailure, type Client } from "../api/client";
import { STREAMS, type BlackBoxView, type RecorderMark, type RecorderView, type Segment } from "../api/equipment";
import type { Identity } from "../api/types";
import { EQUIPMENT_TEXT, type EquipmentTexts } from "../equipmentText";
import { label, type Language, type Texts } from "../i18n";
import { may } from "../model";
import { Mark } from "./Marks";
import { Glyph } from "./visual/Glyph";
import { Intro } from "./visual/Intro";
import { Panel } from "./visual/Panel";
import { Tile, Tiles } from "./visual/Tile";
import { Simulated } from "./Simulated";

export const RECORDER_POLL_MS = 5000;
const PERIODS = [["h1", 1], ["h6", 6], ["h24", 24], ["d7", 168]] as const;

export function bytesText(value: number | null): string {
  if (value === null) return "—";
  if (value < 1024) return `${value} B`;
  const units = ["KiB", "MiB", "GiB", "TiB"];
  let size = value / 1024;
  let unit = 0;
  while (size >= 1024 && unit < units.length - 1) {
    size /= 1024;
    unit += 1;
  }
  return `${size.toFixed(size < 10 ? 1 : 0)} ${units[unit]}`;
}

/** The words of a refusal of these routes: the reason of the server, or the code. */
function why(own: EquipmentTexts, text: Texts, failure: unknown): string {
  if (!(failure instanceof ApiFailure)) return text.err_INTERNAL_FAULT;
  const detail = typeof failure.details.detail === "string" ? ` (${failure.details.detail})` : "";
  if (failure.details.reason === "feature_off") return own.off;
  if (failure.details.reason === "not_answering") return own.unreachable;
  return `${own.refused}: ${label(text, "err", failure.code)}${detail}`;
}

function save(data: Blob, name: string) {
  const url = URL.createObjectURL(data);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

/** A bar for each file and a flag for each mark, on one time axis; a file still open reaches the end. */
function Timeline({ items, marks, from, to, chosen, onChoose, name }: {
  items: Segment[]; marks: RecorderMark[]; from: number; to: number; chosen: string | null; onChoose: (file: string) => void; name: string;
}) {
  const x = (time: number) => Math.min(100, Math.max(0, ((time - from) / Math.max(1, to - from)) * 100));
  const rows = STREAMS.filter((stream) => items.some((item) => item.stream === stream));
  const height = Math.max(1, rows.length) * 8 + 4;
  return (
    <figure className="timeline">
      <svg viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" role="img" aria-label={name}>
        <title>{name}</title>
        {rows.map((stream, row) => <line key={stream} className="timeline-axis" x1="0" x2="100" y1={row * 8 + 7} y2={row * 8 + 7} />)}
        {items.map((item) => (
          <rect key={item.file} data-file={item.file} data-chosen={chosen === item.file || undefined} data-marked={item.marked || undefined}
            x={x(item.start_ms)} y={rows.indexOf(item.stream as "audio") * 8 + 1} height="6"
            width={Math.max(0.6, x(item.end_ms ?? to) - x(item.start_ms))} onClick={() => onChoose(item.file)} />
        ))}
        {marks.map((mark) => <line key={`${mark.t_ms}-${mark.text}`} className="timeline-mark" x1={x(mark.t_ms)} x2={x(mark.t_ms)} y1="0" y2={height} />)}
      </svg>
      <figcaption>
        {rows.map((stream) => <code key={stream}>{stream}</code>)}
      </figcaption>
    </figure>
  );
}

function Files({ own, language, text, client, view, me }: { own: EquipmentTexts; language: Language; text: Texts; client: Client; view: RecorderView; me: Identity | null }) {
  const [hours, setHours] = useState(6);
  const [stream, setStream] = useState("");
  const [span, setSpan] = useState<{ from: number; to: number } | null>(null);
  const [items, setItems] = useState<Segment[]>([]);
  const [marks, setMarks] = useState<RecorderMark[]>([]);
  const [next, setNext] = useState<number | null>(null);
  const [chosen, setChosen] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [copy, setCopy] = useState<{ name: string; from: number; to: number } | null>(null);
  const [busy, setBusy] = useState(false);

  const read = useCallback(async () => {
    const to = Date.now();
    const from = to - hours * 3_600_000;
    try {
      const [files, flags] = await Promise.all([client.recorderList(from, to, stream), client.recorderMarks(from, to)]);
      if (!Array.isArray(files.data.items) || !Array.isArray(flags.data.items)) throw new ApiFailure("INTERNAL_FAULT");
      setSpan({ from, to });
      setItems(files.data.items);
      setNext(files.data.next_from_ms);
      setMarks(flags.data.items);
      setError(null);
    } catch (failure) {
      setError(why(own, text, failure));
    }
  }, [client, hours, stream, own, text]);
  useEffect(() => {
    void read();
  }, [read]);

  const run = async (order: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    setNote(null);
    try {
      await order();
    } catch (failure) {
      setError(why(own, text, failure));
    }
    setBusy(false);
  };
  const more = () => run(async () => {
    const { data } = await client.recorderList(next!, span!.to, stream);
    setItems((old) => [...old, ...data.items.filter((item) => !old.some((seen) => seen.file === item.file))]);
    setNext(data.next_from_ms);
  });

  const when = (time: number) => new Date(time).toLocaleString(language);
  const selected = items.find((item) => item.file === chosen) ?? null;
  const mayFetch = may(me, "configure") || may(me, "administer") || may(me, "audit");
  const mayExport = may(me, "configure") || may(me, "administer");

  return (
    <>
      <Panel name="files" title={own.files} glyph="file" badge={<span className="count">{items.length}</span>}>
        <div className="row">
          <label>{own.period}
            <select name="recorder-period" value={hours} onChange={(event) => setHours(Number(event.target.value))}>
              {PERIODS.map(([key, value]) => <option key={key} value={value}>{own[key]}</option>)}
            </select>
          </label>
          <label>{own.stream}
            <select name="recorder-stream" value={stream} onChange={(event) => setStream(event.target.value)}>
              <option value="">{own.all}</option>
              {STREAMS.map((id) => <option key={id} value={id}>{id}</option>)}
            </select>
          </label>
          <button type="button" data-action="recorder-refresh" onClick={() => void read()}>{own.refresh}</button>
        </div>
        {error !== null && <p role="alert" className="problem">{error}</p>}
        {span !== null && items.length === 0 && <p data-testid="no-files">{own.noFiles}</p>}
        {span !== null && (items.length > 0 || marks.length > 0) && (
          <Timeline items={items} marks={marks} from={span.from} to={span.to} chosen={chosen} onChoose={setChosen} name={own.timelineName} />
        )}
        {items.length > 0 && (
          <ul className="file-chips" data-testid="files">
            {items.map((item) => (
              <li key={item.file}>
                <button type="button" data-file={item.file} aria-pressed={chosen === item.file} onClick={() => setChosen(chosen === item.file ? null : item.file)}>
                  <Glyph name={item.stream === "audio" ? "source" : "multiplex"} size={16} />
                  <time>{new Date(item.start_ms).toLocaleTimeString(language)}</time>
                  <code>{item.stream}</code>
                  {item.marked && <Glyph name="flag" size={14} />}
                </button>
              </li>
            ))}
          </ul>
        )}
        {next !== null && span !== null && <button type="button" data-action="more" disabled={busy} onClick={() => void more()}>{own.more}</button>}
        {selected !== null && (
          <div className="file-detail" data-testid="file-detail">
            <dl className="facts">
              <div><dt>{own.from}</dt><dd>{when(selected.start_ms)}</dd></div>
              <div><dt>{own.to}</dt><dd>{selected.end_ms === null ? "—" : when(selected.end_ms)}</dd></div>
              <div><dt>{own.size}</dt><dd>{bytesText(selected.bytes)}</dd></div>
              <div><dt>{own.complete}</dt><dd>{selected.complete ? own.yes : own.no}</dd></div>
              <div><dt>{own.marked}</dt><dd>{selected.marked ? own.yes : own.no}</dd></div>
            </dl>
            <p><code>{selected.file}</code></p>
            {!view.downloads ? <p className="hint">{own.noDownload}</p> : mayFetch && (
              <button type="button" data-action="download" disabled={busy}
                onClick={() => void run(async () => save(await client.recorderFile(selected.file), selected.file.slice(selected.file.lastIndexOf("/") + 1)))}>
                <Glyph name="download" size={16} /> {own.download}
              </button>
            )}
          </div>
        )}
      </Panel>

      <Panel name="marks" title={own.marks} glyph="flag" badge={<span className="count">{marks.length}</span>}>
        {marks.length === 0 ? <p>{own.noMarks}</p> : (
          <ul className="mark-list" data-testid="marks">
            {marks.map((mark) => (
              <li key={`${mark.t_ms}-${mark.text}`}><Glyph name="flag" size={16} /><time>{when(mark.t_ms)}</time><strong>{mark.text}</strong><code>{mark.source}</code></li>
            ))}
          </ul>
        )}
        {may(me, "acknowledge") && (
          <form data-testid="add-mark" onSubmit={(event: FormEvent<HTMLFormElement>) => {
            event.preventDefault();
            const form = event.currentTarget;
            const typed = String(new FormData(form).get("mark") ?? "").trim();
            if (typed === "") return;
            void run(async () => {
              await client.recorderMark(typed, Date.now());
              form.reset();
              setNote(own.marked_done);
              await read();
            });
          }}>
            <label>{own.markText}<input name="mark" maxLength={80} required /></label>
            <button data-icon="marker" type="submit" disabled={busy}>{own.addMark}</button>
          </form>
        )}
      </Panel>

      {mayExport && (
        <Panel name="export" title={own.export} glyph="download" startsOpen={false}>
          <form data-testid="export" onSubmit={(event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            const from = Date.parse(String(data.get("from")));
            const to = Date.parse(String(data.get("to")));
            if (Number.isFinite(from) && Number.isFinite(to) && from < to) setCopy({ name: String(data.get("name")), from, to });
          }}>
            <label>{own.exportName}<input name="name" required maxLength={64} pattern="[A-Za-z0-9_\-]{1,64}" /></label>
            <p className="hint">{own.exportHint}</p>
            <label>{own.from}<input name="from" type="datetime-local" required /></label>
            <label>{own.to}<input name="to" type="datetime-local" required /></label>
            <button data-icon="download" type="submit" disabled={busy}>{own.export}</button>
          </form>
          {copy !== null && (
            <div className="confirm" role="alertdialog" aria-label={own.exportAsk}>
              <p>{own.exportAsk}</p>
              <button type="button" data-action="export-confirm" disabled={busy} onClick={() => {
                setCopy(null);
                void run(async () => setNote(`${own.exportDone} ${(await client.recorderExport(copy.name, copy.from, copy.to, stream)).data.folder}`));
              }}>{own.confirm}</button>
              <button data-icon="x" type="button" onClick={() => setCopy(null)}>{own.cancel}</button>
            </div>
          )}
        </Panel>
      )}
      {note !== null && <p role="status">{note}</p>}
    </>
  );
}

function BlackBox({ own, language, text, client, me }: { own: EquipmentTexts; language: Language; text: Texts; client: Client; me: Identity | null }) {
  const [view, setView] = useState<BlackBoxView | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [refused, setRefused] = useState<string | null>(null);

  const read = useCallback(async () => {
    try {
      const { data } = await client.blackbox();
      if (!Array.isArray(data.captures)) throw new ApiFailure("INTERNAL_FAULT");
      setView(data);
      setProblem(null);
    } catch (failure) {
      setProblem(failure instanceof ApiFailure && failure.code === "NOT_FOUND" ? own.tooOld : own.failed);
    }
  }, [client, own]);
  useEffect(() => {
    void read();
    const poll = setInterval(() => void read(), RECORDER_POLL_MS);
    return () => clearInterval(poll);
  }, [read]);

  const run = async (order: () => Promise<void>) => {
    setRefused(null);
    try {
      await order();
    } catch (failure) {
      setRefused(why(own, text, failure));
    }
    await read();
  };

  return (
    <Panel name="blackbox" title={own.blackbox} glyph="box" badge={view === null || !view.enabled
      ? <Mark shape="dashed" sign="–" text={view === null ? "—" : own.off} />
      : view.supervisor?.capturing ? <Mark shape="octagon" sign="●" tone="alarm" text={own.capturing} /> : <span className="count">{view.captures.length}</span>}>
      {problem !== null && <p role="alert" className="problem">{problem}</p>}
      {refused !== null && <p role="alert" className="problem">{refused}</p>}
      {view === null ? problem === null && <p>{own.loading}</p> : !view.enabled ? (
        <div className="off-card" data-testid="blackbox-off"><Glyph name="box" size={40} /><p><strong>{own.off}</strong></p><p className="hint">{own.bbOffHow}</p></div>
      ) : (
        <>
          {view.readable === false && <p role="alert" className="problem">{own.notReadable}</p>}
          {view.supervisor !== null && view.supervisor.write_errors > 0 && <p role="alert" className="problem">{own.writeErrors}: {view.supervisor.write_errors}</p>}
          {view.readable !== false && view.captures.length === 0 ? <p data-testid="no-captures">{own.noCaptures}</p> : (
            <ul className="capture-cards" data-testid="captures">
              {view.captures.map((capture) => (
                <li key={capture.id} data-capture={capture.id} data-kept={capture.kept || undefined}>
                  <p className="capture-head"><Glyph name="box" size={22} /><strong>{capture.cause || own.unknownCause}</strong></p>
                  {/* The clock of the supervisor at the fault is not the time of day, so the time the file was written is shown. */}
                  <p><span className="hint">{own.written}</span> <time>{new Date(capture.written_at).toLocaleString(language)}</time></p>
                  <p className="row">
                    <span>{bytesText(capture.bytes)}</span>
                    <Simulated when={capture.simulated !== false} />
                    {capture.complete === false && <Mark shape="diamond" sign="×" tone="attention" text={own.incomplete} />}
                    {capture.kept && <Mark shape="circle" sign="✓" text={own.keptWord} />}
                  </p>
                  <button type="button" data-action="capture-download" onClick={() => void run(async () => save(await client.blackboxFile(capture.id), `${capture.id}.jsonl`))}>
                    <Glyph name="download" size={16} /> {own.download}
                  </button>
                  {may(me, "acknowledge") && (
                    <button type="button" data-action="capture-keep" aria-pressed={capture.kept}
                      onClick={() => void run(async () => void (await client.keepCapture(capture.id, !capture.kept)))}>
                      <Glyph name="lock" size={16} /> {capture.kept ? own.release : own.keep}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </Panel>
  );
}

export function Recorder({ language, text, client, me }: { language: Language; text: Texts; client: Client; me: Identity | null }) {
  const own = EQUIPMENT_TEXT[language];
  const [view, setView] = useState<RecorderView | null>(null);
  const [problem, setProblem] = useState<"tooOld" | "failed" | null>(null);

  const read = useCallback(async () => {
    try {
      const { data } = await client.recorder();
      if (typeof data.enabled !== "boolean" || typeof data.link !== "string") throw new ApiFailure("INTERNAL_FAULT");
      setView(data);
      setProblem(null);
    } catch (failure) {
      setProblem(failure instanceof ApiFailure && failure.code === "NOT_FOUND" ? "tooOld" : "failed");
    }
  }, [client]);
  useEffect(() => {
    void read();
    const poll = setInterval(() => void read(), RECORDER_POLL_MS);
    return () => clearInterval(poll);
  }, [read]);

  const figure = (value: number | null) => (value === null ? "—" : String(value));
  return (
    <section data-testid="recorder" className="recorder">
      <h1>{text.recorder}</h1>
      <Intro language={language}>{own.recorderIntro}</Intro>
      {problem !== null && <p role="alert" className="problem">{own[problem]}</p>}
      {view === null ? problem === null && <p>{own.loading}</p> : (
        <Panel name="status" title={own.status} glyph="record" badge={!view.enabled
          ? <Mark shape="dashed" sign="–" text={own.off} />
          : view.link === "ok" && view.stopped_no_space !== true ? <Mark shape="circle" sign="✓" text="OK" />
            : <Mark shape="octagon" sign="!" tone="alarm" text={view.link === "ok" ? own.noSpace : own.unreachable} />}>
          {!view.enabled ? (
            <div className="off-card" data-testid="recorder-off"><Glyph name="record" size={40} /><p><strong>{own.off}</strong></p><p className="hint">{own.recOffHow}</p></div>
          ) : (
            <>
              {view.link !== "ok" && <p role="alert" className="problem">{own.unreachable}</p>}
              {view.stopped_no_space === true && <p role="alert" className="problem">{own.noSpace}</p>}
              <Tiles name="recorder">
                <Tile glyph="disk" name={own.kept} value={bytesText(view.bytes)} />
                <Tile glyph="download" name={own.dropped} value={bytesText(view.dropped_bytes)} tone={view.dropped_bytes ? "warn" : undefined} />
                <Tile glyph="bell" name={own.errors} value={figure(view.errors)} tone={view.errors ? "warn" : undefined} />
                <Tile glyph="flag" name={own.marksCount} value={figure(view.marks)} />
                <Tile glyph="source" name={own.codec} value={view.audio_codec ?? "—"} />
                <Tile glyph="flag" name={own.marksLost} value={String(view.marks_lost)} tone={view.marks_lost ? "warn" : undefined} />
              </Tiles>
              {view.audio_fallback === true && <p><Mark shape="triangle" sign="!" tone="attention" text={own.fallback} /></p>}
              {view.mark_alarms && <p><Mark shape="circle" sign="✓" text={own.autoMarks} /></p>}
            </>
          )}
        </Panel>
      )}
      {view?.enabled && view.link === "ok" && <Files own={own} language={language} text={text} client={client} view={view} me={me} />}
      <BlackBox own={own} language={language} text={text} client={client} me={me} />
    </section>
  );
}
