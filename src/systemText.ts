// =============================================================================
// SYNWAVE - src/systemText.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The texts of the server panel and of the Help area, in the eight languages of
// Studio. The type makes a missing text a type error.
import type { Language } from "./i18n";

const en = {
  title: "Server", intro: "The program of the server: how it is, what it has written and help for looking into a problem.",
  version: "Version", health: "Health", alarms: "Active alarms (critical)", uptime: "Server running for", hostUptime: "Machine running for",
  platform: "System", node: "Node.js", memory: "Memory of the server / free / total", load: "Load", disk: "Disk of the data (free / total)",
  data: "Saved data", dataMemory: "Kept in memory only: lost on restart", dataKept: "Kept on disk", dataFailing: "The disk does not take the data",
  mqtt: "MQTT broker", mqttNone: "Not configured", mqttOn: "Connected", mqttOff: "Not connected",
  refresh: "Refresh", logs: "Log", showLog: "Show the log", noLog: "The log is empty", downloadLog: "Download the log",
  diagnostics: "Download diagnostics", diagnosticsHint: "One file for looking into a problem, without passwords, tokens, keys, paths or names of people.",
  restart: "Restart the server", restartConfirm: "Restart the server now? It does not answer for a few seconds.",
  restarting: "Restart ordered. Wait until the server answers again.",
  restartOff: "Restarting from Studio is switched off on this server (SYNWAVE_RESTART_ENABLED).",
  refused: "The server refused.", tooOld: "This server does not offer this yet. Update SYNWAVE-SERVER.",
  helpIntro: "What each part of Studio does.",
  helpSafety: "Arming and activation exist only towards a simulated supervisor, are off unless the server switches them on, and need your confirmation. Nothing shown here is real hardware.",
  about: "About", studioVersion: "Studio version", serverVersion: "Server version", license: "License", author: "Author", source: "Source code",
};

export type SystemTexts = typeof en;

const es: SystemTexts = {
  title: "Servidor", intro: "El programa del servidor: cómo está, qué ha escrito y ayuda para estudiar un problema.",
  version: "Versión", health: "Salud", alarms: "Alarmas activas (críticas)", uptime: "Servidor en marcha desde hace", hostUptime: "Equipo en marcha desde hace",
  platform: "Sistema", node: "Node.js", memory: "Memoria del servidor / libre / total", load: "Carga", disk: "Disco de los datos (libre / total)",
  data: "Datos guardados", dataMemory: "Solo en memoria: se pierden al reiniciar", dataKept: "Guardados en disco", dataFailing: "El disco no admite los datos",
  mqtt: "Broker MQTT", mqttNone: "Sin configurar", mqttOn: "Conectado", mqttOff: "Sin conexión",
  refresh: "Actualizar", logs: "Registro", showLog: "Ver el registro", noLog: "El registro está vacío", downloadLog: "Descargar el registro",
  diagnostics: "Descargar el diagnóstico", diagnosticsHint: "Un fichero para estudiar un problema, sin contraseñas, tokens, claves, rutas ni nombres de personas.",
  restart: "Reiniciar el servidor", restartConfirm: "¿Reiniciar el servidor ahora? No responderá durante unos segundos.",
  restarting: "Reinicio ordenado. Espere a que el servidor vuelva a responder.",
  restartOff: "Reiniciar desde Studio está desactivado en este servidor (SYNWAVE_RESTART_ENABLED).",
  refused: "El servidor lo ha rechazado.", tooOld: "Este servidor todavía no ofrece esto. Actualice SYNWAVE-SERVER.",
  helpIntro: "Qué hace cada parte de Studio.",
  helpSafety: "El armado y la activación existen solo hacia un supervisor simulado, están apagados salvo que el servidor los active y piden su confirmación. Nada de lo que se ve es hardware real.",
  about: "Acerca de", studioVersion: "Versión de Studio", serverVersion: "Versión del servidor", license: "Licencia", author: "Autor", source: "Código fuente",
};

const de: SystemTexts = {
  title: "Server", intro: "Das Serverprogramm: sein Zustand, seine Meldungen und Hilfe bei der Fehlersuche.",
  version: "Version", health: "Zustand", alarms: "Aktive Alarme (kritisch)", uptime: "Server läuft seit", hostUptime: "Rechner läuft seit",
  platform: "System", node: "Node.js", memory: "Speicher des Servers / frei / gesamt", load: "Last", disk: "Datenträger der Daten (frei / gesamt)",
  data: "Gespeicherte Daten", dataMemory: "Nur im Arbeitsspeicher: beim Neustart verloren", dataKept: "Auf dem Datenträger gespeichert", dataFailing: "Der Datenträger nimmt die Daten nicht an",
  mqtt: "MQTT-Broker", mqttNone: "Nicht eingerichtet", mqttOn: "Verbunden", mqttOff: "Nicht verbunden",
  refresh: "Aktualisieren", logs: "Protokoll", showLog: "Protokoll anzeigen", noLog: "Das Protokoll ist leer", downloadLog: "Protokoll herunterladen",
  diagnostics: "Diagnose herunterladen", diagnosticsHint: "Eine Datei zur Fehlersuche, ohne Passwörter, Token, Schlüssel, Pfade oder Personennamen.",
  restart: "Server neu starten", restartConfirm: "Server jetzt neu starten? Er antwortet einige Sekunden lang nicht.",
  restarting: "Neustart angeordnet. Warten Sie, bis der Server wieder antwortet.",
  restartOff: "Der Neustart aus Studio ist auf diesem Server abgeschaltet (SYNWAVE_RESTART_ENABLED).",
  refused: "Der Server hat abgelehnt.", tooOld: "Dieser Server bietet das noch nicht an. Aktualisieren Sie SYNWAVE-SERVER.",
  helpIntro: "Was die einzelnen Teile von Studio tun.",
  helpSafety: "Scharfschalten und Aktivieren gibt es nur zu einer simulierten Überwachung, sie sind aus, solange der Server sie nicht einschaltet, und verlangen Ihre Bestätigung. Nichts hier ist echte Hardware.",
  about: "Über", studioVersion: "Version von Studio", serverVersion: "Version des Servers", license: "Lizenz", author: "Autor", source: "Quellcode",
};

const fr: SystemTexts = {
  title: "Serveur", intro: "Le programme du serveur : son état, ce qu'il a écrit et de l'aide pour étudier un problème.",
  version: "Version du programme", health: "Santé", alarms: "Alarmes actives (critiques)", uptime: "Serveur en marche depuis", hostUptime: "Machine en marche depuis",
  platform: "Système", node: "Node.js", memory: "Mémoire du serveur / libre / totale", load: "Charge", disk: "Disque des données (libre / total)",
  data: "Données enregistrées", dataMemory: "En mémoire seulement : perdues au redémarrage", dataKept: "Conservées sur le disque", dataFailing: "Le disque n'accepte pas les données",
  mqtt: "Courtier MQTT", mqttNone: "Non configuré", mqttOn: "Connecté", mqttOff: "Non connecté",
  refresh: "Actualiser", logs: "Journal", showLog: "Afficher le journal", noLog: "Le journal est vide", downloadLog: "Télécharger le journal",
  diagnostics: "Télécharger le diagnostic", diagnosticsHint: "Un fichier pour étudier un problème, sans mots de passe, jetons, clés, chemins ni noms de personnes.",
  restart: "Redémarrer le serveur", restartConfirm: "Redémarrer le serveur maintenant ? Il ne répond pas pendant quelques secondes.",
  restarting: "Redémarrage demandé. Attendez que le serveur réponde de nouveau.",
  restartOff: "Le redémarrage depuis Studio est désactivé sur ce serveur (SYNWAVE_RESTART_ENABLED).",
  refused: "Le serveur a refusé.", tooOld: "Ce serveur ne propose pas encore cela. Mettez à jour SYNWAVE-SERVER.",
  helpIntro: "Ce que fait chaque partie de Studio.",
  helpSafety: "L'armement et l'activation n'existent que vers un superviseur simulé, sont coupés tant que le serveur ne les active pas et demandent votre confirmation. Rien de ce qui est affiché n'est du matériel réel.",
  about: "À propos", studioVersion: "Version de Studio", serverVersion: "Version du serveur", license: "Licence", author: "Auteur", source: "Code source",
};

const it: SystemTexts = {
  title: "Server", intro: "Il programma del server: come sta, che cosa ha scritto e un aiuto per studiare un problema.",
  version: "Versione", health: "Salute", alarms: "Allarmi attivi (critici)", uptime: "Server in funzione da", hostUptime: "Macchina in funzione da",
  platform: "Sistema", node: "Node.js", memory: "Memoria del server / libera / totale", load: "Carico", disk: "Disco dei dati (libero / totale)",
  data: "Dati salvati", dataMemory: "Solo in memoria: persi al riavvio", dataKept: "Conservati su disco", dataFailing: "Il disco non accetta i dati",
  mqtt: "Broker MQTT", mqttNone: "Non configurato", mqttOn: "Connesso", mqttOff: "Non connesso",
  refresh: "Aggiorna", logs: "Registro", showLog: "Mostra il registro", noLog: "Il registro è vuoto", downloadLog: "Scarica il registro",
  diagnostics: "Scarica la diagnostica", diagnosticsHint: "Un file per studiare un problema, senza password, token, chiavi, percorsi o nomi di persone.",
  restart: "Riavvia il server", restartConfirm: "Riavviare il server adesso? Non risponde per alcuni secondi.",
  restarting: "Riavvio richiesto. Attendere che il server risponda di nuovo.",
  restartOff: "Il riavvio da Studio è disattivato su questo server (SYNWAVE_RESTART_ENABLED).",
  refused: "Il server ha rifiutato.", tooOld: "Questo server non lo offre ancora. Aggiornare SYNWAVE-SERVER.",
  helpIntro: "Che cosa fa ogni parte di Studio.",
  helpSafety: "Armamento e attivazione esistono solo verso un supervisore simulato, sono spenti finché il server non li attiva e richiedono la sua conferma. Niente di ciò che si vede è hardware reale.",
  about: "Informazioni", studioVersion: "Versione di Studio", serverVersion: "Versione del server", license: "Licenza", author: "Autore", source: "Codice sorgente",
};

const ja: SystemTexts = {
  title: "サーバー", intro: "サーバープログラムの状態、出力した内容、問題を調べるための補助です。",
  version: "バージョン", health: "状態", alarms: "有効なアラーム（重大）", uptime: "サーバーの稼働時間", hostUptime: "装置の稼働時間",
  platform: "システム", node: "Node.js の版", memory: "サーバーの使用メモリ / 空き / 合計", load: "負荷", disk: "データのディスク（空き / 合計）",
  data: "保存データ", dataMemory: "メモリのみ：再起動で失われます", dataKept: "ディスクに保存されています", dataFailing: "ディスクに保存できません",
  mqtt: "MQTT ブローカー", mqttNone: "未設定", mqttOn: "接続中", mqttOff: "未接続",
  refresh: "更新", logs: "ログ", showLog: "ログを表示", noLog: "ログは空です", downloadLog: "ログをダウンロード",
  diagnostics: "診断データをダウンロード", diagnosticsHint: "問題を調べるためのファイルです。パスワード、トークン、鍵、パス、人の名前は含まれません。",
  restart: "サーバーを再起動", restartConfirm: "サーバーを今すぐ再起動しますか。数秒間応答しません。",
  restarting: "再起動を指示しました。サーバーが再び応答するまでお待ちください。",
  restartOff: "このサーバーでは Studio からの再起動は無効です（SYNWAVE_RESTART_ENABLED）。",
  refused: "サーバーが拒否しました。", tooOld: "このサーバーはまだこの機能に対応していません。SYNWAVE-SERVER を更新してください。",
  helpIntro: "Studio の各部分の役割です。",
  helpSafety: "アームと送信開始は模擬の監視装置に対してのみあり、サーバーで有効にしない限り無効で、確認が必要です。表示内容は実機のものではありません。",
  about: "このソフトウェアについて", studioVersion: "Studio のバージョン", serverVersion: "サーバーのバージョン", license: "ライセンス", author: "作者", source: "ソースコード",
};

const zh: SystemTexts = {
  title: "服务器", intro: "服务器程序的状况、它写下的内容，以及排查问题的帮助。",
  version: "版本", health: "健康状况", alarms: "活动告警（严重）", uptime: "服务器已运行", hostUptime: "设备已运行",
  platform: "系统", node: "Node.js 版本", memory: "服务器内存 / 可用 / 总计", load: "负载", disk: "数据所在磁盘（可用 / 总计）",
  data: "保存的数据", dataMemory: "仅保存在内存中：重启后丢失", dataKept: "已保存在磁盘上", dataFailing: "磁盘无法写入数据",
  mqtt: "MQTT 代理", mqttNone: "未配置", mqttOn: "已连接", mqttOff: "未连接",
  refresh: "刷新", logs: "日志", showLog: "查看日志", noLog: "日志为空", downloadLog: "下载日志",
  diagnostics: "下载诊断数据", diagnosticsHint: "用于排查问题的单个文件，不含密码、令牌、密钥、路径或人员姓名。",
  restart: "重启服务器", restartConfirm: "现在重启服务器吗？它将有几秒钟无响应。",
  restarting: "已下达重启指令。请等待服务器重新响应。",
  restartOff: "此服务器未启用从 Studio 重启（SYNWAVE_RESTART_ENABLED）。",
  refused: "服务器拒绝了请求。", tooOld: "此服务器尚不提供该功能。请更新 SYNWAVE-SERVER。",
  helpIntro: "Studio 各部分的作用。",
  helpSafety: "待发和启动仅面向模拟的监控器，除非服务器启用否则处于关闭状态，并且需要您确认。这里显示的内容都不是真实硬件。",
  about: "关于", studioVersion: "Studio 版本", serverVersion: "服务器版本", license: "许可证", author: "作者", source: "源代码",
};

const pt: SystemTexts = {
  title: "Servidor", intro: "O programa do servidor: como está, o que escreveu e ajuda para estudar um problema.",
  version: "Versão", health: "Saúde", alarms: "Alarmes ativos (críticos)", uptime: "Servidor em funcionamento há", hostUptime: "Equipamento em funcionamento há",
  platform: "Sistema operativo", node: "Node.js", memory: "Memória do servidor / livre / total", load: "Carga", disk: "Disco dos dados (livre / total)",
  data: "Dados guardados", dataMemory: "Apenas em memória: perdem-se ao reiniciar", dataKept: "Guardados em disco", dataFailing: "O disco não aceita os dados",
  mqtt: "Broker MQTT", mqttNone: "Não configurado", mqttOn: "Ligado", mqttOff: "Desligado",
  refresh: "Atualizar", logs: "Registo", showLog: "Ver o registo", noLog: "O registo está vazio", downloadLog: "Descarregar o registo",
  diagnostics: "Descarregar o diagnóstico", diagnosticsHint: "Um ficheiro para estudar um problema, sem palavras-passe, tokens, chaves, caminhos nem nomes de pessoas.",
  restart: "Reiniciar o servidor", restartConfirm: "Reiniciar o servidor agora? Não responde durante alguns segundos.",
  restarting: "Reinício pedido. Aguarde que o servidor volte a responder.",
  restartOff: "Reiniciar a partir do Studio está desativado neste servidor (SYNWAVE_RESTART_ENABLED).",
  refused: "O servidor recusou.", tooOld: "Este servidor ainda não oferece isto. Atualize o SYNWAVE-SERVER.",
  helpIntro: "O que faz cada parte do Studio.",
  helpSafety: "O armamento e a ativação existem apenas para um supervisor simulado, estão desligados salvo se o servidor os ativar e pedem a sua confirmação. Nada do que se vê é equipamento real.",
  about: "Acerca de", studioVersion: "Versão do Studio", serverVersion: "Versão do servidor", license: "Licença", author: "Autor", source: "Código-fonte",
};

export const SYSTEM_TEXT: Record<Language, SystemTexts> = { en, es, de, fr, it, ja, zh, pt };
