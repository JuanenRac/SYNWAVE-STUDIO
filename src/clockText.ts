// =============================================================================
// SYNWAVE - src/clockText.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The words of the clock of the screens in the eight languages.
import type { Language } from "./i18n";

const english = {
  title: "Clock of the screens",
  zone: "Time zone",
  computer: "Zone of the computer",
  internet: "Internet time",
  server: "Time server",
  save: "Save",
  unsynced: "Time not synchronised",
};

export type ClockTexts = typeof english;

export const CLOCK_TEXT: Record<Language, ClockTexts> = {
  en: english,
  es: { title: "Reloj de las pantallas", zone: "Huso horario", computer: "Huso del equipo", internet: "Hora de internet", server: "Servidor de hora", save: "Guardar", unsynced: "Hora sin sincronizar" },
  de: { title: "Uhr der Bildschirme", zone: "Zeitzone", computer: "Zone des Rechners", internet: "Internetzeit", server: "Zeitserver", save: "Speichern", unsynced: "Zeit nicht synchronisiert" },
  fr: { title: "Horloge des écrans", zone: "Fuseau horaire", computer: "Fuseau de l'ordinateur", internet: "Heure d'internet", server: "Serveur de temps", save: "Enregistrer", unsynced: "Heure non synchronisée" },
  it: { title: "Orologio degli schermi", zone: "Fuso orario", computer: "Fuso del computer", internet: "Ora da internet", server: "Server dell'ora", save: "Salva", unsynced: "Ora non sincronizzata" },
  ja: { title: "画面の時計", zone: "タイムゾーン", computer: "コンピューターのゾーン", internet: "インターネット時刻", server: "時刻サーバー", save: "保存", unsynced: "時刻が同期されていません" },
  zh: { title: "屏幕时钟", zone: "时区", computer: "计算机的时区", internet: "网络时间", server: "时间服务器", save: "保存", unsynced: "时间未同步" },
  pt: { title: "Relógio dos ecrãs", zone: "Fuso horário", computer: "Fuso do computador", internet: "Hora da internet", server: "Servidor de hora", save: "Guardar", unsynced: "Hora não sincronizada" },
};
