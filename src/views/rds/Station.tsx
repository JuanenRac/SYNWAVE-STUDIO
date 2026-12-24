// =============================================================================
// SYNWAVE - src/views/rds/Station.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The station itself: identity, type, traffic, frequencies and clock.
import type { Language } from "../../i18n";
import { shows } from "../../rds/model";
import { PTY_NAMES } from "../../rds/ptyNames";
import { Check, Field, Panel, Select } from "./Fields";
import type { EditorProps } from "./form";

export const ptyOptions = (language: Language): [string, string][] => PTY_NAMES[language].map((name, number) => [String(number), `${number} ${name}`]);

export function Station({ form, edit, t, own, profile, language }: EditorProps & { language: Language }) {
  return (
    <Panel title={t.station} name="station">
      <Check name="enabled" text={own.enabled} checked={form.enabled} onChange={(enabled) => edit({ enabled })} />
      <Field name="pi" label={own.pi} help={t.piHelp} value={form.pi} max={4} onChange={(pi) => edit({ pi: pi.toUpperCase() })} />
      <Field name="ps" label={own.ps} help={t.psHelp} value={form.ps} max={8} onChange={(ps) => edit({ ps })} />
      <Select name="pty" label={own.pty} help={t.ptyHelp} value={String(form.pty)} options={ptyOptions(language)} onChange={(pty) => edit({ pty: Number(pty) })} />
      <Field name="radiotext" label={own.radiotext} help={t.rtHelp} value={form.radiotext} max={64} onChange={(radiotext) => edit({ radiotext })} />
      <Check name="tp" text={own.tp} help={t.tpHelp} checked={form.tp} onChange={(tp) => edit({ tp })} />
      {shows(profile, "intermediate") && (
        <>
          <Check name="music" text={own.music} help={t.musicHelp} checked={form.music} onChange={(music) => edit({ music })} />
          <Check name="clock_time" text={own.clockTime} help={t.ctHelp} checked={form.clock_time} onChange={(clock_time) => edit({ clock_time })} />
          <Field name="af" label={own.af} help={t.afHelp} value={form.af} onChange={(af) => edit({ af })} />
        </>
      )}
      <Check name="follow_programme" text={own.follow} checked={form.follow_programme} onChange={(follow_programme) => edit({ follow_programme })} />
    </Panel>
  );
}
