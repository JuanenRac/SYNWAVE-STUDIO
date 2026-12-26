// =============================================================================
// SYNWAVE - src/views/rds/form.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The settings as they are typed (the frequencies are one text) and back.
import type { RdsSettings } from "../../api/types";
import type { RdsProfile } from "../../rds/model";
import type { EditorTexts } from "../../rds/texts";
import type { RdsTexts } from "../../rdsText";

export type Station = Omit<RdsSettings["other_stations"][number], "af"> & { af: string };
export type Form = Omit<RdsSettings, "af" | "other_stations"> & { af: string; other_stations: Station[] };

/** What every part of the editor is given. */
export interface EditorProps {
  form: Form;
  edit: (patch: Partial<Form>) => void;
  t: EditorTexts;
  own: RdsTexts;
  profile: RdsProfile;
}

export const toForm = (settings: RdsSettings): Form => ({
  ...settings, af: settings.af.join(" "), other_stations: settings.other_stations.map((station) => ({ ...station, af: station.af.join(" ") })),
});

/** What is not a number is sent as it is, so that the server refuses it instead of losing it. */
export const frequencies = (text: string): number[] =>
  text.split(/[\s;]+/).filter(Boolean).map((item) => (/^\d+(\.\d+)?$/.test(item) ? Number(item) : (item as unknown as number)));

export const fromForm = (form: Form): RdsSettings => ({
  ...form, af: frequencies(form.af), other_stations: form.other_stations.map((station) => ({ ...station, af: frequencies(station.af) })),
  // Empty lines of a box being typed are not sent.
  ...(form.rt_messages ? { rt_messages: form.rt_messages.map((message) => ({ ...message, also: message.also.filter((line) => line.trim() !== "") })) } : {}),
});
