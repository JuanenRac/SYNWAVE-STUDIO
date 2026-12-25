// =============================================================================
// SYNWAVE - src/levellingText.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The texts of the loudness leveller and of the ETI and EDI files, in the eight
// languages of Studio.
import type { Language } from "./i18n";

const en = {
  leveller: "Loudness leveller", general: "General one", ofService: "The one of the station service", synwave: "SYNWAVE (light)", loudnorm: "FFmpeg loudnorm",
  missing: "not installed", inUse: "Levelled with", target: "Target: {lufs} LUFS, true peak {peak} dBTP. Each station turns it on or off with its loudness box.",
  files: "Files of the multiplex", etiFile: "Write ETI to a file", ediFile: "Write EDI to a file", filesHint: "Off as the station service ships them. A file grows while the output runs.",
};
type LevellingTexts = typeof en;

export const LEVELLING_TEXT: Record<Language, LevellingTexts> = {
  en,
  es: {
    leveller: "Nivelador de sonoridad", general: "El general", ofService: "El del servicio de emisoras", synwave: "SYNWAVE (ligero)", loudnorm: "FFmpeg loudnorm",
    missing: "no instalado", inUse: "Nivelado con", target: "Objetivo: {lufs} LUFS, pico real {peak} dBTP. Cada emisora lo activa o lo quita con su casilla de sonoridad.",
    files: "Ficheros del múltiplex", etiFile: "Escribir ETI en un fichero", ediFile: "Escribir EDI en un fichero", filesHint: "El servicio de emisoras los trae apagados. El fichero crece mientras la salida funciona.",
  },
  de: {
    leveller: "Lautheitsregler", general: "Der allgemeine", ofService: "Der des Senderdienstes", synwave: "SYNWAVE (leicht)", loudnorm: "FFmpeg loudnorm",
    missing: "nicht installiert", inUse: "Geregelt mit", target: "Ziel: {lufs} LUFS, True Peak {peak} dBTP. Jeder Sender schaltet ihn mit seinem Lautheitsfeld ein oder aus.",
    files: "Dateien des Multiplex", etiFile: "ETI in eine Datei schreiben", ediFile: "EDI in eine Datei schreiben", filesHint: "Ab Werk im Senderdienst aus. Die Datei wächst, solange der Ausgang läuft.",
  },
  fr: {
    leveller: "Égaliseur de sonie", general: "Le général", ofService: "Celui du service des stations", synwave: "SYNWAVE (léger)", loudnorm: "FFmpeg loudnorm",
    missing: "non installé", inUse: "Sonie réglée par", target: "Cible : {lufs} LUFS, crête réelle {peak} dBTP. Chaque station l'active ou non avec sa case de sonie.",
    files: "Fichiers du multiplex", etiFile: "Écrire l'ETI dans un fichier", ediFile: "Écrire l'EDI dans un fichier", filesHint: "Désactivés d'origine dans le service des stations. Le fichier grossit tant que la sortie fonctionne.",
  },
  it: {
    leveller: "Livellatore del volume percepito", general: "Quello generale", ofService: "Quello del servizio delle stazioni", synwave: "SYNWAVE (leggero)", loudnorm: "FFmpeg loudnorm",
    missing: "non installato", inUse: "Livellato con", target: "Obiettivo: {lufs} LUFS, picco reale {peak} dBTP. Ogni stazione lo attiva o no con la sua casella del volume.",
    files: "File del multiplex", etiFile: "Scrivere l'ETI in un file", ediFile: "Scrivere l'EDI in un file", filesHint: "Spenti di fabbrica nel servizio delle stazioni. Il file cresce finché l'uscita funziona.",
  },
  ja: {
    leveller: "ラウドネス調整方式", general: "全体の設定", ofService: "局サービスの設定", synwave: "SYNWAVE（軽量）", loudnorm: "FFmpeg loudnorm",
    missing: "未インストール", inUse: "使用中の調整方式", target: "目標：{lufs} LUFS、トゥルーピーク {peak} dBTP。各局はラウドネスのチェックで有効・無効を切り替えます。",
    files: "マルチプレックスのファイル", etiFile: "ETI をファイルに書き出す", ediFile: "EDI をファイルに書き出す", filesHint: "局サービスでは初期状態で無効です。出力中はファイルが大きくなります。",
  },
  zh: {
    leveller: "响度均衡器", general: "通用设置", ofService: "电台服务的设置", synwave: "SYNWAVE（轻量）", loudnorm: "FFmpeg loudnorm",
    missing: "未安装", inUse: "当前均衡器", target: "目标：{lufs} LUFS，真峰值 {peak} dBTP。每个电台用响度复选框开启或关闭。",
    files: "复用文件", etiFile: "将 ETI 写入文件", ediFile: "将 EDI 写入文件", filesHint: "电台服务出厂时关闭。输出运行期间文件会持续增大。",
  },
  pt: {
    leveller: "Nivelador de sonoridade", general: "O geral", ofService: "O do serviço de estações", synwave: "SYNWAVE (leve)", loudnorm: "FFmpeg loudnorm",
    missing: "não instalado", inUse: "Nivelado com", target: "Objetivo: {lufs} LUFS, pico real {peak} dBTP. Cada estação ativa-o ou não com a sua caixa de sonoridade.",
    files: "Ficheiros do multiplex", etiFile: "Escrever ETI num ficheiro", ediFile: "Escrever EDI num ficheiro", filesHint: "Desligados de origem no serviço de estações. O ficheiro cresce enquanto a saída funciona.",
  },
};
