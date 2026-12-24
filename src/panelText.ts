// =============================================================================
// SYNWAVE - src/panelText.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The texts of the panels of the power amplifier and of the supplies, in the eight
// languages of Studio. The names of the quantities and groups come with the catalog.
import type { Language } from "./i18n";

const en = {
  intro: "The readings of the equipment as they arrive. A reading marked as simulated does not come from hardware, and one without a value is shown as such, never as zero.",
  limits: "The limits are provisional monitoring defaults, not validated on hardware. They protect nothing: the hardware protection is independent.",
  trend: "Since this page was opened: lowest {0}, highest {1}", noTrend: "Not enough readings for a graph yet.",
  low_alarm: "Below the alarm limit", low_warning: "Below the warning limit", high_warning: "Above the warning limit", high_alarm: "Above the alarm limit",
  yes: "Yes", no: "No", module: "Module {0}", fan: "Fan {0}", psu: "Supply {0}", rail: "Rail {0}", channel: "Channel {0}",
  loading: "Reading the catalog of quantities…", tooOld: "This server does not offer this yet. Update SYNWAVE-SERVER.",
  failed: "The catalog of quantities could not be read.", retry: "Try again", none: "The server sends no reading of this kind.",
  history: "History kept by the server", reading: "Reading", period: "Period", h1: "1 hour", h6: "6 hours", h24: "24 hours", d7: "7 days", show: "Show", exportCsv: "Export CSV", noHistory: "The server kept no good figure in this period.", range: "Lowest {0}, highest {1}. From {2} to {3}.", truncated: "The file holds only the first 100000 rows.", noHistoryRoute: "This server keeps no history. Update SYNWAVE-SERVER.", historyFailed: "The history could not be read.",
  rail_compute: "compute", rail_fpga: "FPGA", rail_general: "general", rail_dac_module: "DAC module", rail_safety: "safety",
  load_NONE: "None", load_USB_SERVICE: "Service USB", load_USB_SERVICE_AND_LEDS: "Service USB and front LEDs",
};

export type PanelTexts = typeof en;

const es: PanelTexts = {
  intro: "Las lecturas del equipo según llegan. Una lectura marcada como simulada no viene del hardware, y una sin valor se muestra así, nunca como cero.",
  limits: "Los límites son valores de vigilancia provisionales, no validados en hardware. No protegen nada: la protección del hardware es independiente.",
  trend: "Desde que se abrió esta página: mínimo {0}, máximo {1}", noTrend: "Todavía no hay lecturas suficientes para una gráfica.",
  low_alarm: "Por debajo del límite de alarma", low_warning: "Por debajo del límite de aviso", high_warning: "Por encima del límite de aviso", high_alarm: "Por encima del límite de alarma",
  yes: "Sí", no: "No", module: "Módulo {0}", fan: "Ventilador {0}", psu: "Fuente {0}", rail: "Línea {0}", channel: "Canal {0}",
  loading: "Leyendo el catálogo de magnitudes…", tooOld: "Este servidor todavía no ofrece esto. Actualice SYNWAVE-SERVER.",
  failed: "No se ha podido leer el catálogo de magnitudes.", retry: "Reintentar", none: "El servidor no envía ninguna lectura de este tipo.",
  history: "Histórico guardado por el servidor", reading: "Lectura", period: "Periodo", h1: "1 hora", h6: "6 horas", h24: "24 horas", d7: "7 días", show: "Ver", exportCsv: "Exportar CSV", noHistory: "El servidor no guardó ningún valor válido en este periodo.", range: "Mínimo {0}, máximo {1}. Desde {2} hasta {3}.", truncated: "El fichero solo contiene las primeras 100000 filas.", noHistoryRoute: "Este servidor no guarda histórico. Actualice SYNWAVE-SERVER.", historyFailed: "No se ha podido leer el histórico.",
  rail_compute: "de cómputo", rail_fpga: "de la FPGA", rail_general: "general", rail_dac_module: "del módulo DAC", rail_safety: "de seguridad",
  load_NONE: "Ninguna", load_USB_SERVICE: "USB de servicio", load_USB_SERVICE_AND_LEDS: "USB de servicio y LED frontales",
};

const de: PanelTexts = {
  intro: "Die Messwerte des Geräts, wie sie eintreffen. Ein als simuliert markierter Wert stammt nicht von der Hardware, und ein fehlender Wert wird als solcher gezeigt, nie als null.",
  limits: "Die Grenzwerte sind vorläufige Überwachungsvorgaben, nicht an Hardware geprüft. Sie schützen nichts: Der Hardwareschutz ist davon unabhängig.",
  trend: "Seit dem Öffnen dieser Seite: niedrigster {0}, höchster {1}", noTrend: "Noch nicht genug Messwerte für eine Kurve.",
  low_alarm: "Unter dem Alarmgrenzwert", low_warning: "Unter dem Warngrenzwert", high_warning: "Über dem Warngrenzwert", high_alarm: "Über dem Alarmgrenzwert",
  yes: "Ja", no: "Nein", module: "Modul {0}", fan: "Lüfter {0}", psu: "Netzteil {0}", rail: "Schiene {0}", channel: "Kanal {0}",
  loading: "Größenkatalog wird gelesen…", tooOld: "Dieser Server bietet das noch nicht an. Aktualisieren Sie SYNWAVE-SERVER.",
  failed: "Der Größenkatalog konnte nicht gelesen werden.", retry: "Erneut versuchen", none: "Der Server sendet keinen Messwert dieser Art.",
  history: "Vom Server gespeicherter Verlauf", reading: "Messwert", period: "Zeitraum", h1: "1 Stunde", h6: "6 Stunden", h24: "24 Stunden", d7: "7 Tage", show: "Anzeigen", exportCsv: "CSV exportieren", noHistory: "Der Server hat in diesem Zeitraum keinen gültigen Wert gespeichert.", range: "Niedrigster {0}, höchster {1}. Von {2} bis {3}.", truncated: "Die Datei enthält nur die ersten 100000 Zeilen.", noHistoryRoute: "Dieser Server speichert keinen Verlauf. Aktualisieren Sie SYNWAVE-SERVER.", historyFailed: "Der Verlauf konnte nicht gelesen werden.",
  rail_compute: "Rechner", rail_fpga: "FPGA", rail_general: "allgemein", rail_dac_module: "DAC-Modul", rail_safety: "Sicherheit",
  load_NONE: "Keine", load_USB_SERVICE: "Service-USB", load_USB_SERVICE_AND_LEDS: "Service-USB und Front-LEDs",
};

const fr: PanelTexts = {
  intro: "Les mesures de l'équipement telles qu'elles arrivent. Une mesure marquée comme simulée ne vient pas du matériel, et une mesure sans valeur est montrée comme telle, jamais comme zéro.",
  limits: "Les limites sont des valeurs de surveillance provisoires, non validées sur du matériel. Elles ne protègent rien : la protection matérielle est indépendante.",
  trend: "Depuis l'ouverture de cette page : minimum {0}, maximum {1}", noTrend: "Pas encore assez de mesures pour un graphique.",
  low_alarm: "Sous la limite d'alarme", low_warning: "Sous la limite d'avertissement", high_warning: "Au-dessus de la limite d'avertissement", high_alarm: "Au-dessus de la limite d'alarme",
  yes: "Oui", no: "Non", module: "Module {0}", fan: "Ventilateur {0}", psu: "Alimentation {0}", rail: "Ligne {0}", channel: "Canal {0}",
  loading: "Lecture du catalogue des grandeurs…", tooOld: "Ce serveur ne propose pas encore cela. Mettez SYNWAVE-SERVER à jour.",
  failed: "Le catalogue des grandeurs n'a pas pu être lu.", retry: "Réessayer", none: "Le serveur n'envoie aucune mesure de ce type.",
  history: "Historique gardé par le serveur", reading: "Mesure", period: "Période", h1: "1 heure", h6: "6 heures", h24: "24 heures", d7: "7 jours", show: "Afficher", exportCsv: "Exporter en CSV", noHistory: "Le serveur n'a gardé aucune valeur valable sur cette période.", range: "Minimum {0}, maximum {1}. Du {2} au {3}.", truncated: "Le fichier ne contient que les 100000 premières lignes.", noHistoryRoute: "Ce serveur ne garde pas d'historique. Mettez SYNWAVE-SERVER à jour.", historyFailed: "L'historique n'a pas pu être lu.",
  rail_compute: "calcul", rail_fpga: "FPGA", rail_general: "générale", rail_dac_module: "module DAC", rail_safety: "sécurité",
  load_NONE: "Aucune", load_USB_SERVICE: "USB de service", load_USB_SERVICE_AND_LEDS: "USB de service et LED de façade",
};

const it: PanelTexts = {
  intro: "Le letture dell'apparato man mano che arrivano. Una lettura segnata come simulata non viene dall'hardware, e una senza valore è mostrata così, mai come zero.",
  limits: "I limiti sono valori di sorveglianza provvisori, non convalidati su hardware. Non proteggono nulla: la protezione hardware è indipendente.",
  trend: "Dall'apertura di questa pagina: minimo {0}, massimo {1}", noTrend: "Non ci sono ancora letture sufficienti per un grafico.",
  low_alarm: "Sotto il limite di allarme", low_warning: "Sotto il limite di avviso", high_warning: "Sopra il limite di avviso", high_alarm: "Sopra il limite di allarme",
  yes: "Sì", no: "No", module: "Modulo {0}", fan: "Ventola {0}", psu: "Alimentatore {0}", rail: "Linea {0}", channel: "Canale {0}",
  loading: "Lettura del catalogo delle grandezze…", tooOld: "Questo server non offre ancora questa funzione. Aggiorna SYNWAVE-SERVER.",
  failed: "Non è stato possibile leggere il catalogo delle grandezze.", retry: "Riprova", none: "Il server non invia letture di questo tipo.",
  history: "Storico conservato dal server", reading: "Lettura", period: "Periodo", h1: "1 ora", h6: "6 ore", h24: "24 ore", d7: "7 giorni", show: "Mostra", exportCsv: "Esporta CSV", noHistory: "Il server non ha conservato alcun valore valido in questo periodo.", range: "Minimo {0}, massimo {1}. Da {2} a {3}.", truncated: "Il file contiene solo le prime 100000 righe.", noHistoryRoute: "Questo server non conserva lo storico. Aggiorna SYNWAVE-SERVER.", historyFailed: "Non è stato possibile leggere lo storico.",
  rail_compute: "di calcolo", rail_fpga: "FPGA", rail_general: "generale", rail_dac_module: "modulo DAC", rail_safety: "di sicurezza",
  load_NONE: "Nessuno", load_USB_SERVICE: "USB di servizio", load_USB_SERVICE_AND_LEDS: "USB di servizio e LED frontali",
};

const ja: PanelTexts = {
  intro: "装置の測定値を届いた順に表示します。シミュレーションと表示された値はハードウェアのものではありません。値がないときはそのまま示し、ゼロとはしません。",
  limits: "限界値は監視用の暫定値で、ハードウェアでは検証していません。保護機能ではありません。ハードウェア保護は別に動作します。",
  trend: "このページを開いてから：最小 {0}、最大 {1}", noTrend: "グラフを描くにはまだ値が足りません。",
  low_alarm: "警報の下限を下回っています", low_warning: "注意の下限を下回っています", high_warning: "注意の上限を超えています", high_alarm: "警報の上限を超えています",
  yes: "はい", no: "いいえ", module: "モジュール{0}", fan: "ファン{0}", psu: "電源{0}", rail: "レール{0}", channel: "チャンネル{0}",
  loading: "物理量の一覧を読み込んでいます…", tooOld: "このサーバーはまだ対応していません。SYNWAVE-SERVERを更新してください。",
  failed: "物理量の一覧を読み込めませんでした。", retry: "再試行", none: "この種類の測定値はサーバーから届いていません。",
  history: "サーバーが保存した履歴", reading: "測定値", period: "期間", h1: "1時間", h6: "6時間", h24: "24時間", d7: "7日間", show: "表示", exportCsv: "CSVを書き出す", noHistory: "この期間にサーバーが保存した有効な値はありません。", range: "最小 {0}、最大 {1}。{2} から {3} まで。", truncated: "ファイルには最初の100000行だけが含まれます。", noHistoryRoute: "このサーバーは履歴を保存しません。SYNWAVE-SERVERを更新してください。", historyFailed: "履歴を読み込めませんでした。",
  rail_compute: "演算部", rail_fpga: "FPGA", rail_general: "共通", rail_dac_module: "DACモジュール", rail_safety: "安全",
  load_NONE: "なし", load_USB_SERVICE: "サービスUSB", load_USB_SERVICE_AND_LEDS: "サービスUSBと前面LED",
};

const zh: PanelTexts = {
  intro: "按到达顺序显示设备读数。标记为模拟的读数并非来自硬件；没有数值的读数按无数据显示，绝不显示为零。",
  limits: "限值为临时监视默认值，未在硬件上验证。它们不提供保护：硬件保护独立工作。",
  trend: "自打开此页面以来：最低 {0}，最高 {1}", noTrend: "读数还不足以绘制曲线。",
  low_alarm: "低于报警下限", low_warning: "低于预警下限", high_warning: "高于预警上限", high_alarm: "高于报警上限",
  yes: "是", no: "否", module: "模块 {0}", fan: "风扇 {0}", psu: "电源 {0}", rail: "供电轨 {0}", channel: "通道 {0}",
  loading: "正在读取物理量目录…", tooOld: "此服务器尚不提供该功能。请更新 SYNWAVE-SERVER。",
  failed: "无法读取物理量目录。", retry: "重试", none: "服务器没有发送此类读数。",
  history: "服务器保存的历史记录", reading: "读数", period: "时间段", h1: "1 小时", h6: "6 小时", h24: "24 小时", d7: "7 天", show: "显示", exportCsv: "导出 CSV", noHistory: "服务器在此时间段内没有保存有效数值。", range: "最低 {0}，最高 {1}。从 {2} 到 {3}。", truncated: "文件只包含前 100000 行。", noHistoryRoute: "此服务器不保存历史记录。请更新 SYNWAVE-SERVER。", historyFailed: "无法读取历史记录。",
  rail_compute: "计算", rail_fpga: "FPGA", rail_general: "通用", rail_dac_module: "DAC 模块", rail_safety: "安全",
  load_NONE: "无", load_USB_SERVICE: "维护 USB", load_USB_SERVICE_AND_LEDS: "维护 USB 和前面板 LED",
};

const pt: PanelTexts = {
  intro: "As leituras do equipamento à medida que chegam. Uma leitura marcada como simulada não vem do hardware, e uma sem valor é mostrada como tal, nunca como zero.",
  limits: "Os limites são valores de vigilância provisórios, não validados em hardware. Não protegem nada: a proteção do hardware é independente.",
  trend: "Desde que esta página foi aberta: mínimo {0}, máximo {1}", noTrend: "Ainda não há leituras suficientes para um gráfico.",
  low_alarm: "Abaixo do limite de alarme", low_warning: "Abaixo do limite de aviso", high_warning: "Acima do limite de aviso", high_alarm: "Acima do limite de alarme",
  yes: "Sim", no: "Não", module: "Módulo {0}", fan: "Ventoinha {0}", psu: "Fonte {0}", rail: "Linha {0}", channel: "Canal {0}",
  loading: "A ler o catálogo de grandezas…", tooOld: "Este servidor ainda não oferece isto. Atualize o SYNWAVE-SERVER.",
  failed: "Não foi possível ler o catálogo de grandezas.", retry: "Tentar de novo", none: "O servidor não envia nenhuma leitura deste tipo.",
  history: "Histórico guardado pelo servidor", reading: "Leitura", period: "Período", h1: "1 hora", h6: "6 horas", h24: "24 horas", d7: "7 dias", show: "Ver", exportCsv: "Exportar CSV", noHistory: "O servidor não guardou nenhum valor válido neste período.", range: "Mínimo {0}, máximo {1}. De {2} a {3}.", truncated: "O ficheiro contém apenas as primeiras 100000 linhas.", noHistoryRoute: "Este servidor não guarda histórico. Atualize o SYNWAVE-SERVER.", historyFailed: "Não foi possível ler o histórico.",
  rail_compute: "de computação", rail_fpga: "da FPGA", rail_general: "geral", rail_dac_module: "do módulo DAC", rail_safety: "de segurança",
  load_NONE: "Nenhuma", load_USB_SERVICE: "USB de serviço", load_USB_SERVICE_AND_LEDS: "USB de serviço e LED frontais",
};

export const PANEL_TEXT: Record<Language, PanelTexts> = { en, es, de, fr, it, ja, zh, pt };
