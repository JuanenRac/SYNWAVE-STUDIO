// =============================================================================
// SYNWAVE - src/chainText.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The texts of the DAB chain card (encoder and multiplexer service), in the eight languages.
import type { Language } from "./i18n";

const en = {
  title: "DAB chain (encoder and multiplexer)",
  intro: "The service of the computer of the server, in software: nothing is on air. Without current statistics everything is unknown.",
  link: "Statistics", link_ok: "Current", link_stale: "Old: unknown", link_unreadable: "Cannot be read: unknown",
  link_invalid: "Not understood: unknown", link_old: "Stopped arriving: unknown",
  age: "Age", state: "Service", starting: "Starting", running: "Running", degraded: "Degraded", stopped: "Stopped", waiting: "Waiting to start again",
  ensemble: "Ensemble", shortLabel: "Short label", frames: "Frames", restarts: "Restarts", stalls: "Stalls", alarms: "Alarms",
  subchannel: "Sub-channel", source: "Source", input: "Input", underruns: "Underruns", encoderFrames: "Encoder frames",
  program: "Program", lastExit: "Last exit code",
  silence: "Silence", external: "External encoder", file: "File", none: "None", ok: "Data arriving", stale: "No data", buffering: "Buffering", silent: "Zeros",
};

export type ChainTexts = typeof en;

const es: ChainTexts = {
  title: "Cadena DAB (codificador y multiplexor)",
  intro: "El servicio del ordenador del servidor, por software: nada está en el aire. Sin estadísticas actuales todo es desconocido.",
  link: "Estadísticas", link_ok: "Actuales", link_stale: "Antiguas: desconocido", link_unreadable: "No se pueden leer: desconocido",
  link_invalid: "No se entienden: desconocido", link_old: "Dejaron de llegar: desconocido",
  age: "Antigüedad", state: "Servicio", starting: "Arrancando", running: "En marcha", degraded: "Degradado", stopped: "Parado", waiting: "Esperando para arrancar de nuevo",
  ensemble: "Conjunto", shortLabel: "Etiqueta corta", frames: "Tramas", restarts: "Reinicios", stalls: "Bloqueos", alarms: "Alarmas",
  subchannel: "Subcanal", source: "Origen", input: "Entrada", underruns: "Faltas de datos", encoderFrames: "Tramas del codificador",
  program: "Programa", lastExit: "Último código de salida",
  silence: "Silencio", external: "Codificador externo", file: "Fichero", none: "Ninguno", ok: "Llegan datos", stale: "Sin datos", buffering: "Llenando el búfer", silent: "Ceros",
};

const de: ChainTexts = {
  title: "DAB-Kette (Encoder und Multiplexer)",
  intro: "Der Dienst auf dem Rechner des Servers, in Software: Nichts wird gesendet. Ohne aktuelle Statistik ist alles unbekannt.",
  link: "Statistik", link_ok: "Aktuell", link_stale: "Veraltet: unbekannt", link_unreadable: "Nicht lesbar: unbekannt",
  link_invalid: "Nicht verständlich: unbekannt", link_old: "Kommt nicht mehr an: unbekannt",
  age: "Alter", state: "Dienst", starting: "Startet", running: "Läuft", degraded: "Eingeschränkt", stopped: "Angehalten", waiting: "Wartet auf den Neustart",
  ensemble: "Ensemble", shortLabel: "Kurzbezeichnung", frames: "Rahmen", restarts: "Neustarts", stalls: "Stillstände", alarms: "Alarme",
  subchannel: "Subkanal", source: "Quelle", input: "Eingang", underruns: "Datenlücken", encoderFrames: "Rahmen des Encoders",
  program: "Programm", lastExit: "Letzter Rückgabecode",
  silence: "Stille", external: "Externer Encoder", file: "Datei", none: "Keine", ok: "Daten kommen an", stale: "Keine Daten", buffering: "Puffert", silent: "Nullen",
};

const fr: ChainTexts = {
  title: "Chaîne DAB (encodeur et multiplexeur)",
  intro: "Le service de l'ordinateur du serveur, en logiciel : rien n'est à l'antenne. Sans statistiques actuelles, tout est inconnu.",
  link: "Statistiques", link_ok: "Actuelles", link_stale: "Anciennes : inconnu", link_unreadable: "Illisibles : inconnu",
  link_invalid: "Non comprises : inconnu", link_old: "N'arrivent plus : inconnu",
  age: "Ancienneté", state: "Service", starting: "Démarrage", running: "En marche", degraded: "Dégradé", stopped: "Arrêté", waiting: "En attente de redémarrage",
  ensemble: "Ensemble", shortLabel: "Libellé court", frames: "Trames", restarts: "Redémarrages", stalls: "Blocages", alarms: "Alarmes",
  subchannel: "Sous-canal", source: "Source", input: "Entrée", underruns: "Manques de données", encoderFrames: "Trames de l'encodeur",
  program: "Programme", lastExit: "Dernier code de sortie",
  silence: "Silence", external: "Encodeur externe", file: "Fichier", none: "Aucune", ok: "Les données arrivent", stale: "Pas de données", buffering: "Mise en tampon", silent: "Zéros",
};

const it: ChainTexts = {
  title: "Catena DAB (codificatore e multiplatore)",
  intro: "Il servizio del computer del server, in software: nulla è in onda. Senza statistiche attuali tutto è sconosciuto.",
  link: "Statistiche", link_ok: "Attuali", link_stale: "Vecchie: sconosciuto", link_unreadable: "Non leggibili: sconosciuto",
  link_invalid: "Non comprensibili: sconosciuto", link_old: "Non arrivano più: sconosciuto",
  age: "Età", state: "Servizio", starting: "In avvio", running: "In funzione", degraded: "Degradato", stopped: "Fermo", waiting: "In attesa di riavvio",
  ensemble: "Ensemble", shortLabel: "Etichetta breve", frames: "Trame", restarts: "Riavvii", stalls: "Blocchi", alarms: "Allarmi",
  subchannel: "Sottocanale", source: "Sorgente", input: "Ingresso", underruns: "Mancanze di dati", encoderFrames: "Trame del codificatore",
  program: "Programma", lastExit: "Ultimo codice di uscita",
  silence: "Silenzio", external: "Codificatore esterno", file: "File", none: "Nessuna", ok: "I dati arrivano", stale: "Nessun dato", buffering: "Bufferizzazione", silent: "Zeri",
};

const ja: ChainTexts = {
  title: "DABチェーン（エンコーダーとマルチプレクサー）",
  intro: "サーバーのコンピューターで動くソフトウェアのサービスです。電波は出ていません。最新の統計がなければすべて不明です。",
  link: "統計", link_ok: "最新", link_stale: "古い: 不明", link_unreadable: "読み取れない: 不明",
  link_invalid: "解釈できない: 不明", link_old: "届かなくなった: 不明",
  age: "経過時間", state: "サービス", starting: "起動中", running: "稼働中", degraded: "低下", stopped: "停止", waiting: "再起動待ち",
  ensemble: "アンサンブル", shortLabel: "短いラベル", frames: "フレーム", restarts: "再起動", stalls: "停滞", alarms: "アラーム",
  subchannel: "サブチャンネル", source: "ソース", input: "入力", underruns: "データ不足", encoderFrames: "エンコーダーのフレーム",
  program: "プログラム", lastExit: "最後の終了コード",
  silence: "無音", external: "外部エンコーダー", file: "ファイル", none: "なし", ok: "データ受信中", stale: "データなし", buffering: "バッファリング中", silent: "ゼロ",
};

const zh: ChainTexts = {
  title: "DAB 链路（编码器和复用器）",
  intro: "服务器所在计算机上的软件服务：没有任何信号发射。没有当前统计数据时，一切均为未知。",
  link: "统计数据", link_ok: "当前", link_stale: "过旧：未知", link_unreadable: "无法读取：未知",
  link_invalid: "无法理解：未知", link_old: "已停止到达：未知",
  age: "数据时长", state: "服务", starting: "启动中", running: "运行中", degraded: "降级", stopped: "已停止", waiting: "等待重新启动",
  ensemble: "复合体", shortLabel: "短标签", frames: "帧", restarts: "重启次数", stalls: "停滞次数", alarms: "告警",
  subchannel: "子通道", source: "来源", input: "输入", underruns: "数据不足", encoderFrames: "编码器帧数",
  program: "程序", lastExit: "上次退出代码",
  silence: "静音", external: "外部编码器", file: "文件", none: "无", ok: "数据到达中", stale: "无数据", buffering: "缓冲中", silent: "全零",
};

const pt: ChainTexts = {
  title: "Cadeia DAB (codificador e multiplexador)",
  intro: "O serviço do computador do servidor, em software: nada está no ar. Sem estatísticas atuais tudo é desconhecido.",
  link: "Estatísticas", link_ok: "Atuais", link_stale: "Antigas: desconhecido", link_unreadable: "Não se conseguem ler: desconhecido",
  link_invalid: "Não se entendem: desconhecido", link_old: "Deixaram de chegar: desconhecido",
  age: "Antiguidade", state: "Serviço", starting: "A arrancar", running: "Em funcionamento", degraded: "Degradado", stopped: "Parado", waiting: "À espera de arrancar de novo",
  ensemble: "Conjunto", shortLabel: "Etiqueta curta", frames: "Tramas", restarts: "Reinícios", stalls: "Bloqueios", alarms: "Alarmes",
  subchannel: "Subcanal", source: "Origem", input: "Entrada", underruns: "Faltas de dados", encoderFrames: "Tramas do codificador",
  program: "Programa", lastExit: "Último código de saída",
  silence: "Silêncio", external: "Codificador externo", file: "Ficheiro", none: "Nenhuma", ok: "Chegam dados", stale: "Sem dados", buffering: "A encher o buffer", silent: "Zeros",
};

export const CHAIN_TEXT: Record<Language, ChainTexts> = { en, es, de, fr, it, ja, zh, pt };
