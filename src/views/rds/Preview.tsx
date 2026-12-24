// =============================================================================
// SYNWAVE - src/views/rds/Preview.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// A receiver drawn from what is typed, moving as each mode would. It is not a
// reading of a receiver.
import { useEffect, useState } from "react";
import type { RdsSettings } from "../../api/types";
import type { Language } from "../../i18n";
import { activeAt, at, localText, psScreens, rtRound, type When } from "../../rds/model";
import { PTY_NAMES } from "../../rds/ptyNames";
import type { EditorTexts } from "../../rds/texts";
import { Field } from "./Fields";

export const PREVIEW_STEP_MS = 500;

export function Preview({ settings, when, t, language, timeZone }: {
  settings: RdsSettings; when: When; t: EditorTexts; language: Language; timeZone: string;
}) {
  const [elapsed, setElapsed] = useState(0);
  const [moment, setMoment] = useState("");
  useEffect(() => {
    const timer = setInterval(() => setElapsed((value) => value + PREVIEW_STEP_MS / 1000), PREVIEW_STEP_MS);
    return () => clearInterval(timer);
  }, []);

  const local = moment || when.local || localText(timeZone, Date.now());
  const table = settings.switches?.timetable ? settings.timetable : undefined;
  const active = table ? activeAt(table, local) : undefined;
  const preset = settings.presets?.find((item) => item.name === active?.preset);
  const used = preset ? { ...settings, ...preset.settings, pi: settings.timetable?.change_pi && preset.settings.pi ? preset.settings.pi : settings.pi, switches: settings.switches } : settings;
  const then = { ...when, local, station: used.station_name ?? "", language: used.station_language ?? "en", frequency: used.frequency_mhz || when.frequency };
  const name = at(psScreens(used, then), elapsed);
  const round = rtRound(used, then);
  const text = at(round, elapsed);
  return (
    <aside className="rds-preview" aria-label={t.onReceiver}>
      <h3>{t.onReceiver}</h3>
      <p className="hint">{t.previewNote}</p>
      <div className="rds-receiver">
        <p className="rds-marks"><span>PI {used.pi || "—"}</span>{used.tp && <span>TP</span>}<span>M/S {used.music === false ? "S" : "M"}</span>{used.clock_time && <span>CT</span>}{used.af.length > 0 && <span>AF</span>}{used.other_stations.length > 0 && <span>EON</span>}</p>
        <p className="rds-name" data-testid="preview-ps">{name.item.text}</p>
        <p className="rds-type">{PTY_NAMES[language][used.pty] ?? ""}</p>
        <p className="rds-text" data-testid="preview-rt">{text.item.text || "—"}</p>
        {round.length > 1 && <p className="hint">{text.item.index + 1}/{used.rt_messages?.length} · {Math.ceil(text.left)} s {t.left}</p>}
      </div>
      {name.item.cut && <p className="rds-warning" role="status">{t.cut}</p>}
      {active && <p>{t.preset}: <strong>{active.preset || t.current}</strong></p>}
      {table && <Field name="preview-at" label={t.previewAt} type="datetime-local" value={moment} onChange={setMoment} />}
    </aside>
  );
}
