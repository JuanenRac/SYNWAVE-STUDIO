// =============================================================================
// SYNWAVE - src/audioText.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The words of the listen and meters card in the eight languages.
import type { Language } from "./i18n";
import type { AudioPointId } from "./api/audio";

const english = {
  title: "Listen and meters", source: "Source", input: "Input", output: "Output", both: "Input and output", show: "What the meters show",
  listen: "Listen", stop: "Stop", listening: "Listening allowed", off: "Listening is switched off.", simulated: "Not measured from real sound",
  failed: "The sound could not be played.",
  points: { stream: "Stream in", encoder_in: "Encoder input", encoder_out: "Encoder output", processor_in: "Processor input", processor_out: "Processor output" } as Record<AudioPointId, string>,
};

export type AudioTexts = typeof english;

export const AUDIO_TEXT: Record<Language, AudioTexts> = {
  en: english,
  es: {
    title: "Escucha y vúmetros", source: "Origen", input: "Entrada", output: "Salida", both: "Entrada y salida", show: "Qué muestran los vúmetros",
    listen: "Escuchar", stop: "Parar", listening: "Escucha permitida", off: "La escucha está apagada.", simulated: "No se mide de sonido real",
    failed: "No se ha podido reproducir el sonido.",
    points: { stream: "Entra por streaming", encoder_in: "Entrada del codificador", encoder_out: "Salida del codificador", processor_in: "Entrada del procesador", processor_out: "Salida del procesador" },
  },
  de: {
    title: "Mithören und Pegel", source: "Quelle", input: "Eingang", output: "Ausgang", both: "Eingang und Ausgang", show: "Was die Pegelanzeigen zeigen",
    listen: "Mithören", stop: "Stopp", listening: "Mithören erlaubt", off: "Das Mithören ist ausgeschaltet.", simulated: "Nicht an echtem Ton gemessen",
    failed: "Der Ton konnte nicht wiedergegeben werden.",
    points: { stream: "Stream-Eingang", encoder_in: "Encoder-Eingang", encoder_out: "Encoder-Ausgang", processor_in: "Prozessor-Eingang", processor_out: "Prozessor-Ausgang" },
  },
  fr: {
    title: "Écoute et niveaux", source: "Source", input: "Entrée", output: "Sortie", both: "Entrée et sortie", show: "Ce que montrent les indicateurs",
    listen: "Écouter", stop: "Arrêter", listening: "Écoute autorisée", off: "L'écoute est désactivée.", simulated: "Non mesuré sur un son réel",
    failed: "Le son n'a pas pu être lu.",
    points: { stream: "Flux entrant", encoder_in: "Entrée de l'encodeur", encoder_out: "Sortie de l'encodeur", processor_in: "Entrée du processeur", processor_out: "Sortie du processeur" },
  },
  it: {
    title: "Ascolto e indicatori", source: "Sorgente", input: "Ingresso", output: "Uscita", both: "Ingresso e uscita", show: "Cosa mostrano gli indicatori",
    listen: "Ascolta", stop: "Ferma", listening: "Ascolto consentito", off: "L'ascolto è spento.", simulated: "Non misurato da audio reale",
    failed: "Non è stato possibile riprodurre l'audio.",
    points: { stream: "Flusso in ingresso", encoder_in: "Ingresso del codificatore", encoder_out: "Uscita del codificatore", processor_in: "Ingresso del processore", processor_out: "Uscita del processore" },
  },
  ja: {
    title: "試聴とメーター", source: "音源", input: "入力", output: "出力", both: "入力と出力", show: "メーターに表示する内容",
    listen: "試聴", stop: "停止", listening: "試聴を許可", off: "試聴はオフです。", simulated: "実際の音声からの測定ではありません",
    failed: "音声を再生できませんでした。",
    points: { stream: "ストリーム入力", encoder_in: "エンコーダー入力", encoder_out: "エンコーダー出力", processor_in: "プロセッサー入力", processor_out: "プロセッサー出力" },
  },
  zh: {
    title: "监听与电平表", source: "声源", input: "输入", output: "输出", both: "输入和输出", show: "电平表显示内容",
    listen: "监听", stop: "停止", listening: "允许监听", off: "监听已关闭。", simulated: "并非来自真实声音的测量",
    failed: "无法播放声音。",
    points: { stream: "流输入", encoder_in: "编码器输入", encoder_out: "编码器输出", processor_in: "处理器输入", processor_out: "处理器输出" },
  },
  pt: {
    title: "Escuta e medidores", source: "Origem", input: "Entrada", output: "Saída", both: "Entrada e saída", show: "O que mostram os medidores",
    listen: "Ouvir", stop: "Parar", listening: "Escuta permitida", off: "A escuta está desligada.", simulated: "Não é medido a partir de som real",
    failed: "Não foi possível reproduzir o som.",
    points: { stream: "Entrada do fluxo", encoder_in: "Entrada do codificador", encoder_out: "Saída do codificador", processor_in: "Entrada do processador", processor_out: "Saída do processador" },
  },
};
