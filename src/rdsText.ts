// =============================================================================
// SYNWAVE - src/rdsText.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The texts of the RDS area in the eight languages of Studio. The type makes a
// missing text a type error.
import type { Language } from "./i18n";

const en = {
  intro: "The RDS data of the FM signal. Nothing here arms or starts the transmitter.",
  notLinked: "The server does not send these settings to an encoder yet, and they have not been checked on any receiver.",
  tooOld: "This server does not offer this yet. Update SYNWAVE-SERVER.",
  onAir: "Values the encoder would take", off: "RDS is switched off", altered: "Characters RDS cannot carry were changed in a text of the programme.",
  enabled: "RDS on", pi: "PI (4 hexadecimal digits)", ps: "PS (station name)", radiotext: "RadioText", pty: "Programme type, PTY (0 to 31)",
  tp: "Traffic programme (TP)", ta: "Traffic announcement (TA)", music: "Music (unchecked: speech)", clockTime: "Send clock and date",
  af: "Alternative frequencies in MHz, separated by spaces", follow: "Take name, text and traffic announcement from the programme",
  stations: "Other stations (EON)", own: "This station", yes: "On", no: "Off", byHand: "by hand", byProgramme: "by the programme",
  announce: "Start announcement", stop: "Stop announcement", minutes: "Minutes", until: "until", announcements: "Traffic announcements",
  noCarriers: "No station is set as one that carries traffic announcements.",
  edit: "Settings", addStation: "Add station", remove: "Remove", save: "Save settings", discard: "Discard changes", saved: "Settings saved",
  unsaved: "Changes not saved", changedElsewhere: "The settings changed on the server. Discard your changes to see them.",
  problems: "The settings were not saved:", badValue: "value not accepted", encoderText: "Settings text for the encoder",
};

export type RdsTexts = typeof en;

const es: RdsTexts = {
  intro: "Los datos RDS de la señal de FM. Nada aquí arma ni inicia el transmisor.",
  notLinked: "El servidor todavía no envía estos ajustes a un codificador, y no se han comprobado en ningún receptor.",
  tooOld: "Este servidor todavía no ofrece esto. Actualice SYNWAVE-SERVER.",
  onAir: "Valores que tomaría el codificador", off: "El RDS está apagado", altered: "Se han cambiado en un texto de la programación caracteres que el RDS no puede llevar.",
  enabled: "RDS encendido", pi: "PI (4 cifras hexadecimales)", ps: "PS (nombre de la emisora)", radiotext: "RadioText", pty: "Tipo de programa, PTY (0 a 31)",
  tp: "Emisora con información de tráfico (TP)", ta: "Aviso de tráfico (TA)", music: "Música (sin marcar: voz)", clockTime: "Enviar fecha y hora",
  af: "Frecuencias alternativas en MHz, separadas por espacios", follow: "Tomar de la programación el nombre, el texto y el aviso de tráfico",
  stations: "Otras emisoras (EON)", own: "Esta emisora", yes: "Activado", no: "Desactivado", byHand: "a mano", byProgramme: "por la programación",
  announce: "Iniciar aviso", stop: "Terminar aviso", minutes: "Minutos", until: "hasta", announcements: "Avisos de tráfico",
  noCarriers: "Ninguna emisora está marcada como emisora con información de tráfico.",
  edit: "Ajustes", addStation: "Añadir emisora", remove: "Quitar", save: "Guardar ajustes", discard: "Descartar cambios", saved: "Ajustes guardados",
  unsaved: "Cambios sin guardar", changedElsewhere: "Los ajustes han cambiado en el servidor. Descarte sus cambios para verlos.",
  problems: "Los ajustes no se han guardado:", badValue: "valor no aceptado", encoderText: "Texto de ajustes para el codificador",
};

const de: RdsTexts = {
  intro: "Die RDS-Daten des UKW-Signals. Nichts hier macht den Sender scharf oder startet ihn.",
  notLinked: "Der Server sendet diese Einstellungen noch nicht an einen Encoder, und sie wurden an keinem Empfänger geprüft.",
  tooOld: "Dieser Server bietet das noch nicht an. Aktualisieren Sie SYNWAVE-SERVER.",
  onAir: "Werte, die der Encoder übernehmen würde", off: "RDS ist ausgeschaltet", altered: "In einem Text des Programms wurden Zeichen ersetzt, die RDS nicht übertragen kann.",
  enabled: "RDS ein", pi: "PI (4 Hexadezimalziffern)", ps: "PS (Sendername)", radiotext: "RadioText", pty: "Programmart, PTY (0 bis 31)",
  tp: "Verkehrsfunksender (TP)", ta: "Verkehrsdurchsage (TA)", music: "Musik (abgewählt: Sprache)", clockTime: "Uhrzeit und Datum senden",
  af: "Alternativfrequenzen in MHz, durch Leerzeichen getrennt", follow: "Name, Text und Verkehrsdurchsage aus dem Programm übernehmen",
  stations: "Andere Sender (EON)", own: "Dieser Sender", yes: "Aktiv", no: "Inaktiv", byHand: "von Hand", byProgramme: "durch das Programm",
  announce: "Durchsage beginnen", stop: "Durchsage beenden", minutes: "Minuten", until: "bis", announcements: "Verkehrsdurchsagen",
  noCarriers: "Kein Sender ist als Verkehrsfunksender eingestellt.",
  edit: "Einstellungen", addStation: "Sender hinzufügen", remove: "Entfernen", save: "Einstellungen speichern", discard: "Änderungen verwerfen", saved: "Einstellungen gespeichert",
  unsaved: "Nicht gespeicherte Änderungen", changedElsewhere: "Die Einstellungen wurden auf dem Server geändert. Verwerfen Sie Ihre Änderungen, um sie zu sehen.",
  problems: "Die Einstellungen wurden nicht gespeichert:", badValue: "Wert nicht angenommen", encoderText: "Einstellungstext für den Encoder",
};

const fr: RdsTexts = {
  intro: "Les données RDS du signal FM. Rien ici n'arme ni ne démarre l'émetteur.",
  notLinked: "Le serveur n'envoie pas encore ces réglages à un encodeur, et ils n'ont été vérifiés sur aucun récepteur.",
  tooOld: "Ce serveur ne propose pas encore cela. Mettez à jour SYNWAVE-SERVER.",
  onAir: "Valeurs que l'encodeur prendrait", off: "Le RDS est désactivé", altered: "Des caractères que le RDS ne peut pas transporter ont été remplacés dans un texte du programme.",
  enabled: "RDS activé", pi: "PI (4 chiffres hexadécimaux)", ps: "PS (nom de la station)", radiotext: "RadioText", pty: "Type de programme, PTY (0 à 31)",
  tp: "Station d'information routière (TP)", ta: "Annonce routière (TA)", music: "Musique (non coché : parole)", clockTime: "Envoyer l'heure et la date",
  af: "Fréquences alternatives en MHz, séparées par des espaces", follow: "Reprendre du programme le nom, le texte et l'annonce routière",
  stations: "Autres stations (EON)", own: "Cette station", yes: "Active", no: "Inactive", byHand: "à la main", byProgramme: "par le programme",
  announce: "Commencer l'annonce", stop: "Terminer l'annonce", minutes: "Durée en minutes", until: "jusqu'à", announcements: "Annonces routières",
  noCarriers: "Aucune station n'est réglée comme station d'information routière.",
  edit: "Réglages", addStation: "Ajouter une station", remove: "Retirer", save: "Enregistrer les réglages", discard: "Abandonner les changements", saved: "Réglages enregistrés",
  unsaved: "Changements non enregistrés", changedElsewhere: "Les réglages ont changé sur le serveur. Abandonnez vos changements pour les voir.",
  problems: "Les réglages n'ont pas été enregistrés :", badValue: "valeur refusée", encoderText: "Texte de réglages pour l'encodeur",
};

const it: RdsTexts = {
  intro: "I dati RDS del segnale FM. Qui nulla arma o avvia il trasmettitore.",
  notLinked: "Il server non invia ancora queste impostazioni a un codificatore e non sono state verificate su alcun ricevitore.",
  tooOld: "Questo server non offre ancora questa funzione. Aggiornare SYNWAVE-SERVER.",
  onAir: "Valori che prenderebbe il codificatore", off: "L'RDS è spento", altered: "In un testo del palinsesto sono stati cambiati caratteri che l'RDS non può trasportare.",
  enabled: "RDS acceso", pi: "PI (4 cifre esadecimali)", ps: "PS (nome dell'emittente)", radiotext: "RadioText", pty: "Tipo di programma, PTY (da 0 a 31)",
  tp: "Emittente con notiziari sul traffico (TP)", ta: "Annuncio sul traffico (TA)", music: "Musica (non spuntato: parlato)", clockTime: "Invia data e ora",
  af: "Frequenze alternative in MHz, separate da spazi", follow: "Prendi dal palinsesto nome, testo e annuncio sul traffico",
  stations: "Altre emittenti (EON)", own: "Questa emittente", yes: "Attivo", no: "Non attivo", byHand: "a mano", byProgramme: "dal palinsesto",
  announce: "Inizia annuncio", stop: "Termina annuncio", minutes: "Minuti", until: "fino a", announcements: "Annunci sul traffico",
  noCarriers: "Nessuna emittente è impostata come emittente con notiziari sul traffico.",
  edit: "Impostazioni", addStation: "Aggiungi emittente", remove: "Rimuovi", save: "Salva le impostazioni", discard: "Annulla le modifiche", saved: "Impostazioni salvate",
  unsaved: "Modifiche non salvate", changedElsewhere: "Le impostazioni sono cambiate sul server. Annullare le proprie modifiche per vederle.",
  problems: "Le impostazioni non sono state salvate:", badValue: "valore non accettato", encoderText: "Testo delle impostazioni per il codificatore",
};

const ja: RdsTexts = {
  intro: "FM 信号の RDS データです。ここでの操作が送信機を起動することはありません。",
  notLinked: "サーバーはまだこの設定をエンコーダーに送りません。受信機での確認もされていません。",
  tooOld: "このサーバーはまだこの機能に対応していません。SYNWAVE-SERVER を更新してください。",
  onAir: "エンコーダーが受け取る値", off: "RDS はオフです", altered: "番組のテキストのうち、RDS で送れない文字を置き換えました。",
  enabled: "RDS オン", pi: "PI（16 進 4 桁）", ps: "PS（局名）", radiotext: "ラジオテキスト", pty: "番組種別 PTY（0〜31）",
  tp: "交通情報局（TP）", ta: "交通情報（TA）", music: "音楽（オフは会話）", clockTime: "日付と時刻を送る",
  af: "代替周波数（MHz、空白区切り）", follow: "局名・テキスト・交通情報を番組から取り込む",
  stations: "他の局（EON）", own: "この局", yes: "放送中", no: "なし", byHand: "手動", byProgramme: "番組による",
  announce: "交通情報を開始", stop: "交通情報を終了", minutes: "時間（分）", until: "終了予定", announcements: "交通情報の放送",
  noCarriers: "交通情報局に設定された局はありません。",
  edit: "設定", addStation: "局を追加", remove: "削除", save: "設定を保存", discard: "変更を破棄", saved: "設定を保存しました",
  unsaved: "未保存の変更があります", changedElsewhere: "サーバー上の設定が変わりました。表示するには変更を破棄してください。",
  problems: "設定は保存されませんでした：", badValue: "値が受け付けられません", encoderText: "エンコーダー用の設定テキスト",
};

const zh: RdsTexts = {
  intro: "FM 信号的 RDS 数据。此处的任何操作都不会启动发射机。",
  notLinked: "服务器尚未将这些设置发送给编码器，也未在任何接收机上验证过。",
  tooOld: "此服务器尚不支持此功能。请更新 SYNWAVE-SERVER。",
  onAir: "编码器将采用的值", off: "RDS 已关闭", altered: "节目文本中 RDS 无法传送的字符已被替换。",
  enabled: "启用 RDS", pi: "PI（4 位十六进制）", ps: "PS（电台名称）", radiotext: "广播文本", pty: "节目类型 PTY（0 到 31）",
  tp: "交通信息电台（TP）", ta: "交通播报（TA）", music: "音乐（不勾选为语音）", clockTime: "发送日期和时间",
  af: "备用频率（MHz，用空格分隔）", follow: "从节目表取得名称、文本和交通播报",
  stations: "其他电台（EON）", own: "本台", yes: "进行中", no: "无", byHand: "手动", byProgramme: "按节目表",
  announce: "开始播报", stop: "结束播报", minutes: "分钟", until: "截至", announcements: "交通播报",
  noCarriers: "没有任何电台被设为交通信息电台。",
  edit: "设置", addStation: "添加电台", remove: "删除", save: "保存设置", discard: "放弃更改", saved: "设置已保存",
  unsaved: "更改尚未保存", changedElsewhere: "服务器上的设置已更改。请放弃您的更改后查看。",
  problems: "设置未保存：", badValue: "值不被接受", encoderText: "供编码器使用的设置文本",
};

const pt: RdsTexts = {
  intro: "Os dados RDS do sinal de FM. Nada aqui arma nem inicia o emissor.",
  notLinked: "O servidor ainda não envia estas definições a um codificador, e não foram verificadas em nenhum recetor.",
  tooOld: "Este servidor ainda não disponibiliza isto. Atualize o SYNWAVE-SERVER.",
  onAir: "Valores que o codificador usaria", off: "O RDS está desligado", altered: "Num texto da programação foram trocados caracteres que o RDS não consegue transportar.",
  enabled: "RDS ligado", pi: "PI (4 algarismos hexadecimais)", ps: "PS (nome da estação)", radiotext: "RadioText", pty: "Tipo de programa, PTY (0 a 31)",
  tp: "Estação com informação de trânsito (TP)", ta: "Aviso de trânsito (TA)", music: "Música (desmarcado: voz)", clockTime: "Enviar data e hora",
  af: "Frequências alternativas em MHz, separadas por espaços", follow: "Obter da programação o nome, o texto e o aviso de trânsito",
  stations: "Outras estações (EON)", own: "Esta estação", yes: "Ativo", no: "Inativo", byHand: "à mão", byProgramme: "pela programação",
  announce: "Iniciar aviso", stop: "Terminar aviso", minutes: "Minutos", until: "até", announcements: "Avisos de trânsito",
  noCarriers: "Nenhuma estação está definida como estação com informação de trânsito.",
  edit: "Definições", addStation: "Acrescentar estação", remove: "Retirar", save: "Guardar definições", discard: "Abandonar as alterações", saved: "Definições guardadas",
  unsaved: "Alterações por guardar", changedElsewhere: "As definições mudaram no servidor. Abandone as suas alterações para as ver.",
  problems: "As definições não foram guardadas:", badValue: "valor não aceite", encoderText: "Texto de definições para o codificador",
};

export const RDS_TEXT: Record<Language, RdsTexts> = { en, es, de, fr, it, ja, zh, pt };
