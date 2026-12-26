// =============================================================================
// SYNWAVE - src/profileText.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The texts of the equipment profile in the eight languages of Studio. The type
// makes a missing text a type error.
import type { Language } from "./i18n";

const en = {
  title: "Equipment profile", chip: "Profile", FM: "FM only", DAB: "DAB only", FM_DAB: "FM and DAB",
  default: "Not fixed yet: every function is available", factory: "Fixed by the factory",
  unreadable: "Profile unreadable: nothing goes on air until the factory fixes it again",
  dac: "Output module", power: "Power model", modules: "Amplifier modules", fmPower: "FM power", dabPower: "DAB power", ceiling: "Highest output level",
  hidden: "The pages of the other band are hidden. Nothing is deleted.",
};

export type ProfileTexts = typeof en;

const es: ProfileTexts = {
  title: "Perfil del equipo", chip: "Perfil", FM: "Solo FM", DAB: "Solo DAB", FM_DAB: "FM y DAB",
  default: "Sin fijar: todas las funciones disponibles", factory: "Fijado por fábrica",
  unreadable: "Perfil ilegible: nada sale al aire hasta que fábrica lo fije de nuevo",
  dac: "Módulo de salida", power: "Modelo de potencia", modules: "Módulos amplificadores", fmPower: "Potencia FM", dabPower: "Potencia DAB", ceiling: "Nivel de salida máximo",
  hidden: "Las páginas de la otra banda están ocultas. No se borra nada.",
};

const de: ProfileTexts = {
  title: "Geräteprofil", chip: "Profil", FM: "Nur FM", DAB: "Nur DAB", FM_DAB: "FM und DAB",
  default: "Nicht festgelegt: alle Funktionen verfügbar", factory: "Vom Werk festgelegt",
  unreadable: "Profil unlesbar: nichts geht auf Sendung, bis das Werk es neu festlegt",
  dac: "Ausgangsmodul", power: "Leistungsmodell", modules: "Verstärkermodule", fmPower: "FM-Leistung", dabPower: "DAB-Leistung", ceiling: "Höchster Ausgangspegel",
  hidden: "Die Seiten des anderen Bandes sind ausgeblendet. Nichts wird gelöscht.",
};

const fr: ProfileTexts = {
  title: "Profil de l'équipement", chip: "Profil", FM: "FM seule", DAB: "DAB seul", FM_DAB: "FM et DAB",
  default: "Non fixé : toutes les fonctions sont disponibles", factory: "Fixé par l'usine",
  unreadable: "Profil illisible : rien ne passe à l'antenne tant que l'usine ne le fixe pas à nouveau",
  dac: "Module de sortie", power: "Modèle de puissance", modules: "Modules amplificateurs", fmPower: "Puissance FM", dabPower: "Puissance DAB", ceiling: "Niveau de sortie maximal",
  hidden: "Les pages de l'autre bande sont masquées. Rien n'est supprimé.",
};

const it: ProfileTexts = {
  title: "Profilo dell'apparato", chip: "Profilo", FM: "Solo FM", DAB: "Solo DAB", FM_DAB: "FM e DAB",
  default: "Non fissato: tutte le funzioni sono disponibili", factory: "Fissato in fabbrica",
  unreadable: "Profilo illeggibile: nulla va in onda finché la fabbrica non lo fissa di nuovo",
  dac: "Modulo di uscita", power: "Modello di potenza", modules: "Moduli amplificatori", fmPower: "Potenza FM", dabPower: "Potenza DAB", ceiling: "Livello di uscita massimo",
  hidden: "Le pagine dell'altra banda sono nascoste. Non si cancella nulla.",
};

const ja: ProfileTexts = {
  title: "装置プロファイル", chip: "プロファイル", FM: "FM のみ", DAB: "DAB のみ", FM_DAB: "FM と DAB",
  default: "未設定：すべての機能が使えます", factory: "工場で設定済み",
  unreadable: "プロファイルを読めません：工場で再設定するまで送信されません",
  dac: "出力モジュール", power: "出力モデル", modules: "増幅モジュール数", fmPower: "FM 出力", dabPower: "DAB 出力", ceiling: "出力レベルの上限",
  hidden: "もう一方の帯域の画面は非表示です。何も削除されません。",
};

const zh: ProfileTexts = {
  title: "设备配置", chip: "配置", FM: "仅 FM", DAB: "仅 DAB", FM_DAB: "FM 和 DAB",
  default: "尚未设定：所有功能可用", factory: "出厂已设定",
  unreadable: "配置无法读取：出厂重新设定之前不会播出",
  dac: "输出模块", power: "功率型号", modules: "功放模块数", fmPower: "FM 功率", dabPower: "DAB 功率", ceiling: "最高输出电平",
  hidden: "另一频段的页面已隐藏。不会删除任何内容。",
};

const pt: ProfileTexts = {
  title: "Perfil do equipamento", chip: "Perfil", FM: "Só FM", DAB: "Só DAB", FM_DAB: "FM e DAB",
  default: "Por definir: todas as funções disponíveis", factory: "Definido de fábrica",
  unreadable: "Perfil ilegível: nada vai para o ar até a fábrica o definir de novo",
  dac: "Módulo de saída", power: "Modelo de potência", modules: "Módulos amplificadores", fmPower: "Potência FM", dabPower: "Potência DAB", ceiling: "Nível de saída máximo",
  hidden: "As páginas da outra banda estão ocultas. Nada é apagado.",
};

export const PROFILE_TEXT: Record<Language, ProfileTexts> = { en, es, de, fr, it, ja, zh, pt };
