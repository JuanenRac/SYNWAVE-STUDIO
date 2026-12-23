// =============================================================================
// SYNWAVE - src/alarmText.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The texts of the alarm history and of the browser notices in the eight
// languages of Studio. The type makes a missing text a type error.
import type { Language } from "./i18n";

const en = {
  closedAt: "Closed at",
  lasted: "open for",
  notify: "Notify me in this browser",
  notifyHint: "A notice for each new error or critical alarm, only while this page is open.",
  unsupported: "This browser cannot show notices here; it needs HTTPS or localhost.",
  refused: "The browser has blocked notices for this site.",
  title: "SYNWAVE alarm",
};

export type AlarmTexts = typeof en;

const es: AlarmTexts = {
  closedAt: "Cerrada",
  lasted: "abierta durante",
  notify: "Avisarme en este navegador",
  notifyHint: "Un aviso por cada alarma nueva de error o crítica, solo mientras esta página esté abierta.",
  unsupported: "Este navegador no puede mostrar avisos aquí; necesita HTTPS o localhost.",
  refused: "El navegador ha bloqueado los avisos de este sitio.",
  title: "Alarma de SYNWAVE",
};
const de: AlarmTexts = {
  closedAt: "Geschlossen",
  lasted: "offen für",
  notify: "In diesem Browser benachrichtigen",
  notifyHint: "Eine Meldung je neuem Fehler- oder kritischem Alarm, nur solange diese Seite offen ist.",
  unsupported: "Dieser Browser kann hier keine Meldungen zeigen; nötig ist HTTPS oder localhost.",
  refused: "Der Browser hat Meldungen für diese Seite blockiert.",
  title: "SYNWAVE-Alarm",
};
const fr: AlarmTexts = {
  closedAt: "Fermée le",
  lasted: "ouverte pendant",
  notify: "M'avertir dans ce navigateur",
  notifyHint: "Un avis par nouvelle alarme d'erreur ou critique, seulement tant que cette page est ouverte.",
  unsupported: "Ce navigateur ne peut pas afficher d'avis ici ; il faut HTTPS ou localhost.",
  refused: "Le navigateur a bloqué les avis de ce site.",
  title: "Alarme SYNWAVE",
};
const it: AlarmTexts = {
  closedAt: "Chiuso",
  lasted: "aperto per",
  notify: "Avvisami in questo browser",
  notifyHint: "Un avviso per ogni nuovo allarme di errore o critico, solo finché questa pagina è aperta.",
  unsupported: "Questo browser non può mostrare avvisi qui; serve HTTPS o localhost.",
  refused: "Il browser ha bloccato gli avvisi di questo sito.",
  title: "Allarme SYNWAVE",
};
const ja: AlarmTexts = {
  closedAt: "終了",
  lasted: "継続時間",
  notify: "このブラウザーで通知する",
  notifyHint: "新しいエラーまたは重大アラームごとに、このページを開いている間だけ通知します。",
  unsupported: "このブラウザーではここで通知を表示できません。HTTPS または localhost が必要です。",
  refused: "ブラウザーがこのサイトの通知をブロックしています。",
  title: "SYNWAVE アラーム",
};
const zh: AlarmTexts = {
  closedAt: "关闭于",
  lasted: "持续",
  notify: "在此浏览器中通知我",
  notifyHint: "每个新的错误或严重告警发出一条通知，仅在本页面打开时有效。",
  unsupported: "此浏览器无法在这里显示通知；需要 HTTPS 或 localhost。",
  refused: "浏览器已阻止本网站的通知。",
  title: "SYNWAVE 告警",
};
const pt: AlarmTexts = {
  closedAt: "Fechado em",
  lasted: "aberto durante",
  notify: "Avisar-me neste navegador",
  notifyHint: "Um aviso por cada novo alarme de erro ou crítico, apenas enquanto esta página estiver aberta.",
  unsupported: "Este navegador não pode mostrar avisos aqui; precisa de HTTPS ou localhost.",
  refused: "O navegador bloqueou os avisos deste site.",
  title: "Alarme SYNWAVE",
};

export const ALARM_TEXT: Record<Language, AlarmTexts> = { en, es, de, fr, it, ja, zh, pt };
