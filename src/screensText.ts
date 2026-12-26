// =============================================================================
// SYNWAVE - src/screensText.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The words of the cards, indicators and graphs of the screens, in the eight
// languages.
import type { Language } from "./i18n";

const english = {
  groups: "Groups", changed: "changed", switchOn: "On", switchOff: "Off", lifecycle: "Steps of a change",
  report: "Checks", account: "Account", twoStep: "Two-step verification", people: "Users", entries: "Entries", accepted: "Accepted",
  other: "Refused or failed", auditTimeline: "Audit entries over time", timeline: "Week at a glance", nowMark: "Now", pickEntry: "Choose a block to see what it changes.",
  onDisplay: "As a receiver would show it", trafficShort: "Traffic", programmeFlag: "Carries traffic", path: "Path of an order",
  destination: "Destination", left: "Time left", unitWord: "Unit", signalsChart: "Signals by level", pickSignal: "Choose a bar to see the signal.",
  sessionTrend: "Readings since this page was opened", powerWord: "Power", snrWord: "SNR",
};

export type ScreensTexts = typeof english;

export const SCREENS_TEXT: Record<Language, ScreensTexts> = {
  en: english,
  es: {
    groups: "Grupos", changed: "cambiados", switchOn: "Activado", switchOff: "Desactivado", lifecycle: "Pasos de un cambio",
    report: "Comprobaciones", account: "Cuenta", twoStep: "Verificación en dos pasos", people: "Usuarios", entries: "Entradas", accepted: "Aceptadas",
    other: "Rechazadas o fallidas", auditTimeline: "Entradas de auditoría en el tiempo", timeline: "La semana de un vistazo", nowMark: "Ahora", pickEntry: "Elige un bloque para ver qué cambia.",
    onDisplay: "Como lo mostraría un receptor", trafficShort: "Tráfico", programmeFlag: "Emite tráfico", path: "Camino de una orden",
    destination: "Destino", left: "Tiempo restante", unitWord: "Equipo", signalsChart: "Señales por nivel", pickSignal: "Elige una barra para ver la señal.",
    sessionTrend: "Lecturas desde que se abrió esta página", powerWord: "Potencia", snrWord: "SNR",
  },
  de: {
    groups: "Gruppen", changed: "geändert", switchOn: "Ein", switchOff: "Aus", lifecycle: "Schritte einer Änderung",
    report: "Prüfungen", account: "Konto", twoStep: "Zwei-Schritt-Bestätigung", people: "Benutzer", entries: "Einträge", accepted: "Angenommen",
    other: "Abgelehnt oder fehlgeschlagen", auditTimeline: "Protokolleinträge im Zeitverlauf", timeline: "Die Woche auf einen Blick", nowMark: "Jetzt", pickEntry: "Einen Block wählen, um seine Änderungen zu sehen.",
    onDisplay: "So würde ein Empfänger es zeigen", trafficShort: "Verkehr", programmeFlag: "Sendet Verkehrsfunk", path: "Weg eines Befehls",
    destination: "Ziel", left: "Restzeit", unitWord: "Gerät", signalsChart: "Signale nach Pegel", pickSignal: "Einen Balken wählen, um das Signal zu sehen.",
    sessionTrend: "Messwerte seit dem Öffnen dieser Seite", powerWord: "Leistung", snrWord: "SNR",
  },
  fr: {
    groups: "Groupes", changed: "modifiés", switchOn: "Activé", switchOff: "Désactivé", lifecycle: "Étapes d'une modification",
    report: "Contrôles", account: "Compte", twoStep: "Validation en deux étapes", people: "Utilisateurs", entries: "Entrées", accepted: "Acceptées",
    other: "Refusées ou en échec", auditTimeline: "Entrées du journal dans le temps", timeline: "La semaine en un coup d'œil", nowMark: "Maintenant", pickEntry: "Choisissez un bloc pour voir ce qu'il change.",
    onDisplay: "Tel qu'un récepteur l'afficherait", trafficShort: "Trafic", programmeFlag: "Diffuse le trafic", path: "Chemin d'un ordre",
    destination: "Destination", left: "Temps restant", unitWord: "Appareil", signalsChart: "Signaux par niveau", pickSignal: "Choisissez une barre pour voir le signal.",
    sessionTrend: "Mesures depuis l'ouverture de cette page", powerWord: "Puissance", snrWord: "SNR",
  },
  it: {
    groups: "Gruppi", changed: "modificati", switchOn: "Attivo", switchOff: "Disattivo", lifecycle: "Passi di una modifica",
    report: "Controlli", account: "Account", twoStep: "Verifica in due passaggi", people: "Utenti", entries: "Voci", accepted: "Accettate",
    other: "Rifiutate o fallite", auditTimeline: "Voci di registro nel tempo", timeline: "La settimana a colpo d'occhio", nowMark: "Adesso", pickEntry: "Scegli un blocco per vedere cosa cambia.",
    onDisplay: "Come lo mostrerebbe un ricevitore", trafficShort: "Traffico", programmeFlag: "Trasmette il traffico", path: "Percorso di un ordine",
    destination: "Destinazione", left: "Tempo rimasto", unitWord: "Apparato", signalsChart: "Segnali per livello", pickSignal: "Scegli una barra per vedere il segnale.",
    sessionTrend: "Letture da quando è stata aperta questa pagina", powerWord: "Potenza", snrWord: "SNR",
  },
  ja: {
    groups: "グループ", changed: "変更", switchOn: "オン", switchOff: "オフ", lifecycle: "変更の手順",
    report: "チェック項目", account: "アカウント", twoStep: "2 段階認証", people: "ユーザー", entries: "件数", accepted: "受理",
    other: "拒否または失敗", auditTimeline: "監査記録の時間推移", timeline: "1 週間の一覧", nowMark: "現在", pickEntry: "ブロックを選ぶと変更内容を表示します。",
    onDisplay: "受信機での表示イメージ", trafficShort: "交通情報", programmeFlag: "交通情報を放送", path: "指令の経路",
    destination: "出力先", left: "残り時間", unitWord: "装置", signalsChart: "レベル順の信号", pickSignal: "棒を選ぶと信号を表示します。",
    sessionTrend: "このページを開いてからの測定値", powerWord: "電力", snrWord: "SNR",
  },
  zh: {
    groups: "分组", changed: "已更改", switchOn: "开启", switchOff: "关闭", lifecycle: "更改步骤",
    report: "检查项", account: "账户", twoStep: "两步验证", people: "用户", entries: "条目", accepted: "已接受",
    other: "被拒绝或失败", auditTimeline: "审计条目随时间分布", timeline: "一周概览", nowMark: "现在", pickEntry: "选择一个时段查看其改动。",
    onDisplay: "接收机上的显示效果", trafficShort: "交通信息", programmeFlag: "播报交通信息", path: "指令路径",
    destination: "目的地", left: "剩余时间", unitWord: "设备", signalsChart: "按电平显示的信号", pickSignal: "选择一根柱子查看信号。",
    sessionTrend: "打开本页以来的读数", powerWord: "功率", snrWord: "SNR",
  },
  pt: {
    groups: "Grupos", changed: "alterados", switchOn: "Ligado", switchOff: "Desligado", lifecycle: "Passos de uma alteração",
    report: "Verificações", account: "Conta", twoStep: "Verificação em dois passos", people: "Utilizadores", entries: "Entradas", accepted: "Aceites",
    other: "Recusadas ou falhadas", auditTimeline: "Entradas de auditoria ao longo do tempo", timeline: "A semana num relance", nowMark: "Agora", pickEntry: "Escolha um bloco para ver o que altera.",
    onDisplay: "Como um recetor o mostraria", trafficShort: "Trânsito", programmeFlag: "Emite trânsito", path: "Caminho de uma ordem",
    destination: "Destino", left: "Tempo restante", unitWord: "Equipamento", signalsChart: "Sinais por nível", pickSignal: "Escolha uma barra para ver o sinal.",
    sessionTrend: "Leituras desde que esta página foi aberta", powerWord: "Potência", snrWord: "SNR",
  },
};
