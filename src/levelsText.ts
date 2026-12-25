// =============================================================================
// SYNWAVE - src/levelsText.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The words of the on-air levels on the dashboard, in the eight languages.
import type { Language } from "./i18n";

const english = {
  title: "On-air levels", show: "Show meters", hide: "Hide meters", left: "Left", right: "Right", deviation: "Peak deviation", power: "MPX power",
  kind_station: "Streaming station", kind_chain: "DAB sub-channel", kind_fm_audio: "FM audio", kind_mpx: "FM multiplex",
};

export const LEVELS_TEXT: Record<Language, typeof english> = {
  en: english,
  es: { title: "Niveles en emisión", show: "Mostrar vúmetros", hide: "Ocultar vúmetros", left: "Izquierdo", right: "Derecho", deviation: "Desviación de pico", power: "Potencia MPX", kind_station: "Emisora por streaming", kind_chain: "Subcanal DAB", kind_fm_audio: "Audio FM", kind_mpx: "Múltiplex FM" },
  de: { title: "Sendepegel", show: "Anzeigen einblenden", hide: "Anzeigen ausblenden", left: "Links", right: "Rechts", deviation: "Spitzenhub", power: "MPX-Leistung", kind_station: "Streaming-Sender", kind_chain: "DAB-Unterkanal", kind_fm_audio: "FM-Audio", kind_mpx: "FM-Multiplex" },
  fr: { title: "Niveaux à l'antenne", show: "Afficher les vumètres", hide: "Masquer les vumètres", left: "Gauche", right: "Droite", deviation: "Excursion de crête", power: "Puissance MPX", kind_station: "Station en streaming", kind_chain: "Sous-canal DAB", kind_fm_audio: "Audio FM", kind_mpx: "Multiplex FM" },
  it: { title: "Livelli in onda", show: "Mostra gli indicatori", hide: "Nascondi gli indicatori", left: "Sinistro", right: "Destro", deviation: "Deviazione di picco", power: "Potenza MPX", kind_station: "Emittente in streaming", kind_chain: "Sottocanale DAB", kind_fm_audio: "Audio FM", kind_mpx: "Multiplex FM" },
  ja: { title: "送出レベル", show: "メーターを表示", hide: "メーターを隠す", left: "左", right: "右", deviation: "ピーク周波数偏移", power: "MPX 電力", kind_station: "ストリーミング局", kind_chain: "DAB サブチャンネル", kind_fm_audio: "FM 音声", kind_mpx: "FM マルチプレックス" },
  zh: { title: "播出电平", show: "显示电平表", hide: "隐藏电平表", left: "左", right: "右", deviation: "峰值频偏", power: "MPX 功率", kind_station: "流媒体电台", kind_chain: "DAB 子信道", kind_fm_audio: "FM 音频", kind_mpx: "FM 复合信号" },
  pt: { title: "Níveis em emissão", show: "Mostrar medidores", hide: "Ocultar medidores", left: "Esquerdo", right: "Direito", deviation: "Desvio de pico", power: "Potência MPX", kind_station: "Estação por streaming", kind_chain: "Subcanal DAB", kind_fm_audio: "Áudio FM", kind_mpx: "Multiplex FM" },
};
