// =============================================================================
// SYNWAVE - src/shellText.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The words of the frame around the screens and of the header of the dashboard.
import type { Language } from "./i18n";

const english = {
  console: "Studio console", collapse: "Collapse the menu", expand: "Expand the menu", server: "Server", version: "Version",
  linked: "Server synchronized", unlinked: "No link with the server", clock: "Time", simulation: "Simulation",
  heroTitle: "Transmitter operations", heroText: "The state of the transmitter at a glance: alarms, levels, power, temperature and the multiplex.",
  noAlarms: "All clear", activeNow: "active now", forward: "Forward power", deviation: "Peak deviation", capacity: "DAB capacity", temperature: "Amplifier temperature", consumption: "Consumption", 
};

export const SHELL_TEXT: Record<Language, typeof english> = {
  en: english,
  es: { console: "Consola del estudio", collapse: "Recoger el menú", expand: "Desplegar el menú", server: "Servidor", version: "Versión", linked: "Servidor sincronizado", unlinked: "Sin enlace con el servidor", clock: "Hora", simulation: "Simulación", heroTitle: "Operación del transmisor", heroText: "El estado del transmisor de un vistazo: alarmas, niveles, potencia, temperatura y múltiplex.", noAlarms: "Todo en orden", activeNow: "activas ahora", forward: "Potencia directa", deviation: "Desviación de pico", capacity: "Capacidad DAB", temperature: "Temperatura del amplificador", consumption: "Consumo",  },
  de: { console: "Studiokonsole", collapse: "Menü einklappen", expand: "Menü ausklappen", server: "Server", version: "Version", linked: "Server synchronisiert", unlinked: "Keine Verbindung zum Server", clock: "Uhrzeit", simulation: "Simulation", heroTitle: "Senderbetrieb", heroText: "Der Zustand des Senders auf einen Blick: Alarme, Pegel, Leistung, Temperatur und Multiplex.", noAlarms: "Alles in Ordnung", activeNow: "derzeit aktiv", forward: "Vorlaufleistung", deviation: "Spitzenhub", capacity: "DAB-Kapazität", temperature: "Temperatur der Endstufe", consumption: "Verbrauch",  },
  fr: { console: "Console de studio", collapse: "Réduire le menu", expand: "Déployer le menu", server: "Serveur", version: "Version", linked: "Serveur synchronisé", unlinked: "Aucune liaison avec le serveur", clock: "Heure", simulation: "Simulation", heroTitle: "Exploitation de l'émetteur", heroText: "L'état de l'émetteur en un coup d'œil : alarmes, niveaux, puissance, température et multiplex.", noAlarms: "Tout va bien", activeNow: "actives", forward: "Puissance directe", deviation: "Excursion de crête", capacity: "Capacité DAB", temperature: "Température de l'amplificateur", consumption: "Consommation",  },
  it: { console: "Console dello studio", collapse: "Riduci il menu", expand: "Espandi il menu", server: "Server", version: "Versione", linked: "Server sincronizzato", unlinked: "Nessun collegamento con il server", clock: "Ora", simulation: "Simulazione", heroTitle: "Esercizio del trasmettitore", heroText: "Lo stato del trasmettitore a colpo d'occhio: allarmi, livelli, potenza, temperatura e multiplex.", noAlarms: "Tutto in ordine", activeNow: "attivi ora", forward: "Potenza diretta", deviation: "Deviazione di picco", capacity: "Capacità DAB", temperature: "Temperatura dell'amplificatore", consumption: "Consumo",  },
  ja: { console: "スタジオコンソール", collapse: "メニューを折りたたむ", expand: "メニューを展開", server: "サーバー", version: "バージョン", linked: "サーバーと同期中", unlinked: "サーバーに接続できません", clock: "時刻", simulation: "シミュレーション", heroTitle: "送信機の運用", heroText: "送信機の状態を一目で確認：アラーム、レベル、電力、温度、マルチプレックス。", noAlarms: "異常なし", activeNow: "発生中", forward: "進行波電力", deviation: "ピーク周波数偏移", capacity: "DAB 容量", temperature: "アンプ温度", consumption: "消費電力",  },
  zh: { console: "演播室控制台", collapse: "收起菜单", expand: "展开菜单", server: "服务器", version: "版本", linked: "服务器已同步", unlinked: "与服务器没有连接", clock: "时间", simulation: "模拟", heroTitle: "发射机运行", heroText: "一眼掌握发射机状态：告警、电平、功率、温度和复用。", noAlarms: "一切正常", activeNow: "当前激活", forward: "正向功率", deviation: "峰值频偏", capacity: "DAB 容量", temperature: "功放温度", consumption: "功耗",  },
  pt: { console: "Consola do estúdio", collapse: "Recolher o menu", expand: "Expandir o menu", server: "Servidor", version: "Versão", linked: "Servidor sincronizado", unlinked: "Sem ligação ao servidor", clock: "Hora", simulation: "Simulação", heroTitle: "Operação do emissor", heroText: "O estado do emissor num relance: alarmes, níveis, potência, temperatura e multiplex.", noAlarms: "Tudo em ordem", activeNow: "ativos agora", forward: "Potência direta", deviation: "Desvio de pico", capacity: "Capacidade DAB", temperature: "Temperatura do amplificador", consumption: "Consumo",  },
};
