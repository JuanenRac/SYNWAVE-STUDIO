// =============================================================================
// SYNWAVE - src/rds/texts/sources.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// Data sources. One row for each text, in the order en, es, de, fr, it, ja, zh, pt.
import type { Row } from "./index";

export const SOURCES = {
  sources: ["Data sources", "Fuentes de datos", "Datenquellen", "Sources de données", "Fonti di dati", "データソース", "数据源", "Fontes de dados"],
  sourcesHelp: ["Take the name and the radio text from outside. All start off; a source never raises a traffic announcement.", "Toman el nombre y el RadioText del exterior. Todas empiezan apagadas; una fuente nunca activa avisos de tráfico.", "Holen Name und RadioText von außen. Alle starten aus; eine Quelle löst nie eine Verkehrsdurchsage aus.", "Nom et RadioText venus de l'extérieur. Toutes désactivées au départ ; aucune n'active d'annonce routière.", "Prendono nome e RadioText dall'esterno. Partono spente; una fonte non attiva mai avvisi sul traffico.", "局名とRadioTextを外部から取得します。初期状態はすべて無効で、交通情報は起動しません。", "从外部获取台名和RadioText。默认全部关闭；数据源绝不触发路况播报。", "Obtêm o nome e o RadioText do exterior. Começam desligadas; uma fonte nunca ativa avisos de trânsito."],
  addSource: ["Add source", "Añadir fuente", "Quelle hinzufügen", "Ajouter une source", "Aggiungi fonte", "ソースを追加", "添加数据源", "Adicionar fonte"],
  id: ["Short name (a-z, 0-9, -)", "Nombre corto (a-z, 0-9, -)", "Kurzname (a-z, 0-9, -)", "Nom court (a-z, 0-9, -)", "Nome breve (a-z, 0-9, -)", "短い名前 (a-z, 0-9, -)", "短名称(a-z、0-9、-)", "Nome curto (a-z, 0-9, -)"],
  type: ["Type", "Tipo", "Typ", "Type", "Tipo", "種類", "类型", "Tipo"],
  type_mqtt: ["MQTT topic", "Tema MQTT", "MQTT-Topic", "Sujet MQTT", "Topic MQTT", "MQTTトピック", "MQTT主题", "Tópico MQTT"],
  type_http: ["Web answer (JSON or text)", "Respuesta web (JSON o texto)", "Web-Antwort (JSON oder Text)", "Réponse web (JSON ou texte)", "Risposta web (JSON o testo)", "Web応答 (JSONまたはテキスト)", "网页响应(JSON或文本)", "Resposta web (JSON ou texto)"],
  type_stream: ["Audio stream title", "Título del stream de audio", "Titel des Audiostreams", "Titre du flux audio", "Titolo dello stream audio", "音声ストリームの曲名", "音频流标题", "Título do stream de áudio"],
  type_file: ["Watched file", "Fichero vigilado", "Überwachte Datei", "Fichier surveillé", "File sorvegliato", "監視ファイル", "监视文件", "Ficheiro vigiado"],
  type_tcp: ["TCP line (tcp://host:port)", "Línea TCP (tcp://equipo:puerto)", "TCP-Zeile (tcp://host:port)", "Ligne TCP (tcp://hôte:port)", "Riga TCP (tcp://host:porta)", "TCPの1行 (tcp://host:port)", "TCP单行 (tcp://host:port)", "Linha TCP (tcp://anfitrião:porta)"],
  stripBrackets: ["Remove text in brackets", "Quitar el texto entre paréntesis", "Text in Klammern entfernen", "Retirer le texte entre parenthèses", "Togliere il testo tra parentesi", "かっこ内の文字を削除", "删除括号内的文字", "Retirar o texto entre parênteses"],
  minChars: ["Shortest item shown (characters, 0: all)", "Elemento más corto que se muestra (caracteres, 0: todos)", "Kürzester angezeigter Eintrag (Zeichen, 0: alle)", "Élément le plus court affiché (caractères, 0 : tous)", "Elemento più corto mostrato (caratteri, 0: tutti)", "表示する最短の長さ (文字数、0: すべて)", "显示的最短条目(字符数,0:全部)", "Item mais curto apresentado (carateres, 0: todos)"],
  hideWords: ["Words that hide the whole item (one per line)", "Palabras que ocultan todo el elemento (una por línea)", "Wörter, die den ganzen Eintrag ausblenden (je Zeile)", "Mots qui masquent tout l'élément (un par ligne)", "Parole che nascondono l'intero elemento (una per riga)", "項目全体を隠す語 (1行に1つ)", "使整条内容不显示的词(每行一个)", "Palavras que ocultam o item inteiro (uma por linha)"],
  url: ["Address", "Dirección", "Adresse", "Adresse", "Indirizzo", "アドレス", "地址", "Endereço"],
  topic: ["Topic", "Tema", "Topic", "Sujet", "Topic", "トピック", "主题", "Tópico"],
  path: ["Field in the JSON (such as now.title)", "Campo del JSON (como now.title)", "Feld im JSON (z. B. now.title)", "Champ du JSON (ex. now.title)", "Campo del JSON (es. now.title)", "JSON内の項目 (例 now.title)", "JSON字段(如 now.title)", "Campo no JSON (ex. now.title)"],
  file: ["File name in the server's source folder", "Nombre del fichero en la carpeta de fuentes del servidor", "Dateiname im Quellordner des Servers", "Nom du fichier dans le dossier des sources du serveur", "Nome del file nella cartella fonti del server", "サーバーのソースフォルダー内のファイル名", "服务器数据源文件夹中的文件名", "Nome do ficheiro na pasta de fontes do servidor"],
  username: ["User", "Usuario", "Benutzer", "Utilisateur", "Utente", "ユーザー", "用户名", "Utilizador"],
  password: ["Password", "Contraseña", "Passwort", "Mot de passe", "Password", "パスワード", "密码", "Palavra-passe"],
  passwordKept: ["empty keeps the stored one", "vacío conserva la guardada", "leer behält das gespeicherte", "vide : conserve l'actuel", "vuoto: resta quella salvata", "空欄は保存済みを維持", "留空保留已存密码", "vazio mantém a guardada"],
  insecure: ["Allow a link without TLS", "Permitir enlace sin TLS", "Verbindung ohne TLS zulassen", "Autoriser sans TLS", "Consenti senza TLS", "TLSなしを許可", "允许无TLS连接", "Permitir ligação sem TLS"],
  psTemplate: ["Template of the name", "Plantilla del nombre", "Vorlage für den Namen", "Modèle du nom", "Modello del nome", "局名のテンプレート", "台名模板", "Modelo do nome"],
  rtTemplate: ["Template of the radio text", "Plantilla del RadioText", "Vorlage für RadioText", "Modèle du RadioText", "Modello del RadioText", "RadioTextのテンプレート", "RadioText模板", "Modelo do RadioText"],
  refresh: ["Ask every (s)", "Consultar cada (s)", "Abfrage alle (s)", "Interroger toutes les (s)", "Interroga ogni (s)", "更新間隔 (秒)", "刷新间隔(秒)", "Consultar a cada (s)"],
  maxAge: ["Too old after (s)", "Caduca tras (s)", "Veraltet nach (s)", "Périmé après (s)", "Scade dopo (s)", "有効期間 (秒)", "过期时间(秒)", "Expira após (s)"],
  fallbackPs: ["Name without fresh data", "Nombre sin datos recientes", "Name ohne aktuelle Daten", "Nom sans données récentes", "Nome senza dati recenti", "データがない時の局名", "无新数据时的台名", "Nome sem dados recentes"],
  fallbackRt: ["Radio text without fresh data", "RadioText sin datos recientes", "RadioText ohne aktuelle Daten", "RadioText sans données récentes", "RadioText senza dati recenti", "データがない時のRadioText", "无新数据时的RadioText", "RadioText sem dados recentes"],
  blocked: ["Words to remove (one per line)", "Palabras que se quitan (una por línea)", "Zu entfernende Wörter (je Zeile)", "Mots à retirer (un par ligne)", "Parole da togliere (una per riga)", "削除する語 (1行に1つ)", "要删除的词(每行一个)", "Palavras a retirar (uma por linha)"],
  replacements: ["Changes, one per line: text=new text", "Cambios, uno por línea: texto=nuevo", "Ersetzungen je Zeile: Text=neu", "Remplacements par ligne : texte=nouveau", "Sostituzioni per riga: testo=nuovo", "置換 (1行に1つ: 元=新)", "替换(每行: 原文=新文)", "Substituições por linha: texto=novo"],
  titleCase: ["Capital at the start of each word", "Mayúscula al inicio de cada palabra", "Jedes Wort groß beginnen", "Majuscule à chaque mot", "Iniziale maiuscola per parola", "単語の先頭を大文字にする", "每个单词首字母大写", "Maiúscula no início de cada palavra"],
  test: ["Test source", "Probar fuente", "Quelle testen", "Tester la source", "Prova fonte", "ソースをテスト", "测试数据源", "Testar fonte"],
  raw: ["Received", "Recibido", "Empfangen", "Reçu", "Ricevuto", "受信値", "接收到", "Recebido"],
  saveSources: ["Save sources", "Guardar fuentes", "Quellen speichern", "Enregistrer les sources", "Salva fonti", "ソースを保存", "保存数据源", "Guardar fontes"],
  useSources: ["Sources these settings use (none ticked: all)", "Fuentes que usan estos ajustes (ninguna marcada: todas)", "Genutzte Quellen (keine markiert: alle)", "Sources utilisées (aucune cochée : toutes)", "Fonti usate (nessuna spuntata: tutte)", "使用するソース (未選択はすべて)", "本设置使用的数据源(不选则全部)", "Fontes usadas (nenhuma marcada: todas)"],
  status_off: ["Off", "Apagada", "Aus", "Désactivée", "Spenta", "無効", "关闭", "Desligada"],
  status_fresh: ["Receiving", "Recibiendo", "Empfängt", "Reçoit", "In ricezione", "受信中", "接收中", "A receber"],
  status_stale: ["Data too old", "Datos caducados", "Daten veraltet", "Données périmées", "Dati scaduti", "データが古い", "数据过期", "Dados antigos"],
  status_waiting: ["Waiting", "Esperando", "Wartet", "En attente", "In attesa", "待機中", "等待中", "À espera"],
  failed: ["Nothing received:", "No se ha recibido nada:", "Nichts empfangen:", "Rien reçu :", "Nulla ricevuto:", "受信できません:", "未收到数据:", "Nada recebido:"],
  sourceOthers: ["Webhook, HLS, playout link, RSS and sensors are not available yet.", "Webhook, HLS, enlace de automatización, RSS y sensores aún no están disponibles.", "Webhook, HLS, Automationsanbindung, RSS und Sensoren noch nicht verfügbar.", "Webhook, HLS, automate d'antenne, RSS et capteurs pas encore disponibles.", "Webhook, HLS, automazione, RSS e sensori non ancora disponibili.", "Webhook、HLS、送出連携、RSS、センサーは未対応です。", "Webhook、HLS、播出系统、RSS和传感器暂不可用。", "Webhook, HLS, automação de emissão, RSS e sensores ainda não disponíveis."],
} satisfies Record<string, Row>;
