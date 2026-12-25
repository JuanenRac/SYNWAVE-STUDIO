// =============================================================================
// SYNWAVE - src/aboutText.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The words of the About screen.
import type { Language } from "./i18n";

const english = {
  intro: "SYNWAVE is free software for FM and DAB broadcasting equipment. What runs on this unit is listed here.",
  versions: "Versions", server: "Server", installed: "Installed: {0}", services: "Services the server declares",
  functions: "Functions", computer: "Services of the computer", none: "None declared.", simulated: "This server says it is a simulation: nothing is transmitted.",
  running: "running", stopped: "not running", unknown: "unknown", yes: "yes", no: "no", analyzer: "RF analyzer", pa: "Power amplifier",
  authorship: "Author and license", author: "Author", license: "License", code: "Source code",
};

export const ABOUT_TEXT: Record<Language, typeof english> = {
  en: english,
  es: { intro: "SYNWAVE es software libre para equipos de radiodifusión FM y DAB. Aquí se indica lo que funciona en este equipo.", versions: "Versiones", server: "Servidor", installed: "Instalado: {0}", services: "Servicios que declara el servidor", functions: "Funciones", computer: "Servicios del equipo", none: "Ninguno declarado.", simulated: "Este servidor dice ser una simulación: no se transmite nada.", running: "en marcha", stopped: "parado", unknown: "desconocido", yes: "sí", no: "no", analyzer: "Analizador de RF", pa: "Amplificador", authorship: "Autor y licencia", author: "Autor", license: "Licencia", code: "Código fuente" },
  de: { intro: "SYNWAVE ist freie Software für FM- und DAB-Sendetechnik. Hier steht, was auf diesem Gerät läuft.", versions: "Versionen", server: "Server", installed: "Installiert: {0}", services: "Vom Server gemeldete Dienste", functions: "Funktionen", computer: "Dienste des Rechners", none: "Keine gemeldet.", simulated: "Dieser Server bezeichnet sich als Simulation: Es wird nichts gesendet.", running: "läuft", stopped: "läuft nicht", unknown: "unbekannt", yes: "ja", no: "nein", analyzer: "HF-Analysator", pa: "Endstufe", authorship: "Autor und Lizenz", author: "Autor", license: "Lizenz", code: "Quellcode" },
  fr: { intro: "SYNWAVE est un logiciel libre pour les équipements de radiodiffusion FM et DAB. Voici ce qui fonctionne sur cet équipement.", versions: "Versions", server: "Serveur", installed: "Installé : {0}", services: "Services déclarés par le serveur", functions: "Fonctions", computer: "Services de l'ordinateur", none: "Aucun déclaré.", simulated: "Ce serveur se dit en simulation : rien n'est émis.", running: "en marche", stopped: "arrêté", unknown: "inconnu", yes: "oui", no: "non", analyzer: "Analyseur RF", pa: "Amplificateur", authorship: "Auteur et licence", author: "Auteur", license: "Licence", code: "Code source" },
  it: { intro: "SYNWAVE è software libero per apparati di radiodiffusione FM e DAB. Qui è indicato ciò che funziona su questo apparato.", versions: "Versioni", server: "Server", installed: "Installato: {0}", services: "Servizi dichiarati dal server", functions: "Funzioni", computer: "Servizi del computer", none: "Nessuno dichiarato.", simulated: "Questo server si dichiara una simulazione: non si trasmette nulla.", running: "in esecuzione", stopped: "fermo", unknown: "sconosciuto", yes: "sì", no: "no", analyzer: "Analizzatore RF", pa: "Amplificatore", authorship: "Autore e licenza", author: "Autore", license: "Licenza", code: "Codice sorgente" },
  ja: { intro: "SYNWAVE は FM と DAB の放送機器向けの自由ソフトウェアです。この機器で動作している内容を示します。", versions: "バージョン", server: "サーバー", installed: "インストール済み: {0}", services: "サーバーが申告するサービス", functions: "機能", computer: "コンピューターのサービス", none: "申告はありません。", simulated: "このサーバーはシミュレーションです。何も送信されません。", running: "動作中", stopped: "停止中", unknown: "不明", yes: "あり", no: "なし", analyzer: "RF アナライザー", pa: "電力増幅器", authorship: "作者とライセンス", author: "作者", license: "ライセンス", code: "ソースコード" },
  zh: { intro: "SYNWAVE 是用于 FM 和 DAB 广播设备的自由软件。这里列出本设备上运行的内容。", versions: "版本", server: "服务器", installed: "已安装：{0}", services: "服务器声明的服务", functions: "功能", computer: "计算机服务", none: "没有声明任何服务。", simulated: "该服务器声明为模拟运行：不发射任何信号。", running: "运行中", stopped: "未运行", unknown: "未知", yes: "有", no: "无", analyzer: "射频分析仪", pa: "功率放大器", authorship: "作者与许可证", author: "作者", license: "许可证", code: "源代码" },
  pt: { intro: "O SYNWAVE é software livre para equipamentos de radiodifusão FM e DAB. Aqui indica-se o que funciona neste equipamento.", versions: "Versões", server: "Servidor", installed: "Instalado: {0}", services: "Serviços declarados pelo servidor", functions: "Funções", computer: "Serviços do computador", none: "Nenhum declarado.", simulated: "Este servidor diz ser uma simulação: nada é emitido.", running: "a funcionar", stopped: "parado", unknown: "desconhecido", yes: "sim", no: "não", analyzer: "Analisador de RF", pa: "Amplificador", authorship: "Autor e licença", author: "Autor", license: "Licença", code: "Código-fonte" },
};
