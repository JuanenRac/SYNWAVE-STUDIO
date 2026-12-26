// =============================================================================
// SYNWAVE - src/views/grid/Holidays.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The holidays: the year as twelve strips with a mark on each one, and a card for
// each with the column of the week it takes.
import { useState } from "react";
import type { GridHoliday } from "../../api/types";
import type { GridTexts } from "../../gridText";
import type { Language, Texts } from "../../i18n";
import { Glyph } from "../visual/Glyph";
import { Ask } from "./Ask";
import { COLUMNS, HOLIDAY_COLUMN } from "./model";
import { dayName } from "./WeekBoard";

export function Holidays({ own, text, language, holidays, today, editing, onChange }: {
  own: GridTexts;
  text: Texts;
  language: Language;
  holidays: GridHoliday[];
  /** The local date of the station, "YYYY-MM-DD". */
  today: string;
  editing: boolean;
  onChange: (holidays: GridHoliday[]) => void;
}) {
  const [removing, setRemoving] = useState<number | null>(null);
  const year = today.slice(0, 4);
  const full = (date: string) => (date.length === 5 ? `${year}-${date}` : date);
  const set = (index: number, change: Partial<GridHoliday>) => onChange(holidays.map((item, at) => (at === index ? { ...item, ...change } : item)));
  const month = new Intl.DateTimeFormat(language, { month: "short", timeZone: "UTC" });
  const written = (date: string) => new Intl.DateTimeFormat(language, { day: "numeric", month: "long", ...(date.length === 5 ? {} : { year: "numeric" }), timeZone: "UTC" })
    .format(new Date(`${date.length === 5 ? `2096-${date}` : date}T00:00:00Z`));
  return (
    <div data-testid="holidays">
      <ol className="year-strip" aria-hidden="true">
        {Array.from({ length: 12 }, (_item, index) => {
          const prefix = `${year}-${String(index + 1).padStart(2, "0")}`;
          return (
            <li key={index}>
              <span>{month.format(Date.UTC(2024, index, 1))}</span>
              <svg viewBox="0 0 32 6" preserveAspectRatio="none">
                {today.startsWith(prefix) && <rect className="year-today" x={Number(today.slice(8)) - 1} y="0" width="1" height="6" />}
                {holidays.filter((item) => full(item.date).startsWith(prefix)).map((item) => <rect key={item.date} className="year-mark" x={Number(full(item.date).slice(8)) - 1} y="1" width="2" height="4" />)}
              </svg>
            </li>
          );
        })}
      </ol>
      {holidays.length === 0 && <p className="hint">{own.none}</p>}
      <ul className="holiday-cards">
        {holidays.map((item, index) => (
          <li key={index} data-holiday={item.date}>
            <Glyph name="flag" size={22} />
            {editing ? (
              <>
                <label>{own.name}<input name="holiday-name" maxLength={64} value={item.name} onChange={(event) => set(index, { name: event.target.value })} /></label>
                <label>{own.date}
                  <input name="holiday-date" type="date" value={full(item.date)}
                    onChange={(event) => event.target.value !== "" && set(index, { date: item.date.length === 5 ? event.target.value.slice(5) : event.target.value })} />
                </label>
                <label className="check">
                  <input type="checkbox" name="holiday-yearly" checked={item.date.length === 5} onChange={(event) => set(index, { date: event.target.checked ? item.date.slice(-5) : full(item.date) })} />
                  {own.yearly}
                </label>
                <label>{own.takes}
                  <select name="holiday-as" value={item.as} onChange={(event) => set(index, { as: Number(event.target.value) })}>
                    {COLUMNS.map((column) => <option key={column} value={column}>{dayName(language, own, column, "long")}</option>)}
                  </select>
                </label>
                {removing === index
                  ? <Ask text={text} question={own.askDelete.replace("{0}", item.name)} onYes={() => { setRemoving(null); onChange(holidays.filter((_other, at) => at !== index)); }} onNo={() => setRemoving(null)} />
                  : <button type="button" data-action="remove-holiday" onClick={() => setRemoving(index)}>{own.remove}</button>}
              </>
            ) : (
              <>
                <strong>{item.name}</strong>
                <time>{written(item.date)}</time>
                {item.date.length === 5 && <small>{own.yearly}</small>}
                <small>{own.takes}: {dayName(language, own, item.as, "long")}</small>
              </>
            )}
          </li>
        ))}
      </ul>
      {editing && (
        <button type="button" data-action="add-holiday" disabled={holidays.length >= 200} onClick={() => {
          // The first day from today that no holiday has yet.
          let date = today;
          while (holidays.some((item) => item.date === date)) date = new Date(Date.parse(`${date}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10);
          onChange([...holidays, { date, name: own.newHoliday, as: HOLIDAY_COLUMN }]);
        }}>{own.addHoliday}</button>
      )}
    </div>
  );
}
