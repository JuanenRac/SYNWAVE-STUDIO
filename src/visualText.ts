// =============================================================================
// SYNWAVE - src/visualText.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The words of the drawings: folded help, diagrams of the chain, rings and tiles.
import type { Language } from "./i18n";

const english = {
  about: "What is this", more: "Details", chains: "Signal chain", chainFm: "FM chain", chainDab: "DAB chain",
  chainTime: "Time reference", chainNet: "Connections", chainArm: "Emission steps", pick: "Choose a block to see its figures.",
  source: "Source", processing: "Processing", rds: "RDS", encoder: "Encoder", multiplex: "Multiplex", modulator: "Modulator", amplifier: "Amplifier", output: "Output",
  reference: "Reference", browser: "This browser", server: "Server", stations: "Stations", reception: "Reception", phones: "Phones",
  ok: "Working", off: "Off", warn: "Attention", alarm: "Fault", none: "No data",
  stepDisarmed: "Disarmed", stepArmed: "Armed", stepOnAir: "On air",
  allReadings: "All readings", used: "Used", free: "Free", memory: "Memory", disk: "Disk", load: "Load", services: "Services",
  active: "Active", trend: "Trend of this session", passed: "Passed",
};

export type VisualTexts = typeof english;

export const VISUAL_TEXT: Record<Language, VisualTexts> = {
  en: english,
  es: {
    about: "Qué es esto", more: "Detalles", chains: "Cadena de señal", chainFm: "Cadena FM", chainDab: "Cadena DAB",
    chainTime: "Referencia de tiempo", chainNet: "Conexiones", chainArm: "Pasos de emisión", pick: "Elige un bloque para ver sus cifras.",
    source: "Fuente", processing: "Proceso", rds: "RDS", encoder: "Codificador", multiplex: "Múltiplex", modulator: "Modulador", amplifier: "Amplificador", output: "Salida",
    reference: "Referencia", browser: "Este navegador", server: "Servidor", stations: "Emisoras", reception: "Recepción", phones: "Teléfonos",
    ok: "Funcionando", off: "Apagado", warn: "Atención", alarm: "Fallo", none: "Sin datos",
    stepDisarmed: "Desarmado", stepArmed: "Armado", stepOnAir: "En antena",
    allReadings: "Todas las lecturas", used: "Usado", free: "Libre", memory: "Memoria", disk: "Disco", load: "Carga", services: "Servicios",
    active: "Activas", trend: "Evolución de esta sesión", passed: "Correctas",
  },
  de: {
    about: "Was ist das", more: "Details", chains: "Signalkette", chainFm: "FM-Kette", chainDab: "DAB-Kette",
    chainTime: "Zeitreferenz", chainNet: "Verbindungen", chainArm: "Schritte der Aussendung", pick: "Einen Block wählen, um seine Werte zu sehen.",
    source: "Quelle", processing: "Aufbereitung", rds: "RDS", encoder: "Encoder", multiplex: "Multiplex", modulator: "Modulator", amplifier: "Verstärker", output: "Ausgang",
    reference: "Referenz", browser: "Dieser Browser", server: "Server", stations: "Programme", reception: "Empfang", phones: "Telefone",
    ok: "In Betrieb", off: "Aus", warn: "Achtung", alarm: "Fehler", none: "Keine Daten",
    stepDisarmed: "Unscharf", stepArmed: "Scharf", stepOnAir: "Auf Sendung",
    allReadings: "Alle Messwerte", used: "Belegt", free: "Frei", memory: "Speicher", disk: "Datenträger", load: "Last", services: "Dienste",
    active: "Aktiv", trend: "Verlauf dieser Sitzung", passed: "Bestanden",
  },
  fr: {
    about: "Qu'est-ce que c'est", more: "Détails", chains: "Chaîne du signal", chainFm: "Chaîne FM", chainDab: "Chaîne DAB",
    chainTime: "Référence de temps", chainNet: "Connexions", chainArm: "Étapes de l'émission", pick: "Choisissez un bloc pour voir ses chiffres.",
    source: "Source", processing: "Traitement", rds: "RDS", encoder: "Encodeur", multiplex: "Multiplex", modulator: "Modulateur", amplifier: "Amplificateur", output: "Sortie",
    reference: "Référence", browser: "Ce navigateur", server: "Serveur", stations: "Stations", reception: "Réception", phones: "Téléphones",
    ok: "En marche", off: "Arrêté", warn: "Attention", alarm: "Défaut", none: "Pas de données",
    stepDisarmed: "Désarmé", stepArmed: "Armé", stepOnAir: "À l'antenne",
    allReadings: "Toutes les mesures", used: "Utilisé", free: "Libre", memory: "Mémoire", disk: "Disque", load: "Charge", services: "Services",
    active: "Actives", trend: "Évolution de cette session", passed: "Réussis",
  },
  it: {
    about: "Che cos'è", more: "Dettagli", chains: "Catena del segnale", chainFm: "Catena FM", chainDab: "Catena DAB",
    chainTime: "Riferimento orario", chainNet: "Collegamenti", chainArm: "Passi dell'emissione", pick: "Scegli un blocco per vederne i valori.",
    source: "Sorgente", processing: "Elaborazione", rds: "RDS", encoder: "Codificatore", multiplex: "Multiplex", modulator: "Modulatore", amplifier: "Amplificatore", output: "Uscita",
    reference: "Riferimento", browser: "Questo browser", server: "Server", stations: "Emittenti", reception: "Ricezione", phones: "Telefoni",
    ok: "In funzione", off: "Spento", warn: "Attenzione", alarm: "Guasto", none: "Nessun dato",
    stepDisarmed: "Disarmato", stepArmed: "Armato", stepOnAir: "In onda",
    allReadings: "Tutte le letture", used: "Usato", free: "Libero", memory: "Memoria", disk: "Disco", load: "Carico", services: "Servizi",
    active: "Attivi", trend: "Andamento di questa sessione", passed: "Superati",
  },
  ja: {
    about: "この画面について", more: "詳細", chains: "信号の流れ", chainFm: "FM の信号経路", chainDab: "DAB の信号経路",
    chainTime: "時刻基準", chainNet: "接続", chainArm: "送信の手順", pick: "ブロックを選ぶと数値を表示します。",
    source: "音源", processing: "処理", rds: "RDS", encoder: "エンコーダー", multiplex: "多重化", modulator: "変調器", amplifier: "増幅器", output: "出力",
    reference: "基準", browser: "このブラウザー", server: "サーバー", stations: "放送局", reception: "受信", phones: "電話",
    ok: "動作中", off: "停止", warn: "注意", alarm: "故障", none: "データなし",
    stepDisarmed: "非待機", stepArmed: "送信待機", stepOnAir: "送信中",
    allReadings: "すべての測定値", used: "使用中", free: "空き", memory: "メモリ", disk: "ディスク", load: "負荷", services: "サービス",
    active: "発生中", trend: "このセッションの推移", passed: "合格",
  },
  zh: {
    about: "这是什么", more: "详情", chains: "信号链路", chainFm: "FM 链路", chainDab: "DAB 链路",
    chainTime: "时间基准", chainNet: "连接", chainArm: "发射步骤", pick: "选择一个模块查看其数值。",
    source: "音源", processing: "处理", rds: "RDS", encoder: "编码器", multiplex: "复用", modulator: "调制器", amplifier: "功放", output: "输出",
    reference: "基准", browser: "本浏览器", server: "服务器", stations: "电台", reception: "接收", phones: "手机",
    ok: "运行中", off: "关闭", warn: "注意", alarm: "故障", none: "无数据",
    stepDisarmed: "未待发", stepArmed: "已待发", stepOnAir: "播出中",
    allReadings: "全部读数", used: "已用", free: "可用", memory: "内存", disk: "磁盘", load: "负载", services: "业务",
    active: "活动中", trend: "本次会话的走势", passed: "通过",
  },
  pt: {
    about: "O que é isto", more: "Detalhes", chains: "Cadeia de sinal", chainFm: "Cadeia FM", chainDab: "Cadeia DAB",
    chainTime: "Referência de tempo", chainNet: "Ligações", chainArm: "Passos da emissão", pick: "Escolha um bloco para ver os seus valores.",
    source: "Fonte", processing: "Processamento", rds: "RDS", encoder: "Codificador", multiplex: "Multiplex", modulator: "Modulador", amplifier: "Amplificador", output: "Saída",
    reference: "Referência", browser: "Este navegador", server: "Servidor", stations: "Estações", reception: "Receção", phones: "Telemóveis",
    ok: "A funcionar", off: "Desligado", warn: "Atenção", alarm: "Avaria", none: "Sem dados",
    stepDisarmed: "Desarmado", stepArmed: "Armado", stepOnAir: "No ar",
    allReadings: "Todas as leituras", used: "Usado", free: "Livre", memory: "Memória", disk: "Disco", load: "Carga", services: "Serviços",
    active: "Ativos", trend: "Evolução desta sessão", passed: "Aprovados",
  },
};
