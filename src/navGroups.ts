// =============================================================================
// SYNWAVE - src/navGroups.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The menu in groups: every area is in exactly one. Which areas are offered is
// still decided by the role of the user; a group with none of them is not drawn.
import type { Area, Language } from "./i18n";

export type GroupId = "station" | "signal" | "rf" | "links" | "system";

export const NAV_GROUPS: readonly { id: GroupId; areas: readonly Area[] }[] = [
  { id: "station", areas: ["dashboard", "outputs", "alarms", "continuity", "recorder"] },
  { id: "signal", areas: ["broadcast", "fm", "dab", "processor", "grid", "programme", "rds"] },
  { id: "rf", areas: ["rf", "analyzer", "pa", "power", "sync"] },
  { id: "links", areas: ["network", "nodes"] },
  { id: "system", areas: ["profiles", "validation", "settings", "maintenance", "security", "help", "about"] },
];

export const GROUP_TEXT: Record<Language, Record<GroupId, string>> = {
  en: { station: "Station", signal: "Signal", rf: "RF and power", links: "Connections", system: "System" },
  es: { station: "Estación", signal: "Señal", rf: "RF y potencia", links: "Conexiones", system: "Sistema" },
  de: { station: "Sender", signal: "Signal", rf: "HF und Leistung", links: "Verbindungen", system: "System" },
  fr: { station: "Station", signal: "Signal", rf: "RF et puissance", links: "Connexions", system: "Système" },
  it: { station: "Stazione", signal: "Segnale", rf: "RF e potenza", links: "Connessioni", system: "Sistema" },
  ja: { station: "局の状態", signal: "信号", rf: "RF と電力", links: "接続", system: "システム" },
  zh: { station: "电台", signal: "信号", rf: "射频与功率", links: "连接", system: "系统" },
  pt: { station: "Estação", signal: "Sinal", rf: "RF e potência", links: "Ligações", system: "Sistema" },
};
