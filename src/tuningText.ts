// =============================================================================
// SYNWAVE - src/tuningText.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The texts of the tuner of the RF analyzer, in the eight languages of Studio.
import type { Language } from "./i18n";

const en = {
  title: "Tuner",
  receiveOnly: "Reception only",
  frequency: "Frequency (MHz)",
  width: "Width seen (MHz)",
  gain: "Gain (dB)",
  preset: "DAB block",
  choose: "Choose…",
  apply: "Tune",
  undo: "Discard",
  down: "Down",
  up: "Up",
  sent: "Sent: the next measurement is of the new tuning.",
  invalid: "Check the figures: 24 to 1766 MHz, gain above 0 and up to 50 dB.",
  refused: "The analyzer did not take the order.",
  notTunable: "This analyzer is playing a recording: it cannot be tuned.",
  notAllowed: "Your role may look, not tune.",
};

export type TuningTexts = typeof en;

const es: TuningTexts = {
  title: "Sintonizador",
  receiveOnly: "Solo recepción",
  frequency: "Frecuencia (MHz)",
  width: "Anchura visible (MHz)",
  gain: "Ganancia (dB)",
  preset: "Bloque DAB",
  choose: "Elegir…",
  apply: "Sintonizar",
  undo: "Descartar",
  down: "Bajar",
  up: "Subir",
  sent: "Enviado: la siguiente medida es de la nueva sintonía.",
  invalid: "Revise las cifras: de 24 a 1766 MHz, ganancia mayor que 0 y hasta 50 dB.",
  refused: "El analizador no aceptó la orden.",
  notTunable: "Este analizador está reproduciendo una grabación: no se puede sintonizar.",
  notAllowed: "Su rol puede mirar, no sintonizar.",
};

const de: TuningTexts = {
  title: "Abstimmung",
  receiveOnly: "Nur Empfang",
  frequency: "Frequenz (MHz)",
  width: "Sichtbare Breite (MHz)",
  gain: "Verstärkung (dB)",
  preset: "DAB-Block",
  choose: "Auswählen…",
  apply: "Abstimmen",
  undo: "Verwerfen",
  down: "Tiefer",
  up: "Höher",
  sent: "Gesendet: Die nächste Messung gilt der neuen Abstimmung.",
  invalid: "Werte prüfen: 24 bis 1766 MHz, Verstärkung über 0 und höchstens 50 dB.",
  refused: "Der Analysator hat den Auftrag nicht angenommen.",
  notTunable: "Dieser Analysator spielt eine Aufzeichnung ab: Er lässt sich nicht abstimmen.",
  notAllowed: "Ihre Rolle darf zusehen, aber nicht abstimmen.",
};

const fr: TuningTexts = {
  title: "Accord",
  receiveOnly: "Réception seule",
  frequency: "Fréquence (MHz)",
  width: "Largeur vue (MHz)",
  gain: "Gain (dB)",
  preset: "Bloc DAB",
  choose: "Choisir…",
  apply: "Accorder",
  undo: "Annuler",
  down: "Descendre",
  up: "Monter",
  sent: "Envoyé : la prochaine mesure porte sur le nouvel accord.",
  invalid: "Vérifiez les valeurs : de 24 à 1766 MHz, gain supérieur à 0 et jusqu'à 50 dB.",
  refused: "L'analyseur n'a pas accepté l'ordre.",
  notTunable: "Cet analyseur lit un enregistrement : il ne peut pas être accordé.",
  notAllowed: "Votre rôle permet de regarder, pas d'accorder.",
};

const it: TuningTexts = {
  title: "Sintonia",
  receiveOnly: "Solo ricezione",
  frequency: "Frequenza (MHz)",
  width: "Ampiezza visibile (MHz)",
  gain: "Guadagno (dB)",
  preset: "Blocco DAB",
  choose: "Scegli…",
  apply: "Sintonizza",
  undo: "Annulla",
  down: "Giù",
  up: "Su",
  sent: "Inviato: la prossima misura è della nuova sintonia.",
  invalid: "Controlla i valori: da 24 a 1766 MHz, guadagno maggiore di 0 e fino a 50 dB.",
  refused: "L'analizzatore non ha accettato l'ordine.",
  notTunable: "Questo analizzatore sta riproducendo una registrazione: non si può sintonizzare.",
  notAllowed: "Il tuo ruolo può guardare, non sintonizzare.",
};

const ja: TuningTexts = {
  title: "チューナー",
  receiveOnly: "受信のみ",
  frequency: "周波数 (MHz)",
  width: "表示幅 (MHz)",
  gain: "ゲイン (dB)",
  preset: "DABブロック",
  choose: "選択…",
  apply: "同調",
  undo: "取り消し",
  down: "下げる",
  up: "上げる",
  sent: "送信しました。次の測定から新しい同調になります。",
  invalid: "値を確認してください。24～1766 MHz、ゲインは0より大きく50 dB以下。",
  refused: "アナライザーが指示を受け付けませんでした。",
  notTunable: "このアナライザーは録音を再生中のため、同調できません。",
  notAllowed: "あなたの役割は閲覧のみで、同調はできません。",
};

const zh: TuningTexts = {
  title: "调谐器",
  receiveOnly: "仅接收",
  frequency: "频率 (MHz)",
  width: "可见带宽 (MHz)",
  gain: "增益 (dB)",
  preset: "DAB 频块",
  choose: "请选择…",
  apply: "调谐",
  undo: "放弃",
  down: "调低",
  up: "调高",
  sent: "已发送：下一次测量使用新的调谐。",
  invalid: "请检查数值：24 至 1766 MHz，增益大于 0 且不超过 50 dB。",
  refused: "分析仪未接受该指令。",
  notTunable: "此分析仪正在回放录制文件，无法调谐。",
  notAllowed: "您的角色只能查看，不能调谐。",
};

const pt: TuningTexts = {
  title: "Sintonizador",
  receiveOnly: "Apenas receção",
  frequency: "Frequência (MHz)",
  width: "Largura visível (MHz)",
  gain: "Ganho (dB)",
  preset: "Bloco DAB",
  choose: "Escolher…",
  apply: "Sintonizar",
  undo: "Descartar",
  down: "Descer",
  up: "Subir",
  sent: "Enviado: a próxima medição é da nova sintonia.",
  invalid: "Verifique os valores: de 24 a 1766 MHz, ganho superior a 0 e até 50 dB.",
  refused: "O analisador não aceitou a ordem.",
  notTunable: "Este analisador está a reproduzir uma gravação: não pode ser sintonizado.",
  notAllowed: "A sua função permite ver, não sintonizar.",
};

export const TUNING_TEXT: Record<Language, TuningTexts> = { en, es, de, fr, it, ja, zh, pt };
