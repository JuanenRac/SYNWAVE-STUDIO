// =============================================================================
// SYNWAVE - src/muxControlText.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// Words of the remote control of the DAB multiplexer, in the order of LANGUAGES.
import type { Language } from "./i18n";

const LANGUAGES: readonly Language[] = ["en", "es", "de", "fr", "it", "ja", "zh", "pt"];

const ROWS = [
  ["title", "Multiplexer remote control", "Control remoto del multiplexor", "Fernsteuerung des Multiplexers", "Télécommande du multiplexeur", "Controllo remoto del multiplexer", "マルチプレクサーのリモート制御", "复用器远程控制", "Controlo remoto do multiplexador"],
  ["note", "Changes go to the multiplexer program on this computer. Nothing is transmitted.", "Los cambios van al programa multiplexor de este equipo. No se transmite nada.", "Änderungen gehen an das Multiplexer-Programm auf diesem Rechner. Es wird nichts gesendet.", "Les changements vont au programme multiplexeur de cet ordinateur. Rien n'est émis.", "Le modifiche vanno al programma multiplexer di questo computer. Non si trasmette nulla.", "変更はこのコンピューターのマルチプレクサープログラムに送られます。電波は出ません。", "更改发送给本机的复用器程序。不会发射任何信号。", "As alterações vão para o programa multiplexador deste computador. Nada é transmitido."],
  ["offTitle", "Switched off", "Desactivado", "Ausgeschaltet", "Désactivé", "Disattivato", "無効", "已关闭", "Desligado"],
  ["offHint", "Switch it on in Configuration (setting stations.mux_control).", "Actívalo en Configuración (ajuste stations.mux_control).", "Unter Konfiguration einschalten (Einstellung stations.mux_control).", "Activez-le dans Configuration (réglage stations.mux_control).", "Attivalo in Configurazione (impostazione stations.mux_control).", "設定画面で有効にします（項目 stations.mux_control）。", "请在“配置”中开启（设置项 stations.mux_control）。", "Ligue-o em Configuração (definição stations.mux_control)."],
  ["unset", "This multiplex has no control address set up.", "Este múltiplex no tiene dirección de control configurada.", "Für diesen Multiplex ist keine Steueradresse eingerichtet.", "Ce multiplex n'a pas d'adresse de contrôle configurée.", "Questo multiplex non ha un indirizzo di controllo configurato.", "このマルチプレックスには制御アドレスが設定されていません。", "此复用未设置控制地址。", "Este multiplex não tem endereço de controlo configurado."],
  ["linkOk", "Connected", "Conectado", "Verbunden", "Connecté", "Collegato", "接続中", "已连接", "Ligado"],
  ["linkUnreachable", "The multiplexer does not answer", "El multiplexor no contesta", "Der Multiplexer antwortet nicht", "Le multiplexeur ne répond pas", "Il multiplexer non risponde", "マルチプレクサーが応答しません", "复用器没有响应", "O multiplexador não responde"],
  ["linkRefused", "The multiplexer does not accept the key", "El multiplexor no admite la clave", "Der Multiplexer nimmt den Schlüssel nicht an", "Le multiplexeur refuse la clé", "Il multiplexer non accetta la chiave", "マルチプレクサーが鍵を受け付けません", "复用器不接受密钥", "O multiplexador não aceita a chave"],
  ["multiplex", "Multiplex", "Múltiplex", "Multiplex", "Multiplex", "Multiplex", "マルチプレックス", "复用", "Multiplex"],
  ["ensemble", "Ensemble", "Conjunto", "Ensemble", "Ensemble", "Ensemble", "アンサンブル", "集合", "Conjunto"],
  ["mode", "Transmission mode", "Modo de transmisión", "Übertragungsmodus", "Mode de transmission", "Modo di trasmissione", "伝送モード", "传输模式", "Modo de transmissão"],
  ["reconfiguring", "Reconfiguring now", "Reconfigurando ahora", "Rekonfiguration läuft", "Reconfiguration en cours", "Riconfigurazione in corso", "再構成中", "正在重新配置", "A reconfigurar"],
  ["reconfigurations", "Reconfigurations", "Reconfiguraciones", "Rekonfigurationen", "Reconfigurations", "Riconfigurazioni", "再構成の回数", "重新配置次数", "Reconfigurações"],
  ["updates", "Live updates", "Cambios en caliente", "Änderungen im Betrieb", "Mises à jour à chaud", "Aggiornamenti a caldo", "稼働中の更新", "在线更新", "Atualizações em funcionamento"],
  ["refusedLast", "Last change refused by the multiplexer", "Último cambio rechazado por el multiplexor", "Zuletzt vom Multiplexer abgelehnte Änderung", "Dernier changement refusé par le multiplexeur", "Ultima modifica rifiutata dal multiplexer", "マルチプレクサーが最後に拒否した変更", "复用器最近拒绝的更改", "Última alteração recusada pelo multiplexador"],
  ["yes", "Yes", "Sí", "Ja", "Oui", "Sì", "はい", "是", "Sim"],
  ["no", "No", "No", "Nein", "Non", "No", "いいえ", "否", "Não"],
  ["services", "Services", "Servicios", "Dienste", "Services", "Servizi", "サービス", "业务", "Serviços"],
  ["subchannels", "Sub-channels", "Subcanales", "Unterkanäle", "Sous-canaux", "Sottocanali", "サブチャンネル", "子信道", "Subcanais"],
  ["subchannel", "Sub-channel", "Subcanal", "Unterkanal", "Sous-canal", "Sottocanale", "サブチャンネル", "子信道", "Subcanal"],
  ["name", "Name", "Nombre", "Name", "Nom", "Nome", "名称", "名称", "Nome"],
  ["shortName", "Short name (optional)", "Nombre corto (opcional)", "Kurzname (optional)", "Nom court (facultatif)", "Nome breve (facoltativo)", "短縮名（任意）", "短名称（可选）", "Nome curto (opcional)"],
  ["rename", "Change name", "Cambiar nombre", "Namen ändern", "Changer le nom", "Cambia nome", "名称を変更", "更改名称", "Mudar o nome"],
  ["pty", "Programme type", "Tipo de programa", "Programmtyp", "Type de programme", "Tipo di programma", "番組タイプ", "节目类型", "Tipo de programa"],
  ["ptyNone", "No programme type", "Sin tipo de programa", "Kein Programmtyp", "Aucun type de programme", "Nessun tipo di programma", "番組タイプなし", "无节目类型", "Sem tipo de programa"],
  ["set", "Set", "Aplicar", "Setzen", "Définir", "Imposta", "設定", "设置", "Definir"],
  ["inputOn", "Switch input on", "Activar entrada", "Eingang einschalten", "Activer l'entrée", "Attiva ingresso", "入力をオン", "开启输入", "Ligar a entrada"],
  ["inputOff", "Switch input off", "Desactivar entrada", "Eingang ausschalten", "Désactiver l'entrée", "Disattiva ingresso", "入力をオフ", "关闭输入", "Desligar a entrada"],
  ["destination", "Output destination", "Destino de salida", "Ausgabeziel", "Destination de sortie", "Destinazione di uscita", "出力先", "输出目的地", "Destino de saída"],
  ["number", "Number", "Número", "Nummer", "Numéro", "Numero", "番号", "编号", "Número"],
  ["start", "Start", "Iniciar", "Starten", "Démarrer", "Avvia", "開始", "开始", "Iniciar"],
  ["stop", "Stop", "Parar", "Beenden", "Arrêter", "Ferma", "終了", "停止", "Parar"],
  ["announcement", "Announcement", "Anuncio", "Durchsage", "Annonce", "Annuncio", "アナウンス", "通告", "Anúncio"],
  ["cluster", "Cluster", "Grupo (cluster)", "Cluster", "Groupe (cluster)", "Cluster", "クラスター", "群组", "Grupo (cluster)"],
  ["kinds", "Announcement kinds", "Clases de anuncio", "Durchsagearten", "Types d'annonce", "Tipi di annuncio", "アナウンスの種類", "通告类型", "Tipos de anúncio"],
  ["alarm", "Alarm", "Alarma", "Alarm", "Alarme", "Allarme", "緊急警報", "警报", "Alarme"],
  ["traffic", "Traffic", "Tráfico", "Verkehr", "Trafic", "Traffico", "道路交通", "路况", "Trânsito"],
  ["transport", "Transport", "Transporte", "Nahverkehr", "Transports", "Trasporti", "公共交通", "交通运输", "Transportes"],
  ["warning", "Warning", "Aviso", "Warnung", "Avertissement", "Avviso", "警告", "预警", "Aviso"],
  ["news", "News", "Noticias", "Nachrichten", "Informations", "Notizie", "ニュース", "新闻", "Notícias"],
  ["weather", "Weather", "El tiempo", "Wetter", "Météo", "Meteo", "天気", "天气", "Meteorologia"],
  ["event", "Event", "Acontecimiento", "Veranstaltung", "Événement", "Evento", "イベント", "活动", "Evento"],
  ["special", "Special event", "Suceso especial", "Sondermeldung", "Événement spécial", "Evento speciale", "特別イベント", "特别事件", "Acontecimento especial"],
  ["programme", "Programme information", "Información de programas", "Programmhinweise", "Informations sur les programmes", "Informazioni sui programmi", "番組情報", "节目信息", "Informação de programas"],
  ["sport", "Sport", "Deportes", "Sport", "Sport", "Sport", "スポーツ", "体育", "Desporto"],
  ["finance", "Finance", "Finanzas", "Wirtschaft", "Finance", "Finanza", "経済", "财经", "Finanças"],
  ["ensembleName", "Name of the ensemble", "Nombre del conjunto", "Name des Ensembles", "Nom de l'ensemble", "Nome dell'ensemble", "アンサンブル名", "集合名称", "Nome do conjunto"],
  ["files", "Multiplexer file", "Fichero del multiplexor", "Datei des Multiplexers", "Fichier du multiplexeur", "File del multiplexer", "マルチプレクサーの設定ファイル", "复用器文件", "Ficheiro do multiplexador"],
  ["reload", "Read the file again", "Releer el fichero", "Datei neu einlesen", "Relire le fichier", "Rileggi il file", "ファイルを読み直す", "重新读取文件", "Reler o ficheiro"],
  ["reconfigure", "Reconfigure the ensemble", "Reconfigurar el conjunto", "Ensemble rekonfigurieren", "Reconfigurer l'ensemble", "Riconfigura l'ensemble", "アンサンブルを再構成", "重新配置集合", "Reconfigurar o conjunto"],
  ["ask", "Send this order to the multiplexer?", "¿Enviar esta orden al multiplexor?", "Diesen Befehl an den Multiplexer senden?", "Envoyer cet ordre au multiplexeur ?", "Inviare questo comando al multiplexer?", "この命令をマルチプレクサーに送りますか。", "要向复用器发送此指令吗？", "Enviar esta ordem ao multiplexador?"],
  ["done", "The multiplexer accepted the order.", "El multiplexor ha aceptado la orden.", "Der Multiplexer hat den Befehl angenommen.", "Le multiplexeur a accepté l'ordre.", "Il multiplexer ha accettato il comando.", "マルチプレクサーが命令を受け付けました。", "复用器已接受指令。", "O multiplexador aceitou a ordem."],
  ["feature_off", "The remote control is switched off.", "El control remoto está desactivado.", "Die Fernsteuerung ist ausgeschaltet.", "La télécommande est désactivée.", "Il controllo remoto è disattivato.", "リモート制御は無効です。", "远程控制已关闭。", "O controlo remoto está desligado."],
  ["not_set_up", "This multiplex has no control address set up.", "Este múltiplex no tiene dirección de control configurada.", "Für diesen Multiplex ist keine Steueradresse eingerichtet.", "Ce multiplex n'a pas d'adresse de contrôle configurée.", "Questo multiplex non ha un indirizzo di controllo configurato.", "このマルチプレックスには制御アドレスが設定されていません。", "此复用未设置控制地址。", "Este multiplex não tem endereço de controlo configurado."],
  ["confirmation_required", "The order needs a confirmation.", "La orden necesita confirmación.", "Der Befehl muss bestätigt werden.", "L'ordre doit être confirmé.", "Il comando richiede una conferma.", "命令には確認が必要です。", "该指令需要确认。", "A ordem precisa de confirmação."],
  ["order_not_accepted", "A value of the order is not valid", "Un valor de la orden no es válido", "Ein Wert des Befehls ist ungültig", "Une valeur de l'ordre n'est pas valide", "Un valore del comando non è valido", "命令の値が正しくありません", "指令中的某个值无效", "Um valor da ordem não é válido"],
  ["multiplexer_refused", "The multiplexer refused the order", "El multiplexor ha rechazado la orden", "Der Multiplexer hat den Befehl abgelehnt", "Le multiplexeur a refusé l'ordre", "Il multiplexer ha rifiutato il comando", "マルチプレクサーが命令を拒否しました", "复用器拒绝了指令", "O multiplexador recusou a ordem"],
  ["not_answering", "The multiplexer does not answer.", "El multiplexor no contesta.", "Der Multiplexer antwortet nicht.", "Le multiplexeur ne répond pas.", "Il multiplexer non risponde.", "マルチプレクサーが応答しません。", "复用器没有响应。", "O multiplexador não responde."],
  ["not_authorised", "The multiplexer does not accept the key.", "El multiplexor no admite la clave.", "Der Multiplexer nimmt den Schlüssel nicht an.", "Le multiplexeur refuse la clé.", "Il multiplexer non accetta la chiave.", "マルチプレクサーが鍵を受け付けません。", "复用器不接受密钥。", "O multiplexador não aceita a chave."],
] as const;

export type MuxControlKey = (typeof ROWS)[number][0];

export const MUX_CONTROL_TEXT = Object.fromEntries(
  LANGUAGES.map((language, at) => [language, Object.fromEntries(ROWS.map((row) => [row[0], row[at + 1]!]))]),
) as Record<Language, Record<MuxControlKey, string>>;
