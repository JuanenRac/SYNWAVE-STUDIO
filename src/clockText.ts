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
  source: "Time source", internet: "Internet (NTP)", computerTime: "Computer time",
  server: "Time server",
  save: "Save",
  unsynced: "Time not synchronised",
};

export type ClockTexts = typeof english;

export const CLOCK_TEXT: Record<Language, ClockTexts> = {
  en: english,
  es: { title: "Reloj de las pantallas", zone: "Huso horario", computer: "Huso del equipo", source: "Fuente de la hora", internet: "Internet (NTP)", computerTime: "Hora del equipo", server: "Servidor de hora", save: "Guardar", unsynced: "Hora sin sincronizar" },
  de: { title: "Uhr der Bildschirme", zone: "Zeitzone", computer: "Zone des Rechners", source: "Zeitquelle", internet: "Internet (NTP)", computerTime: "Zeit des Rechners", server: "Zeitserver", save: "Speichern", unsynced: "Zeit nicht synchronisiert" },
  fr: { title: "Horloge des écrans", zone: "Fuseau horaire", computer: "Fuseau de l'ordinateur", source: "Source de l'heure", internet: "Internet (NTP)", computerTime: "Heure de l'ordinateur", server: "Serveur de temps", save: "Enregistrer", unsynced: "Heure non synchronisée" },
  it: { title: "Orologio degli schermi", zone: "Fuso orario", computer: "Fuso del computer", source: "Fonte dell'ora", internet: "Internet (NTP)", computerTime: "Ora del computer", server: "Server dell'ora", save: "Salva", unsynced: "Ora non sincronizzata" },
  ja: { title: "画面の時計", zone: "タイムゾーン", computer: "コンピューターのゾーン", source: "時刻の取得元", internet: "インターネット (NTP)", computerTime: "コンピューターの時刻", server: "時刻サーバー", save: "保存", unsynced: "時刻が同期されていません" },
  zh: { title: "屏幕时钟", zone: "时区", computer: "计算机的时区", source: "时间来源", internet: "互联网 (NTP)", computerTime: "计算机时间", server: "时间服务器", save: "保存", unsynced: "时间未同步" },
  pt: { title: "Relógio dos ecrãs", zone: "Fuso horário", computer: "Fuso do computador", source: "Fonte da hora", internet: "Internet (NTP)", computerTime: "Hora do computador", server: "Servidor de hora", save: "Guardar", unsynced: "Hora não sincronizada" },
};
