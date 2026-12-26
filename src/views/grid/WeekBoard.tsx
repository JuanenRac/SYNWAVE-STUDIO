// =============================================================================
// SYNWAVE - src/views/grid/WeekBoard.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The week as a board: the seven days and the holidays, the hours downwards and
// one block for each slot. Choosing a block opens it.
import type { GridSlot } from "../../api/types";
import type { GridTexts } from "../../gridText";
import type { Language } from "../../i18n";
import { useProfile } from "../../profile";
import { Glyph, type GlyphName } from "../visual/Glyph";
import { FIELD_ORDER, fieldName, valueText } from "./Changes";
import { blocksOf, COLUMNS, HOLIDAY_COLUMN, kindOf, shows, type Kind } from "./model";

export const KIND_GLYPHS: Record<Kind, GlyphName> = { programme: "source", rds: "rds", level: "power", mixed: "multiplex" };

/** 1 January 2024 was a Monday. */
export const dayName = (language: string, own: GridTexts, column: number, weekday: "short" | "long" = "short") =>
  column === HOLIDAY_COLUMN ? own.holidayColumn : new Intl.DateTimeFormat(language, { weekday, timeZone: "UTC" }).format(Date.UTC(2024, 0, column));

const percent = (minutes: number) => `${((minutes / 1440) * 100).toFixed(3)}%`;

export function WeekBoard({ own, language, week, now, chosen, editing, onChoose, onAdd }: {
  own: GridTexts;
  language: Language;
  week: GridSlot[];
  now: { column: number; minute: number } | null;
  chosen: string | null;
  editing: boolean;
  onChoose: (id: string) => void;
  onAdd: (column: number, hour: number) => void;
}) {
  const has = useProfile();
  return (
    <div className="board-scroll">
      <div className="board" data-testid="board">
        <div className="board-hours" aria-hidden="true">
          <span className="board-head" />
          <div>{[0, 3, 6, 9, 12, 15, 18, 21, 24].map((hour) => <span key={hour} style={{ top: percent(hour * 60) }}>{String(hour).padStart(2, "0")}</span>)}</div>
        </div>
        {COLUMNS.map((column) => (
          <div key={column} className="board-column" data-column={column} data-today={now?.column === column || undefined}>
            <div className="board-head">
              <h3 title={dayName(language, own, column, "long")}>{dayName(language, own, column)}</h3>
              {editing && (
                <button type="button" data-action="add-slot" title={own.addSlot.replace("{0}", dayName(language, own, column, "long"))}
                  aria-label={own.addSlot.replace("{0}", dayName(language, own, column, "long"))} onClick={() => onAdd(column, 8)}>+</button>
              )}
            </div>
            <div className="board-day" onClick={(event) => {
              if (!editing || event.target !== event.currentTarget) return;
              const box = event.currentTarget.getBoundingClientRect();
              onAdd(column, Math.min(23, Math.max(0, Math.floor(((event.clientY - box.top) / (box.height || 1)) * 24))));
            }}>
              {blocksOf(week, column).map((block) => {
                const { slot } = block;
                const fields = FIELD_ORDER.filter((field) => slot.changes[field] !== undefined && shows(has, field));
                const kind = kindOf(slot.changes);
                const told = [slot.name, `${slot.start}–${slot.end}`, ...fields.map((field) => `${fieldName(own, language, field)}: ${valueText(language, field, slot.changes[field])}`),
                  ...(block.continued ? [own.continued] : [])].join(" · ");
                return (
                  <button type="button" key={`${slot.id}-${block.continued}`} className="board-block" data-slot={slot.id} data-kind={kind}
                    data-off={!slot.enabled || undefined} data-continued={block.continued || undefined} aria-pressed={chosen === slot.id} aria-label={told} title={told}
                    style={{ top: percent(block.from), height: percent(Math.max(30, block.to - block.from)), left: percent((block.lane / block.lanes) * 1440), width: percent(1440 / block.lanes) }}
                    onClick={() => onChoose(slot.id)}>
                    <Glyph name={KIND_GLYPHS[kind]} size={14} />
                    <span>{slot.name}</span>
                    <time>{slot.start}</time>
                  </button>
                );
              })}
              {now?.column === column && <i className="board-now" data-testid="board-now" style={{ top: percent(now.minute) }} />}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
