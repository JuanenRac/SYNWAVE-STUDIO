// =============================================================================
// SYNWAVE - src/dabLanguages.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// Language codes of ETSI TS 101 756 (tables 9 and 10): the same numbers name the language of a DAB service and the
// language identification code of RDS. The screen languages of Studio are another thing and stay eight.
export type ScreenLanguage = "en" | "es" | "de" | "fr" | "it" | "ja" | "zh" | "pt";

/** [code, ISO 639 code the browser can name ("" for none), name in English]. */
export const LANGUAGE_CODES: readonly (readonly [number, string, string])[] = [
  [0x00, "", ""], [0x01, "sq", "Albanian"], [0x02, "br", "Breton"], [0x03, "ca", "Catalan"], [0x04, "hr", "Croatian"], [0x05, "cy", "Welsh"],
  [0x06, "cs", "Czech"], [0x07, "da", "Danish"], [0x08, "de", "German"], [0x09, "en", "English"], [0x0a, "es", "Spanish"], [0x0b, "eo", "Esperanto"],
  [0x0c, "et", "Estonian"], [0x0d, "eu", "Basque"], [0x0e, "fo", "Faroese"], [0x0f, "fr", "French"], [0x10, "fy", "Frisian"], [0x11, "ga", "Irish"],
  [0x12, "gd", "Gaelic"], [0x13, "gl", "Galician"], [0x14, "is", "Icelandic"], [0x15, "it", "Italian"], [0x16, "se", "Lappish"],
  [0x17, "la", "Latin"], [0x18, "lv", "Latvian"], [0x19, "lb", "Luxembourgian"], [0x1a, "lt", "Lithuanian"], [0x1b, "hu", "Hungarian"],
  [0x1c, "mt", "Maltese"], [0x1d, "nl", "Dutch"], [0x1e, "no", "Norwegian"], [0x1f, "oc", "Occitan"], [0x20, "pl", "Polish"],
  [0x21, "pt", "Portuguese"], [0x22, "ro", "Romanian"], [0x23, "rm", "Romansh"], [0x24, "sr", "Serbian"], [0x25, "sk", "Slovak"],
  [0x26, "sl", "Slovene"], [0x27, "fi", "Finnish"], [0x28, "sv", "Swedish"], [0x29, "tr", "Turkish"], [0x2a, "nl-BE", "Flemish"],
  [0x2b, "wa", "Walloon"], [0x40, "", ""], [0x45, "zu", "Zulu"], [0x46, "vi", "Vietnamese"], [0x47, "uz", "Uzbek"], [0x48, "ur", "Urdu"],
  [0x49, "uk", "Ukrainian"], [0x4a, "th", "Thai"], [0x4b, "te", "Telugu"], [0x4c, "tt", "Tatar"], [0x4d, "ta", "Tamil"], [0x4e, "tg", "Tadzhik"],
  [0x4f, "sw", "Swahili"], [0x50, "srn", "Sranan Tongo"], [0x51, "so", "Somali"], [0x52, "si", "Sinhalese"], [0x53, "sn", "Shona"],
  [0x54, "", "Serbo-Croat"], [0x55, "rue", "Rusyn"], [0x56, "ru", "Russian"], [0x57, "qu", "Quechua"], [0x58, "ps", "Pushtu"],
  [0x59, "pa", "Punjabi"], [0x5a, "fa", "Persian"], [0x5b, "pap", "Papiamento"], [0x5c, "or", "Oriya"], [0x5d, "ne", "Nepali"],
  [0x5e, "nd", "Ndebele"], [0x5f, "mr", "Marathi"], [0x60, "", "Moldavian"], [0x61, "ms", "Malaysian"], [0x62, "mg", "Malagasay"],
  [0x63, "mk", "Macedonian"], [0x64, "lo", "Laotian"], [0x65, "ko", "Korean"], [0x66, "km", "Khmer"], [0x67, "kk", "Kazakh"], [0x68, "kn", "Kannada"],
  [0x69, "ja", "Japanese"], [0x6a, "id", "Indonesian"], [0x6b, "hi", "Hindi"], [0x6c, "he", "Hebrew"], [0x6d, "ha", "Hausa"], [0x6e, "gn", "Gurani"],
  [0x6f, "gu", "Gujurati"], [0x70, "el", "Greek"], [0x71, "ka", "Georgian"], [0x72, "ff", "Fulani"], [0x73, "fa-AF", "Dari"], [0x74, "cv", "Chuvash"],
  [0x75, "zh", "Chinese"], [0x76, "my", "Burmese"], [0x77, "bg", "Bulgarian"], [0x78, "bn", "Bengali"], [0x79, "be", "Belorussian"],
  [0x7a, "bm", "Bambora"], [0x7b, "az", "Azerbaijani"], [0x7c, "as", "Assamese"], [0x7d, "hy", "Armenian"], [0x7e, "ar", "Arabic"],
  [0x7f, "am", "Amharic"],
];

export const LANGUAGE_WORDS: Record<ScreenLanguage, { search: string; unknown: string; background: string; reserved: string }> = {
  en: { search: "Search a language by name or code", unknown: "Unknown or not applicable", background: "Background sound or clean feed", reserved: "Reserved code" },
  es: { search: "Buscar un idioma por nombre o código", unknown: "Desconocido o no aplicable", background: "Sonido de fondo o señal limpia", reserved: "Código reservado" },
  de: { search: "Sprache nach Name oder Code suchen", unknown: "Unbekannt oder nicht zutreffend", background: "Hintergrundton oder sauberes Signal", reserved: "Reservierter Code" },
  fr: { search: "Chercher une langue par nom ou code", unknown: "Inconnue ou sans objet", background: "Son d'ambiance ou signal propre", reserved: "Code réservé" },
  it: { search: "Cerca una lingua per nome o codice", unknown: "Sconosciuta o non applicabile", background: "Suono di fondo o segnale pulito", reserved: "Codice riservato" },
  ja: { search: "名前またはコードで言語を検索", unknown: "不明または該当なし", background: "背景音またはクリーンフィード", reserved: "予約済みコード" },
  zh: { search: "按名称或代码搜索语言", unknown: "未知或不适用", background: "背景声或干净信号", reserved: "保留代码" },
  pt: { search: "Procurar uma língua pelo nome ou código", unknown: "Desconhecida ou não aplicável", background: "Som de fundo ou sinal limpo", reserved: "Código reservado" },
};

export const hexCode = (code: number): string => code.toString(16).toUpperCase().padStart(2, "0");

/** The codes a station service says it knows; its names are used for what the screen cannot name itself. */
export type OfferedLanguages = readonly { code: number; tag: string; name: string }[];
const tableOf = (offered?: OfferedLanguages): typeof LANGUAGE_CODES =>
  offered?.length ? offered.map(({ code, tag, name }) => [code, tag, name] as const) : LANGUAGE_CODES;

/** The name of a code in a screen language; the English name when the browser has none. */
export function languageCodeName(code: number, screen: ScreenLanguage, offered?: OfferedLanguages): string {
  const words = LANGUAGE_WORDS[screen];
  if (code === 0x00) return words.unknown;
  if (code === 0x40) return words.background;
  const found = tableOf(offered).find(([known]) => known === code);
  if (!found) return words.reserved;
  const [, iso, english] = found;
  if (iso === "") return english;
  try {
    const name = new Intl.DisplayNames([screen], { type: "language" }).of(iso);
    return name === undefined || name.toLowerCase() === iso.toLowerCase() ? english : name.charAt(0).toLocaleUpperCase(screen) + name.slice(1);
  } catch {
    return english;
  }
}

const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/**
 * Every code with its name, unknown first and then by name, that fits what is searched: a part of the name in the screen
 * language or in English, or the start of the code or of the ISO 639 code.
 */
export function languageChoices(screen: ScreenLanguage, search = "", offered?: OfferedLanguages): { code: number; name: string }[] {
  const wanted = plain(search.trim());
  const collator = new Intl.Collator(screen);
  return tableOf(offered)
    .map(([code, iso, english]) => ({ code, iso, english, name: languageCodeName(code, screen, offered) }))
    .filter((item) => wanted === "" || plain(item.name).includes(wanted) || plain(item.english).includes(wanted)
      || hexCode(item.code).toLowerCase().startsWith(wanted) || item.iso.toLowerCase().startsWith(wanted))
    .sort((a, b) => (a.code === 0 ? -1 : b.code === 0 ? 1 : collator.compare(a.name, b.name)))
    .map(({ code, name }) => ({ code, name }));
}
