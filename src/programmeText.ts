// =============================================================================
// SYNWAVE - src/programmeText.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The texts of the Programme area in the eight languages of Studio. The type
// makes a missing text a type error.
import type { Language } from "./i18n";

const en = {
  intro: "Labels, texts, audio source and announcements by time of day. Nothing here arms or starts the transmitter.",
  notLinked: "The server does not send the programme to an encoder yet: it is kept, shown and announced.",
  tooOld: "This server does not offer this yet. Update SYNWAVE-SERVER.",
  now: "In force now", nothing: "Nothing is set", zone: "Time zone", localTime: "Local time", source: "From", fromDefault: "Defaults", fromOverride: "Manual override",
  next: "Next change", none: "None", at: "Time", preview: "Coming changes", days: "Days ahead", noChanges: "No changes in this time",
  truncated: "Only the first changes are shown.", skipped: "Does not happen: the clock skips that hour",
  grid: "Weekly grid", events: "One-off events", defaults: "Defaults", emptyDay: "Nothing",
  service_label: "Service name", short_label: "Short name", radiotext: "RadioText", dls: "DLS (digital radio text)", audio_source: "Audio source", announcements: "Announcements",
  an_road_traffic: "Road traffic", an_transport: "Transport", an_warning: "Warning", an_news: "News", an_weather: "Weather", an_event: "Event",
  an_special_event: "Special event", an_programme_information: "Programme information", an_sport: "Sport", an_financial: "Financial",
  override: "Manual override", overrideHint: "Fields left empty follow the timetable.", minutes: "Minutes (empty: until released)", apply: "Override now",
  release: "Release override", active: "Override in force", until: "until", untilReleased: "until released",
  edit: "Edit the timetable", addWeekly: "Add weekly entry", addEvent: "Add event", name: "Name", start: "Start", end: "End", weekdays: "Days", remove: "Remove",
  save: "Save timetable", discard: "Discard changes", saved: "Timetable saved", changedElsewhere: "The timetable changed on the server. Discard your changes to see it.",
  problems: "The timetable was not saved:", conflict: "overlaps with, setting the same fields:", badValue: "value not accepted", unsaved: "Changes not saved",
  endHint: "An end before the start is on the next day; 24:00 is the end of the day.",
};

export type ProgrammeTexts = typeof en;

const es: ProgrammeTexts = {
  intro: "Nombres, textos, fuente de audio y avisos según la hora. Nada aquí arma ni inicia el transmisor.",
  notLinked: "El servidor todavía no envía la programación a un codificador: la guarda, la muestra y la anuncia.",
  tooOld: "Este servidor todavía no ofrece esto. Actualice SYNWAVE-SERVER.",
  now: "En vigor ahora", nothing: "No hay nada fijado", zone: "Zona horaria", localTime: "Hora local", source: "Origen", fromDefault: "Valores por defecto", fromOverride: "Anulación manual",
  next: "Próximo cambio", none: "Ninguno", at: "Hora", preview: "Cambios previstos", days: "Días a mostrar", noChanges: "Sin cambios en este periodo",
  truncated: "Solo se muestran los primeros cambios.", skipped: "No ocurre: el reloj salta esa hora",
  grid: "Parrilla semanal", events: "Eventos puntuales", defaults: "Valores por defecto", emptyDay: "Nada",
  service_label: "Nombre del servicio", short_label: "Nombre corto", radiotext: "RadioText", dls: "DLS (texto de radio digital)", audio_source: "Fuente de audio", announcements: "Avisos",
  an_road_traffic: "Tráfico", an_transport: "Transporte", an_warning: "Advertencia", an_news: "Noticias", an_weather: "Tiempo", an_event: "Acto",
  an_special_event: "Acto especial", an_programme_information: "Información de programas", an_sport: "Deportes", an_financial: "Economía",
  override: "Anulación manual", overrideHint: "Los campos vacíos siguen la programación.", minutes: "Minutos (vacío: hasta liberarla)", apply: "Anular ahora",
  release: "Liberar la anulación", active: "Anulación en vigor", until: "hasta", untilReleased: "hasta que se libere",
  edit: "Editar la programación", addWeekly: "Añadir entrada semanal", addEvent: "Añadir evento", name: "Nombre de la entrada", start: "Inicio", end: "Fin", weekdays: "Días", remove: "Quitar",
  save: "Guardar la programación", discard: "Descartar cambios", saved: "Programación guardada", changedElsewhere: "La programación ha cambiado en el servidor. Descarte sus cambios para verla.",
  problems: "La programación no se ha guardado:", conflict: "se solapa con esta otra y fija los mismos campos:", badValue: "valor no aceptado", unsaved: "Cambios sin guardar",
  endHint: "Un fin anterior al inicio es del día siguiente; 24:00 es el final del día.",
};

const de: ProgrammeTexts = {
  intro: "Namen, Texte, Audioquelle und Durchsagen nach Uhrzeit. Nichts hier macht den Sender scharf oder startet ihn.",
  notLinked: "Der Server sendet das Programm noch nicht an einen Encoder: Er speichert, zeigt und meldet es.",
  tooOld: "Dieser Server bietet das noch nicht an. Aktualisieren Sie SYNWAVE-SERVER.",
  now: "Jetzt gültig", nothing: "Nichts festgelegt", zone: "Zeitzone", localTime: "Ortszeit", source: "Herkunft", fromDefault: "Vorgaben", fromOverride: "Manuelle Übersteuerung",
  next: "Nächste Änderung", none: "Keine", at: "Zeit", preview: "Kommende Änderungen", days: "Tage im Voraus", noChanges: "Keine Änderungen in diesem Zeitraum",
  truncated: "Nur die ersten Änderungen werden angezeigt.", skipped: "Findet nicht statt: Die Uhr überspringt diese Stunde",
  grid: "Wochenraster", events: "Einmalige Ereignisse", defaults: "Vorgaben", emptyDay: "Nichts",
  service_label: "Name des Dienstes", short_label: "Kurzname", radiotext: "RadioText", dls: "DLS (Text im Digitalradio)", audio_source: "Audioquelle", announcements: "Durchsagen",
  an_road_traffic: "Straßenverkehr", an_transport: "Öffentlicher Verkehr", an_warning: "Warnung", an_news: "Nachrichten", an_weather: "Wetter", an_event: "Veranstaltung",
  an_special_event: "Sonderereignis", an_programme_information: "Programmhinweise", an_sport: "Sport", an_financial: "Wirtschaft",
  override: "Manuelle Übersteuerung", overrideHint: "Leere Felder folgen dem Programmplan.", minutes: "Minuten (leer: bis zur Freigabe)", apply: "Jetzt übersteuern",
  release: "Übersteuerung aufheben", active: "Übersteuerung aktiv", until: "bis", untilReleased: "bis zur Freigabe",
  edit: "Programmplan bearbeiten", addWeekly: "Wocheneintrag hinzufügen", addEvent: "Ereignis hinzufügen", name: "Bezeichnung", start: "Beginn", end: "Ende", weekdays: "Tage", remove: "Entfernen",
  save: "Programmplan speichern", discard: "Änderungen verwerfen", saved: "Programmplan gespeichert", changedElsewhere: "Der Programmplan wurde auf dem Server geändert. Verwerfen Sie Ihre Änderungen, um ihn zu sehen.",
  problems: "Der Programmplan wurde nicht gespeichert:", conflict: "überschneidet sich und setzt dieselben Felder wie:", badValue: "Wert nicht angenommen", unsaved: "Nicht gespeicherte Änderungen",
  endHint: "Ein Ende vor dem Beginn liegt am nächsten Tag; 24:00 ist das Tagesende.",
};

const fr: ProgrammeTexts = {
  intro: "Noms, textes, source audio et annonces selon l'heure. Rien ici n'arme ni ne démarre l'émetteur.",
  notLinked: "Le serveur n'envoie pas encore le programme à un encodeur : il le conserve, l'affiche et l'annonce.",
  tooOld: "Ce serveur ne propose pas encore cela. Mettez à jour SYNWAVE-SERVER.",
  now: "En vigueur maintenant", nothing: "Rien n'est défini", zone: "Fuseau horaire", localTime: "Heure locale", source: "Origine", fromDefault: "Valeurs par défaut", fromOverride: "Forçage manuel",
  next: "Prochain changement", none: "Aucun", at: "Heure", preview: "Changements à venir", days: "Jours affichés", noChanges: "Aucun changement sur cette période",
  truncated: "Seuls les premiers changements sont affichés.", skipped: "N'a pas lieu : l'horloge saute cette heure",
  grid: "Grille hebdomadaire", events: "Événements ponctuels", defaults: "Valeurs par défaut", emptyDay: "Rien",
  service_label: "Nom du service", short_label: "Nom court", radiotext: "RadioText", dls: "DLS (texte de la radio numérique)", audio_source: "Source audio", announcements: "Annonces",
  an_road_traffic: "Circulation", an_transport: "Transports", an_warning: "Avertissement", an_news: "Informations", an_weather: "Météo", an_event: "Événement",
  an_special_event: "Événement spécial", an_programme_information: "Informations sur les programmes", an_sport: "Sports", an_financial: "Économie",
  override: "Forçage manuel", overrideHint: "Les champs vides suivent la programmation.", minutes: "Minutes (vide : jusqu'à la levée)", apply: "Forcer maintenant",
  release: "Lever le forçage", active: "Forçage en vigueur", until: "jusqu'à", untilReleased: "jusqu'à sa levée",
  edit: "Modifier la programmation", addWeekly: "Ajouter une entrée hebdomadaire", addEvent: "Ajouter un événement", name: "Intitulé", start: "Début", end: "Fin", weekdays: "Jours", remove: "Retirer",
  save: "Enregistrer la programmation", discard: "Abandonner les changements", saved: "Programmation enregistrée", changedElsewhere: "La programmation a changé sur le serveur. Abandonnez vos changements pour la voir.",
  problems: "La programmation n'a pas été enregistrée :", conflict: "chevauche et définit les mêmes champs que :", badValue: "valeur refusée", unsaved: "Changements non enregistrés",
  endHint: "Une fin avant le début est le lendemain ; 24:00 est la fin de la journée.",
};

const it: ProgrammeTexts = {
  intro: "Nomi, testi, sorgente audio e annunci in base all'ora. Qui nulla arma o avvia il trasmettitore.",
  notLinked: "Il server non invia ancora il palinsesto a un codificatore: lo conserva, lo mostra e lo annuncia.",
  tooOld: "Questo server non lo offre ancora. Aggiornare SYNWAVE-SERVER.",
  now: "In vigore ora", nothing: "Niente di impostato", zone: "Fuso orario", localTime: "Ora locale", source: "Origine", fromDefault: "Valori predefiniti", fromOverride: "Forzatura manuale",
  next: "Prossima modifica", none: "Nessuna", at: "Ora", preview: "Modifiche in arrivo", days: "Giorni da mostrare", noChanges: "Nessuna modifica in questo periodo",
  truncated: "Sono mostrate solo le prime modifiche.", skipped: "Non avviene: l'orologio salta quell'ora",
  grid: "Griglia settimanale", events: "Eventi singoli", defaults: "Valori predefiniti", emptyDay: "Niente",
  service_label: "Nome del servizio", short_label: "Nome breve", radiotext: "RadioText", dls: "DLS (testo della radio digitale)", audio_source: "Sorgente audio", announcements: "Annunci",
  an_road_traffic: "Traffico", an_transport: "Trasporti", an_warning: "Avviso", an_news: "Notiziario", an_weather: "Meteo", an_event: "Evento",
  an_special_event: "Evento speciale", an_programme_information: "Informazioni sui programmi", an_sport: "Sport", an_financial: "Economia",
  override: "Forzatura manuale", overrideHint: "I campi vuoti seguono il palinsesto.", minutes: "Minuti (vuoto: fino al rilascio)", apply: "Forza ora",
  release: "Rilascia la forzatura", active: "Forzatura in vigore", until: "fino a", untilReleased: "fino al rilascio",
  edit: "Modifica il palinsesto", addWeekly: "Aggiungi voce settimanale", addEvent: "Aggiungi evento", name: "Nome della voce", start: "Inizio", end: "Fine", weekdays: "Giorni", remove: "Rimuovi",
  save: "Salva il palinsesto", discard: "Annulla le modifiche", saved: "Palinsesto salvato", changedElsewhere: "Il palinsesto è cambiato sul server. Annulla le modifiche per vederlo.",
  problems: "Il palinsesto non è stato salvato:", conflict: "si sovrappone e imposta gli stessi campi di:", badValue: "valore non accettato", unsaved: "Modifiche non salvate",
  endHint: "Una fine prima dell'inizio è del giorno dopo; 24:00 è la fine del giorno.",
};

const ja: ProgrammeTexts = {
  intro: "時刻に応じた名称、テキスト、音声ソース、告知です。この画面の操作で送信機が起動することはありません。",
  notLinked: "サーバーはまだ番組情報をエンコーダーに送りません。保存、表示、通知のみを行います。",
  tooOld: "このサーバーはまだ対応していません。SYNWAVE-SERVER を更新してください。",
  now: "現在有効な内容", nothing: "設定なし", zone: "タイムゾーン", localTime: "現地時刻", source: "設定元", fromDefault: "既定値", fromOverride: "手動上書き",
  next: "次の変更", none: "なし", at: "時刻", preview: "今後の変更", days: "表示する日数", noChanges: "この期間の変更はありません",
  truncated: "最初の変更のみ表示しています。", skipped: "実行されません：時計がこの時間帯を飛び越えます",
  grid: "週間番組表", events: "単発イベント", defaults: "既定値", emptyDay: "なし",
  service_label: "サービス名", short_label: "短縮名", radiotext: "ラジオテキスト", dls: "DLS（デジタルラジオの文字情報）", audio_source: "音声ソース", announcements: "告知",
  an_road_traffic: "道路交通", an_transport: "公共交通", an_warning: "警告", an_news: "ニュース", an_weather: "天気", an_event: "催し",
  an_special_event: "特別な催し", an_programme_information: "番組情報", an_sport: "スポーツ", an_financial: "経済",
  override: "手動上書き", overrideHint: "空欄の項目は番組表に従います。", minutes: "分（空欄：解除するまで）", apply: "今すぐ上書き",
  release: "上書きを解除", active: "上書き中", until: "終了：", untilReleased: "解除するまで",
  edit: "番組表を編集", addWeekly: "週間の枠を追加", addEvent: "イベントを追加", name: "枠の名前", start: "開始", end: "終了", weekdays: "曜日", remove: "削除",
  save: "番組表を保存", discard: "変更を破棄", saved: "番組表を保存しました", changedElsewhere: "サーバー上の番組表が変わりました。表示するには変更を破棄してください。",
  problems: "番組表は保存されませんでした：", conflict: "次の枠と重なり、同じ項目を設定しています：", badValue: "受け付けられない値です", unsaved: "未保存の変更があります",
  endHint: "開始より前の終了は翌日を意味します。24:00 は一日の終わりです。",
};

const zh: ProgrammeTexts = {
  intro: "按时间设置名称、文字、音频源和插播通告。这里的任何操作都不会启动发射机。",
  notLinked: "服务器尚未把节目信息发送给编码器：只做保存、显示和通知。",
  tooOld: "此服务器尚不支持该功能。请更新 SYNWAVE-SERVER。",
  now: "当前生效", nothing: "未设置任何内容", zone: "时区", localTime: "当地时间", source: "来源", fromDefault: "默认值", fromOverride: "手动覆盖",
  next: "下一次变更", none: "无", at: "时间", preview: "即将发生的变更", days: "向后天数", noChanges: "此期间没有变更",
  truncated: "仅显示最前面的变更。", skipped: "不会执行：时钟跳过了该时段",
  grid: "每周节目表", events: "一次性事件", defaults: "默认值", emptyDay: "无",
  service_label: "业务名称", short_label: "简称", radiotext: "广播文本", dls: "DLS（数字广播文字）", audio_source: "音频源", announcements: "插播通告",
  an_road_traffic: "路况", an_transport: "公共交通", an_warning: "警示", an_news: "新闻", an_weather: "天气", an_event: "活动",
  an_special_event: "特别活动", an_programme_information: "节目信息", an_sport: "体育", an_financial: "财经",
  override: "手动覆盖", overrideHint: "留空的项目按节目表执行。", minutes: "分钟数（留空：直到解除）", apply: "立即覆盖",
  release: "解除覆盖", active: "覆盖生效中", until: "直到", untilReleased: "直到解除",
  edit: "编辑节目表", addWeekly: "添加每周条目", addEvent: "添加事件", name: "条目名称", start: "开始", end: "结束", weekdays: "星期", remove: "删除",
  save: "保存节目表", discard: "放弃更改", saved: "节目表已保存", changedElsewhere: "服务器上的节目表已变更。放弃你的更改后即可查看。",
  problems: "节目表未保存：", conflict: "与以下条目重叠并设置了相同的项目：", badValue: "数值未被接受", unsaved: "有未保存的更改",
  endHint: "结束早于开始表示次日结束；24:00 表示当天结束。",
};

const pt: ProgrammeTexts = {
  intro: "Nomes, textos, fonte de áudio e avisos conforme a hora. Nada aqui arma nem inicia o emissor.",
  notLinked: "O servidor ainda não envia a programação a um codificador: guarda-a, mostra-a e anuncia-a.",
  tooOld: "Este servidor ainda não oferece isto. Atualize o SYNWAVE-SERVER.",
  now: "Em vigor agora", nothing: "Nada definido", zone: "Fuso horário", localTime: "Hora local", source: "Origem", fromDefault: "Predefinições", fromOverride: "Substituição manual",
  next: "Próxima alteração", none: "Nenhuma", at: "Hora", preview: "Alterações previstas", days: "Dias a mostrar", noChanges: "Sem alterações neste período",
  truncated: "Só são mostradas as primeiras alterações.", skipped: "Não acontece: o relógio salta essa hora",
  grid: "Grelha semanal", events: "Eventos pontuais", defaults: "Predefinições", emptyDay: "Nada",
  service_label: "Nome do serviço", short_label: "Nome curto", radiotext: "RadioText", dls: "DLS (texto da rádio digital)", audio_source: "Fonte de áudio", announcements: "Avisos",
  an_road_traffic: "Trânsito", an_transport: "Transportes", an_warning: "Alerta", an_news: "Notícias", an_weather: "Meteorologia", an_event: "Acontecimento",
  an_special_event: "Acontecimento especial", an_programme_information: "Informação de programas", an_sport: "Desporto", an_financial: "Economia",
  override: "Substituição manual", overrideHint: "Os campos vazios seguem a programação.", minutes: "Minutos (vazio: até ser libertada)", apply: "Substituir agora",
  release: "Libertar a substituição", active: "Substituição em vigor", until: "até", untilReleased: "até ser libertada",
  edit: "Editar a programação", addWeekly: "Adicionar entrada semanal", addEvent: "Adicionar evento", name: "Nome da entrada", start: "Início", end: "Fim", weekdays: "Dias", remove: "Retirar",
  save: "Guardar a programação", discard: "Descartar alterações", saved: "Programação guardada", changedElsewhere: "A programação mudou no servidor. Descarte as suas alterações para a ver.",
  problems: "A programação não foi guardada:", conflict: "sobrepõe-se e define os mesmos campos que:", badValue: "valor não aceite", unsaved: "Alterações por guardar",
  endHint: "Um fim antes do início é no dia seguinte; 24:00 é o fim do dia.",
};

export const PROGRAMME_TEXT: Record<Language, ProgrammeTexts> = { en, es, de, fr, it, ja, zh, pt };
