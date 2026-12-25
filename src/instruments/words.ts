// =============================================================================
// Broadcast instruments - src/instruments/words.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The words printed on the instruments, in the eight languages of the page
// (the language of the document).

const english = {
  noData: "No level data", silence: "Silence", measured: "Signal", simulated: "Simulated", clip: "Clip", needles: "VU needles",
};

export type MeterWords = typeof english;

const WORDS: Record<string, MeterWords> = {
  en: english,
  es: { noData: "Sin datos de nivel", silence: "Silencio", measured: "Señal", simulated: "Simulado", clip: "Recorte", needles: "Agujas VU" },
  de: { noData: "Keine Pegeldaten", silence: "Stille", measured: "Signal", simulated: "Simuliert", clip: "Clip", needles: "VU-Zeiger" },
  fr: { noData: "Aucune donnée de niveau", silence: "Silence", measured: "Signal", simulated: "Simulé", clip: "Écrêtage", needles: "Aiguilles VU" },
  it: { noData: "Nessun dato di livello", silence: "Silenzio", measured: "Segnale", simulated: "Simulato", clip: "Clip", needles: "Lancette VU" },
  ja: { noData: "レベルのデータなし", silence: "無音", measured: "信号", simulated: "シミュレーション", clip: "クリップ", needles: "VU 針" },
  zh: { noData: "无电平数据", silence: "静音", measured: "信号", simulated: "模拟", clip: "削波", needles: "VU 指针" },
  pt: { noData: "Sem dados de nível", silence: "Silêncio", measured: "Sinal", simulated: "Simulado", clip: "Corte", needles: "Ponteiros VU" },
};

export const meterWords = (language: string = typeof document === "undefined" ? "en" : document.documentElement.lang): MeterWords =>
  WORDS[language.slice(0, 2)] ?? english;
