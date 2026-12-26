// =============================================================================
// SYNWAVE - src/views/WeekTimeline.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The weekly grid drawn: one strip of 24 hours for each day with a block for
// each entry, and a line where the server says it is now. The entries are listed
// under each strip too, so nothing is told by the drawing alone.
import { useState } from "react";
import type { Timetable } from "../api/types";
import type { Language } from "../i18n";
import { SCREENS_TEXT } from "../screensText";
import { Glyph } from "./visual/Glyph";

type Entry = Timetable["weekly"][number];

/** Minutes of the day of "08:30", or of "24:00"; nothing for what is not a time. */
export function minutesOf(time: string): number | null {
  const found = /^([01][0-9]|2[0-4]):([0-5][0-9])$/.exec(time);
  return found === null ? null : Number(found[1]) * 60 + Number(found[2]);
}

/** The blocks of one day; an end at or before the start runs past midnight and reaches the end of the strip. */
export function blocksOf(entries: Entry[]): { entry: Entry; from: number; to: number }[] {
  return entries.flatMap((entry) => {
    const from = minutesOf(entry.start);
    const to = minutesOf(entry.end);
    if (from === null || to === null) return [];
    return [{ entry, from, to: to <= from ? 1440 : to }];
  });
}

/** The day of the week (1 Monday) and the minute of a local date and time of the server. */
export function nowOf(local: string | undefined): { day: number; minute: number } | null {
  const found = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(local ?? "");
  if (found === null) return null;
  const [, year, month, date, hour, minute] = found.map(Number);
  const day = new Date(Date.UTC(year!, month! - 1, date!)).getUTCDay();
  return { day: day === 0 ? 7 : day, minute: hour! * 60 + minute! };
}

export function WeekTimeline({ language, table, now, weekday, empty, summary }: {
  language: Language;
  table: Timetable;
  now: string | undefined;
  weekday: (language: string, day: number) => string;
  empty: string;
  summary: (entry: Entry) => string;
}) {
  const own = SCREENS_TEXT[language];
  const [chosen, setChosen] = useState<string | null>(null);
  const here = nowOf(now);
  const picked = table.weekly.find((entry) => entry.id === chosen) ?? null;
  return (
    <>
      <div className="week timeline" data-testid="week">
        {[1, 2, 3, 4, 5, 6, 7].map((day) => {
          const entries = table.weekly.filter((entry) => entry.days.includes(day)).sort((a, b) => a.start.localeCompare(b.start));
          return (
            <div key={day} data-day={day} data-today={here?.day === day || undefined}>
              <h3>{weekday(language, day)}</h3>
              <svg viewBox="0 0 1440 40" preserveAspectRatio="none" aria-hidden="true" focusable="false">
                {[360, 720, 1080].map((at) => <line key={at} className="timeline-axis" x1={at} x2={at} y1="0" y2="40" />)}
                {blocksOf(entries).map((block) => (
                  <rect key={block.entry.id} data-block-of={block.entry.id} data-chosen={chosen === block.entry.id || undefined}
                    x={block.from} y="4" width={Math.max(8, block.to - block.from)} height="32" onClick={() => setChosen(chosen === block.entry.id ? null : block.entry.id)} />
                ))}
                {here?.day === day && <line className="timeline-mark" data-testid="now-line" x1={here.minute} x2={here.minute} y1="0" y2="40" />}
              </svg>
              {entries.length === 0 ? <p className="hint">{empty}</p> : (
                <ul>
                  {entries.map((entry) => (
                    <li key={entry.id} title={summary(entry)}>
                      <button type="button" data-entry-of={entry.id} aria-pressed={chosen === entry.id} onClick={() => setChosen(chosen === entry.id ? null : entry.id)}>
                        <time>{entry.start}–{entry.end}</time> {entry.name}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>
      <p className="hint timeline-hours" aria-hidden="true"><span>00:00</span><span>06:00</span><span>12:00</span><span>18:00</span><span>24:00</span></p>
      {picked === null ? <p className="hint">{own.pickEntry}</p> : (
        <div className="file-detail" data-testid="entry-detail">
          <p><Glyph name="calendar" size={18} /> <strong>{picked.name}</strong> <time>{picked.start}–{picked.end}</time></p>
          <p>{summary(picked)}</p>
        </div>
      )}
    </>
  );
}
