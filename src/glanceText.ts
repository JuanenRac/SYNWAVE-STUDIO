// =============================================================================
// SYNWAVE - src/glanceText.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The names of the readings shown at a glance on the dashboard, in the eight languages.
import type { Language } from "./i18n";

export const GLANCE_TEXT = {
  en: {
    title: "At a glance", pa: "Power amplifier", supply: "Power supply", signal: "Frequency and FM", signalNoFm: "Frequency", dab: "DAB, ETI and EDI",
    forward: "Forward power", reflected: "Reflected power", vswr: "VSWR", paTemp: "Module temperature", inVoltage: "Input voltage",
    inCurrent: "Input current", consumption: "Total consumption", psuVoltage: "Amplifier supply", carrier: "Carrier frequency",
    refError: "Reference error", deviation: "Peak deviation", pilot: "Pilot deviation", capacity: "Capacity used",
    lostFrames: "Lost ETI frames", lostPackets: "Lost EDI packets", mer: "Modulation error ratio",
  },
  es: {
    title: "De un vistazo", pa: "Amplificador de potencia", supply: "Alimentación", signal: "Frecuencia y FM", signalNoFm: "Frecuencia", dab: "DAB, ETI y EDI",
    forward: "Potencia directa", reflected: "Potencia reflejada", vswr: "ROE", paTemp: "Temperatura del módulo", inVoltage: "Tensión de entrada",
    inCurrent: "Corriente de entrada", consumption: "Consumo total", psuVoltage: "Alimentación del amplificador", carrier: "Frecuencia portadora",
    refError: "Error de referencia", deviation: "Desviación de pico", pilot: "Desviación del piloto", capacity: "Capacidad usada",
    lostFrames: "Tramas ETI perdidas", lostPackets: "Paquetes EDI perdidos", mer: "Relación de error de modulación",
  },
  de: {
    title: "Auf einen Blick", pa: "Leistungsverstärker", supply: "Stromversorgung", signal: "Frequenz und FM", signalNoFm: "Frequenz", dab: "DAB, ETI und EDI",
    forward: "Vorlaufleistung", reflected: "Rücklaufleistung", vswr: "Stehwellenverhältnis", paTemp: "Modultemperatur", inVoltage: "Eingangsspannung",
    inCurrent: "Eingangsstrom", consumption: "Gesamtverbrauch", psuVoltage: "Verstärkerversorgung", carrier: "Trägerfrequenz",
    refError: "Referenzfehler", deviation: "Spitzenhub", pilot: "Pilothub", capacity: "Belegte Kapazität",
    lostFrames: "Verlorene ETI-Rahmen", lostPackets: "Verlorene EDI-Pakete", mer: "Modulationsfehlerverhältnis",
  },
  fr: {
    title: "En un coup d'œil", pa: "Amplificateur de puissance", supply: "Alimentation", signal: "Fréquence et FM", signalNoFm: "Fréquence", dab: "DAB, ETI et EDI",
    forward: "Puissance directe", reflected: "Puissance réfléchie", vswr: "ROS", paTemp: "Température du module", inVoltage: "Tension d'entrée",
    inCurrent: "Courant d'entrée", consumption: "Consommation totale", psuVoltage: "Alimentation de l'amplificateur", carrier: "Fréquence porteuse",
    refError: "Erreur de référence", deviation: "Excursion de crête", pilot: "Excursion du pilote", capacity: "Capacité utilisée",
    lostFrames: "Trames ETI perdues", lostPackets: "Paquets EDI perdus", mer: "Taux d'erreur de modulation",
  },
  it: {
    title: "A colpo d'occhio", pa: "Amplificatore di potenza", supply: "Alimentazione", signal: "Frequenza e FM", signalNoFm: "Frequenza", dab: "DAB, ETI e EDI",
    forward: "Potenza diretta", reflected: "Potenza riflessa", vswr: "ROS", paTemp: "Temperatura del modulo", inVoltage: "Tensione di ingresso",
    inCurrent: "Corrente di ingresso", consumption: "Consumo totale", psuVoltage: "Alimentazione dell'amplificatore", carrier: "Frequenza portante",
    refError: "Errore di riferimento", deviation: "Deviazione di picco", pilot: "Deviazione del pilota", capacity: "Capacità usata",
    lostFrames: "Trame ETI perse", lostPackets: "Pacchetti EDI persi", mer: "Rapporto di errore di modulazione",
  },
  ja: {
    title: "ひと目で確認", pa: "電力増幅器", supply: "電源", signal: "周波数と FM", signalNoFm: "周波数", dab: "DAB・ETI・EDI",
    forward: "進行波電力", reflected: "反射波電力", vswr: "VSWR", paTemp: "モジュール温度", inVoltage: "入力電圧",
    inCurrent: "入力電流", consumption: "総消費電力", psuVoltage: "増幅器の電源電圧", carrier: "搬送波周波数",
    refError: "基準誤差", deviation: "ピーク偏移", pilot: "パイロット偏移", capacity: "使用容量",
    lostFrames: "欠落した ETI フレーム", lostPackets: "欠落した EDI パケット", mer: "変調誤差比",
  },
  zh: {
    title: "一目了然", pa: "功率放大器", supply: "电源", signal: "频率与 FM", signalNoFm: "频率", dab: "DAB、ETI 和 EDI",
    forward: "正向功率", reflected: "反射功率", vswr: "驻波比", paTemp: "模块温度", inVoltage: "输入电压",
    inCurrent: "输入电流", consumption: "总功耗", psuVoltage: "功放供电电压", carrier: "载波频率",
    refError: "参考误差", deviation: "峰值频偏", pilot: "导频频偏", capacity: "已用容量",
    lostFrames: "丢失的 ETI 帧", lostPackets: "丢失的 EDI 包", mer: "调制误差比",
  },
  pt: {
    title: "Num relance", pa: "Amplificador de potência", supply: "Alimentação", signal: "Frequência e FM", signalNoFm: "Frequência", dab: "DAB, ETI e EDI",
    forward: "Potência direta", reflected: "Potência refletida", vswr: "ROE", paTemp: "Temperatura do módulo", inVoltage: "Tensão de entrada",
    inCurrent: "Corrente de entrada", consumption: "Consumo total", psuVoltage: "Alimentação do amplificador", carrier: "Frequência portadora",
    refError: "Erro de referência", deviation: "Desvio de pico", pilot: "Desvio do piloto", capacity: "Capacidade usada",
    lostFrames: "Tramas ETI perdidas", lostPackets: "Pacotes EDI perdidos", mer: "Razão de erro de modulação",
  },
} as const satisfies Record<Language, Record<string, string>>;

export type GlanceKey = keyof (typeof GLANCE_TEXT)["en"];
