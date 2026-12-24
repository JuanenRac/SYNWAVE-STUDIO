// =============================================================================
// SYNWAVE - src/emissionText.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The texts of the emission screen (arm, activate, stop), in the eight languages
// of Studio. The type makes a missing text a type error.
import type { Language } from "./i18n";

const en = {
  title: "Emission", simulated: "Simulated: nothing is transmitted.",
  intro: "Emission takes two steps: ask to arm, read the summary, then confirm the activation. Stop is always available.",
  off: "Arming is switched off on this server (SYNWAVE_ARM_ENABLED). Stop stays available.",
  tooOld: "This server does not offer arming. Update SYNWAVE-SERVER.",
  unknownSwitch: "The server has not said yet whether arming is switched on.",
  unit: "Unit", canon_DISARMED_READY: "Disarmed, ready", canon_ARMED_MUTED: "Armed, muted", canon_TX_ACTIVE: "On air (simulated)", canon_FAULT_LATCHED: "Fault latched",
  stop: "Stop", stopSent: "Stop asked. Check the RF condition.",
  destination: "Destination", dest_LOAD: "Dummy load", dest_ANTENNA: "Antenna",
  arm: "Ask to arm", armConfirm: "Ask to arm the simulated transmitter? It stays muted until you confirm the activation.",
  activate: "Activate", activateConfirm: "Activate now, with the summary shown? Simulated: nothing is transmitted.",
  noArm: "Your role may not arm.", noActivate: "Your role may not activate.",
  order: "Last order", kind_arm: "Arm", kind_activate: "Activate",
  state_REQUESTED: "Requested, not confirmed", state_CONFIRMED: "Confirmed by a reading", state_UNCONFIRMED: "Not confirmed: check the RF condition",
  state_REFUSED: "Refused", state_ENDED: "The arming is no longer in force", state_UNKNOWN: "Unknown",
  summary: "Arming summary", mode: "Mode", mode_SIMULATION: "Simulation", generation: "Configuration generation",
  warnings: "Active alarms", none: "None", expires: "Expires", left: "seconds left", digest: "Summary digest",
  help: "RF: ask to arm, read the summary and its time limit, then activate. Every order shows whether it was requested, confirmed, not confirmed or refused.",
};

export type EmissionTexts = typeof en;

const es: EmissionTexts = {
  title: "Emisión", simulated: "Simulado: no se transmite nada.",
  intro: "La emisión va en dos pasos: pedir el armado, leer el resumen y confirmar la activación. Parar está siempre disponible.",
  off: "El armado está desactivado en este servidor (SYNWAVE_ARM_ENABLED). Parar sigue disponible.",
  tooOld: "Este servidor no ofrece el armado. Actualice SYNWAVE-SERVER.",
  unknownSwitch: "El servidor todavía no ha dicho si el armado está activado.",
  unit: "Equipo", canon_DISARMED_READY: "Desarmado, listo", canon_ARMED_MUTED: "Armado, en silencio", canon_TX_ACTIVE: "En el aire (simulado)", canon_FAULT_LATCHED: "Fallo enclavado",
  stop: "Parar", stopSent: "Parada pedida. Mire la condición de RF.",
  destination: "Destino", dest_LOAD: "Carga fantasma", dest_ANTENNA: "Antena",
  arm: "Pedir armado", armConfirm: "¿Pedir el armado del transmisor simulado? Sigue en silencio hasta que confirme la activación.",
  activate: "Activar", activateConfirm: "¿Activar ahora, con el resumen que se muestra? Simulado: no se transmite nada.",
  noArm: "Su rol no puede armar.", noActivate: "Su rol no puede activar.",
  order: "Última orden", kind_arm: "Armar", kind_activate: "Activar",
  state_REQUESTED: "Pedida, sin confirmar", state_CONFIRMED: "Confirmada por una lectura", state_UNCONFIRMED: "Sin confirmar: mire la condición de RF",
  state_REFUSED: "Rechazada", state_ENDED: "El armado ya no está en vigor", state_UNKNOWN: "Desconocido",
  summary: "Resumen del armado", mode: "Modo", mode_SIMULATION: "Simulación", generation: "Generación de la configuración",
  warnings: "Alarmas activas", none: "Ninguna", expires: "Caduca", left: "segundos restantes", digest: "Huella del resumen",
  help: "RF: pida el armado, lea el resumen y su plazo, y active. Cada orden dice si está pedida, confirmada, sin confirmar o rechazada.",
};

const de: EmissionTexts = {
  title: "Sendebetrieb", simulated: "Simuliert: Es wird nichts gesendet.",
  intro: "Der Sendebetrieb hat zwei Schritte: Scharfschalten anfordern, Zusammenfassung lesen, dann die Aktivierung bestätigen. Stopp ist immer verfügbar.",
  off: "Das Scharfschalten ist auf diesem Server ausgeschaltet (SYNWAVE_ARM_ENABLED). Stopp bleibt verfügbar.",
  tooOld: "Dieser Server bietet kein Scharfschalten. Aktualisieren Sie SYNWAVE-SERVER.",
  unknownSwitch: "Der Server hat noch nicht gemeldet, ob das Scharfschalten eingeschaltet ist.",
  unit: "Gerät", canon_DISARMED_READY: "Entschärft, bereit", canon_ARMED_MUTED: "Scharf, stumm", canon_TX_ACTIVE: "Auf Sendung (simuliert)", canon_FAULT_LATCHED: "Fehler verriegelt",
  stop: "Stopp", stopSent: "Stopp angefordert. Prüfen Sie den HF-Zustand.",
  destination: "Ziel", dest_LOAD: "Kunstlast", dest_ANTENNA: "Antenne",
  arm: "Scharfschalten anfordern", armConfirm: "Scharfschalten des simulierten Senders anfordern? Er bleibt stumm, bis Sie die Aktivierung bestätigen.",
  activate: "Aktivieren", activateConfirm: "Jetzt aktivieren, mit der angezeigten Zusammenfassung? Simuliert: Es wird nichts gesendet.",
  noArm: "Ihre Rolle darf nicht scharfschalten.", noActivate: "Ihre Rolle darf nicht aktivieren.",
  order: "Letzter Befehl", kind_arm: "Scharfschalten", kind_activate: "Aktivieren",
  state_REQUESTED: "Angefordert, nicht bestätigt", state_CONFIRMED: "Durch eine Messung bestätigt", state_UNCONFIRMED: "Nicht bestätigt: HF-Zustand prüfen",
  state_REFUSED: "Abgelehnt", state_ENDED: "Die Scharfschaltung gilt nicht mehr", state_UNKNOWN: "Unbekannt",
  summary: "Zusammenfassung der Scharfschaltung", mode: "Betriebsart", mode_SIMULATION: "Simulation", generation: "Konfigurationsgeneration",
  warnings: "Aktive Alarme", none: "Keine", expires: "Läuft ab", left: "Sekunden übrig", digest: "Prüfsumme der Zusammenfassung",
  help: "RF: Scharfschalten anfordern, Zusammenfassung und Frist lesen, dann aktivieren. Jeder Befehl zeigt, ob er angefordert, bestätigt, nicht bestätigt oder abgelehnt ist.",
};

const fr: EmissionTexts = {
  title: "Émission", simulated: "Simulé : rien n'est émis.",
  intro: "L'émission se fait en deux temps : demander l'armement, lire le résumé, puis confirmer l'activation. L'arrêt est toujours disponible.",
  off: "L'armement est désactivé sur ce serveur (SYNWAVE_ARM_ENABLED). L'arrêt reste disponible.",
  tooOld: "Ce serveur ne propose pas l'armement. Mettez à jour SYNWAVE-SERVER.",
  unknownSwitch: "Le serveur n'a pas encore dit si l'armement est activé.",
  unit: "Équipement", canon_DISARMED_READY: "Désarmé, prêt", canon_ARMED_MUTED: "Armé, coupé", canon_TX_ACTIVE: "À l'antenne (simulé)", canon_FAULT_LATCHED: "Défaut verrouillé",
  stop: "Arrêter", stopSent: "Arrêt demandé. Vérifiez la condition RF.",
  destination: "Destination", dest_LOAD: "Charge fictive", dest_ANTENNA: "Antenne",
  arm: "Demander l'armement", armConfirm: "Demander l'armement de l'émetteur simulé ? Il reste coupé tant que vous n'avez pas confirmé l'activation.",
  activate: "Activer", activateConfirm: "Activer maintenant, avec le résumé affiché ? Simulé : rien n'est émis.",
  noArm: "Votre rôle ne permet pas d'armer.", noActivate: "Votre rôle ne permet pas d'activer.",
  order: "Dernier ordre", kind_arm: "Armement", kind_activate: "Activation",
  state_REQUESTED: "Demandé, non confirmé", state_CONFIRMED: "Confirmé par une lecture", state_UNCONFIRMED: "Non confirmé : vérifiez la condition RF",
  state_REFUSED: "Refusé", state_ENDED: "L'armement n'est plus en vigueur", state_UNKNOWN: "Inconnu",
  summary: "Résumé de l'armement", mode: "Mode", mode_SIMULATION: "Simulation", generation: "Génération de la configuration",
  warnings: "Alarmes actives", none: "Aucune", expires: "Expire", left: "secondes restantes", digest: "Empreinte du résumé",
  help: "RF : demandez l'armement, lisez le résumé et son délai, puis activez. Chaque ordre indique s'il est demandé, confirmé, non confirmé ou refusé.",
};

const it: EmissionTexts = {
  title: "Emissione", simulated: "Simulato: non viene trasmesso nulla.",
  intro: "L'emissione ha due passi: chiedere l'armamento, leggere il riepilogo, poi confermare l'attivazione. L'arresto è sempre disponibile.",
  off: "L'armamento è disattivato su questo server (SYNWAVE_ARM_ENABLED). L'arresto resta disponibile.",
  tooOld: "Questo server non offre l'armamento. Aggiorni SYNWAVE-SERVER.",
  unknownSwitch: "Il server non ha ancora detto se l'armamento è attivato.",
  unit: "Apparato", canon_DISARMED_READY: "Disarmato, pronto", canon_ARMED_MUTED: "Armato, silenziato", canon_TX_ACTIVE: "In onda (simulato)", canon_FAULT_LATCHED: "Guasto memorizzato",
  stop: "Ferma", stopSent: "Arresto richiesto. Controlli la condizione RF.",
  destination: "Destinazione", dest_LOAD: "Carico fittizio", dest_ANTENNA: "Antenna",
  arm: "Chiedi l'armamento", armConfirm: "Chiedere l'armamento del trasmettitore simulato? Resta silenziato finché non conferma l'attivazione.",
  activate: "Attiva", activateConfirm: "Attivare ora, con il riepilogo mostrato? Simulato: non viene trasmesso nulla.",
  noArm: "Il suo ruolo non può armare.", noActivate: "Il suo ruolo non può attivare.",
  order: "Ultimo ordine", kind_arm: "Armamento", kind_activate: "Attivazione",
  state_REQUESTED: "Richiesto, non confermato", state_CONFIRMED: "Confermato da una lettura", state_UNCONFIRMED: "Non confermato: controlli la condizione RF",
  state_REFUSED: "Rifiutato", state_ENDED: "L'armamento non è più in vigore", state_UNKNOWN: "Sconosciuto",
  summary: "Riepilogo dell'armamento", mode: "Modo", mode_SIMULATION: "Simulazione", generation: "Generazione della configurazione",
  warnings: "Allarmi attivi", none: "Nessuno", expires: "Scade", left: "secondi rimasti", digest: "Impronta del riepilogo",
  help: "RF: chieda l'armamento, legga il riepilogo e la scadenza, poi attivi. Ogni ordine indica se è richiesto, confermato, non confermato o rifiutato.",
};

const ja: EmissionTexts = {
  title: "送信操作", simulated: "模擬：何も送信されません。",
  intro: "送信は二段階です。アームを要求し、内容を読んでから、送信開始を確認します。停止はいつでもできます。",
  off: "このサーバーではアームが無効です（SYNWAVE_ARM_ENABLED）。停止は使えます。",
  tooOld: "このサーバーにはアーム機能がありません。SYNWAVE-SERVER を更新してください。",
  unknownSwitch: "アームが有効かどうか、サーバーからの応答がまだありません。",
  unit: "装置", canon_DISARMED_READY: "アーム解除、準備完了", canon_ARMED_MUTED: "アーム済み、ミュート中", canon_TX_ACTIVE: "オンエア（模擬）", canon_FAULT_LATCHED: "故障保持",
  stop: "停止", stopSent: "停止を要求しました。RF の状態を確認してください。",
  destination: "出力先", dest_LOAD: "ダミーロード", dest_ANTENNA: "アンテナ",
  arm: "アームを要求", armConfirm: "模擬送信機のアームを要求しますか？送信開始を確認するまでミュートのままです。",
  activate: "送信開始", activateConfirm: "表示された内容で今すぐ開始しますか？模擬であり、何も送信されません。",
  noArm: "この役割ではアームできません。", noActivate: "この役割では送信開始できません。",
  order: "直前の指令", kind_arm: "アーム", kind_activate: "送信開始",
  state_REQUESTED: "要求済み、未確認", state_CONFIRMED: "読み取りで確認", state_UNCONFIRMED: "未確認：RF の状態を確認してください",
  state_REFUSED: "拒否されました", state_ENDED: "アームはもう有効ではありません", state_UNKNOWN: "不明",
  summary: "アームの内容", mode: "モード", mode_SIMULATION: "シミュレーション", generation: "設定の世代",
  warnings: "発生中のアラーム", none: "なし", expires: "有効期限", left: "秒（残り）", digest: "内容のダイジェスト",
  help: "RF：アームを要求し、内容と期限を読んでから開始します。各指令は、要求済み、確認済み、未確認、拒否のいずれかを表示します。",
};

const zh: EmissionTexts = {
  title: "发射操作", simulated: "模拟：不会发射任何信号。",
  intro: "发射分两步：请求待发，阅读摘要，然后确认启动。停止随时可用。",
  off: "此服务器已关闭待发功能（SYNWAVE_ARM_ENABLED）。停止仍然可用。",
  tooOld: "此服务器不提供待发功能。请更新 SYNWAVE-SERVER。",
  unknownSwitch: "服务器尚未说明待发功能是否启用。",
  unit: "设备", canon_DISARMED_READY: "未待发，就绪", canon_ARMED_MUTED: "已待发，静音", canon_TX_ACTIVE: "播出中（模拟）", canon_FAULT_LATCHED: "故障锁存",
  stop: "停止", stopSent: "已请求停止。请查看射频状况。",
  destination: "输出去向", dest_LOAD: "假负载", dest_ANTENNA: "天线",
  arm: "请求待发", armConfirm: "是否请求让模拟发射机待发？在您确认启动之前它保持静音。",
  activate: "启动", activateConfirm: "是否按所示摘要立即启动？模拟：不会发射任何信号。",
  noArm: "您的角色不能执行待发。", noActivate: "您的角色不能启动。",
  order: "最近的指令", kind_arm: "待发", kind_activate: "启动",
  state_REQUESTED: "已请求，未确认", state_CONFIRMED: "已由读数确认", state_UNCONFIRMED: "未确认：请查看射频状况",
  state_REFUSED: "已拒绝", state_ENDED: "待发已不再有效", state_UNKNOWN: "未知",
  summary: "待发摘要", mode: "模式", mode_SIMULATION: "模拟", generation: "配置代次",
  warnings: "当前告警", none: "无", expires: "到期时间", left: "秒（剩余）", digest: "摘要指纹",
  help: "RF：请求待发，阅读摘要和时限，然后启动。每条指令都会显示是已请求、已确认、未确认还是已拒绝。",
};

const pt: EmissionTexts = {
  title: "Emissão", simulated: "Simulado: nada é transmitido.",
  intro: "A emissão faz-se em dois passos: pedir o armamento, ler o resumo e confirmar a ativação. Parar está sempre disponível.",
  off: "O armamento está desligado neste servidor (SYNWAVE_ARM_ENABLED). Parar continua disponível.",
  tooOld: "Este servidor não oferece o armamento. Atualize o SYNWAVE-SERVER.",
  unknownSwitch: "O servidor ainda não disse se o armamento está ligado.",
  unit: "Equipamento", canon_DISARMED_READY: "Desarmado, pronto", canon_ARMED_MUTED: "Armado, em silêncio", canon_TX_ACTIVE: "No ar (simulado)", canon_FAULT_LATCHED: "Avaria retida",
  stop: "Parar", stopSent: "Paragem pedida. Verifique a condição de RF.",
  destination: "Destino", dest_LOAD: "Carga fictícia", dest_ANTENNA: "Antena",
  arm: "Pedir armamento", armConfirm: "Pedir o armamento do emissor simulado? Fica em silêncio até confirmar a ativação.",
  activate: "Ativar", activateConfirm: "Ativar agora, com o resumo apresentado? Simulado: nada é transmitido.",
  noArm: "A sua função não permite armar.", noActivate: "A sua função não permite ativar.",
  order: "Última ordem", kind_arm: "Armar", kind_activate: "Ativar",
  state_REQUESTED: "Pedida, por confirmar", state_CONFIRMED: "Confirmada por uma leitura", state_UNCONFIRMED: "Não confirmada: verifique a condição de RF",
  state_REFUSED: "Recusada", state_ENDED: "O armamento já não está em vigor", state_UNKNOWN: "Desconhecido",
  summary: "Resumo do armamento", mode: "Modo", mode_SIMULATION: "Simulação", generation: "Geração da configuração",
  warnings: "Alarmes ativos", none: "Nenhum", expires: "Expira", left: "segundos restantes", digest: "Impressão do resumo",
  help: "RF: peça o armamento, leia o resumo e o prazo e ative. Cada ordem indica se está pedida, confirmada, por confirmar ou recusada.",
};

export const EMISSION_TEXT: Record<Language, EmissionTexts> = { en, es, de, fr, it, ja, zh, pt };
