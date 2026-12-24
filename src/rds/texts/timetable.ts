// =============================================================================
// SYNWAVE - src/rds/texts/timetable.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// Timed texts, presets and the timetable. One row for each text, in the order en, es, de, fr, it, ja, zh, pt.
import type { Row } from "./index";

export const TIMETABLE = {
  timed: ["Timed texts", "Textos por horario", "Zeitgesteuerte Texte", "Textes horaires", "Testi a orario", "時刻指定テキスト", "定时文本", "Textos por horário"],
  timedHelp: ["A text of its own for some hours; of two, the higher priority wins and can interrupt everything else.", "Un texto propio en ciertas horas; entre dos gana la prioridad más alta, por encima de todo lo demás.", "Eigener Text zu bestimmten Zeiten; die höhere Priorität gewinnt und unterbricht alles.", "Un texte propre à certaines heures ; la priorité la plus haute l'emporte sur tout.", "Un testo proprio in certe ore; vince la priorità più alta, sopra tutto il resto.", "特定時間の専用テキスト。優先度の高い方が他を割り込みます。", "特定时段的专用文本；优先级高者覆盖其他内容。", "Um texto próprio em certas horas; ganha a prioridade mais alta, acima de tudo."],
  addTimed: ["Add timed text", "Añadir texto por horario", "Zeittext hinzufügen", "Ajouter un texte horaire", "Aggiungi testo a orario", "時刻指定テキストを追加", "添加定时文本", "Adicionar texto por horário"],
  target: ["Field", "Campo", "Feld", "Champ", "Campo", "項目", "字段", "Campo"],
  days: ["Days", "Días", "Tage", "Jours", "Giorni", "曜日", "星期", "Dias"],
  from: ["From", "Desde", "Von", "De", "Dalle", "開始", "开始", "Das"],
  to: ["To", "Hasta", "Bis", "À", "Alle", "終了", "结束", "Até"],
  priority: ["Priority (0 to 9)", "Prioridad (0 a 9)", "Priorität (0 bis 9)", "Priorité (0 à 9)", "Priorità (0-9)", "優先度 (0～9)", "优先级(0–9)", "Prioridade (0 a 9)"],
  presets: ["Saved presets", "Preajustes guardados", "Gespeicherte Voreinstellungen", "Préréglages enregistrés", "Preset salvati", "保存したプリセット", "已保存的预设", "Predefinições guardadas"],
  presetsHelp: ["A preset keeps the content of these settings. Applying it fills the form; nothing changes until you save.", "Un preajuste guarda el contenido de estos ajustes. Al aplicarlo rellena el formulario; nada cambia hasta guardar.", "Eine Voreinstellung hält den Inhalt fest. Anwenden füllt das Formular; erst Speichern ändert etwas.", "Un préréglage garde le contenu. L'appliquer remplit le formulaire ; rien ne change sans enregistrer.", "Un preset conserva il contenuto. Applicandolo si compila il modulo; nulla cambia finché non si salva.", "プリセットは内容を保持します。適用するとフォームに反映され、保存するまで変わりません。", "预设保存这些内容。应用后填入表单，保存前不生效。", "Uma predefinição guarda o conteúdo. Aplicar preenche o formulário; nada muda até guardar."],
  presetName: ["Name of the preset", "Nombre del preajuste", "Name der Voreinstellung", "Nom du préréglage", "Nome del preset", "プリセット名", "预设名称", "Nome da predefinição"],
  savePreset: ["Keep as preset", "Guardar como preajuste", "Als Voreinstellung merken", "Garder comme préréglage", "Salva come preset", "プリセットに保存", "存为预设", "Guardar como predefinição"],
  apply: ["Apply", "Aplicar", "Anwenden", "Appliquer", "Applica", "適用", "应用", "Aplicar"],
  delete: ["Delete", "Borrar", "Löschen", "Supprimer", "Elimina", "削除", "删除", "Eliminar"],
  timetable: ["Timetable", "Horario", "Zeitplan", "Grille horaire", "Palinsesto", "時間割", "时间表", "Horário"],
  timetableHelp: ["Takes a saved preset in each time slot, in the station's time zone. A date goes before the week; the override before all.", "Toma un preajuste en cada franja, en la zona horaria de la emisora. La fecha manda sobre la semana y el forzado sobre todo.", "Nimmt je Zeitfenster eine Voreinstellung, in der Senderzeitzone. Datum vor Woche, Vorrang vor allem.", "Prend un préréglage par créneau, au fuseau de la station. La date prime sur la semaine, le forçage sur tout.", "Prende un preset per fascia, nel fuso dell'emittente. La data prevale sulla settimana, la forzatura su tutto.", "局のタイムゾーンで時間帯ごとにプリセットを使います。日付指定は週間より、手動指定はすべてより優先。", "按电台时区在各时段使用预设。日期优先于周表，手动覆盖优先于一切。", "Usa uma predefinição em cada faixa, no fuso da estação. A data prevalece sobre a semana e o forçar sobre tudo."],
  addSlot: ["Add weekly slot", "Añadir franja semanal", "Wochenfenster hinzufügen", "Ajouter un créneau", "Aggiungi fascia settimanale", "週の時間帯を追加", "添加每周时段", "Adicionar faixa semanal"],
  addDate: ["Add date exception", "Añadir fecha especial", "Datumsausnahme hinzufügen", "Ajouter une exception datée", "Aggiungi data speciale", "特定日を追加", "添加特殊日期", "Adicionar data especial"],
  date: ["Date", "Fecha", "Datum", "Date", "Data", "日付", "日期", "Data"],
  preset: ["Preset", "Preajuste", "Voreinstellung", "Préréglage", "Preset", "プリセット", "预设", "Predefinição"],
  current: ["Current settings", "Ajustes actuales", "Aktuelle Einstellungen", "Réglages actuels", "Impostazioni attuali", "現在の設定", "当前设置", "Definições atuais"],
  defaultPreset: ["In the hours left", "En las horas sin franja", "In den übrigen Stunden", "Le reste du temps", "Nelle ore restanti", "その他の時間", "其余时间", "Nas horas restantes"],
  override: ["Use this preset now", "Forzar este preajuste", "Diese Voreinstellung erzwingen", "Forcer ce préréglage", "Forza questo preset", "このプリセットを強制", "立即强制使用", "Forçar esta predefinição"],
  until: ["Until", "Hasta", "Bis", "Jusqu'à", "Fino a", "終了日時", "截止", "Até"],
  changePi: ["Let a preset change the PI", "Permitir que un preajuste cambie el PI", "Voreinstellung darf PI ändern", "Autoriser un préréglage à changer le PI", "Consenti al preset di cambiare il PI", "プリセットによるPI変更を許可", "允许预设更改PI", "Permitir que uma predefinição mude o PI"],
  weekView: ["This week", "Esta semana", "Diese Woche", "Cette semaine", "Questa settimana", "今週", "本周", "Esta semana"],
  now: ["Now", "Ahora", "Jetzt", "Maintenant", "Adesso", "現在", "当前", "Agora"],
  next: ["Next", "Después", "Danach", "Ensuite", "Dopo", "次", "下一个", "A seguir"],
  conflict: ["Two slots of the same priority overlap; the first one wins:", "Dos franjas de igual prioridad se pisan; gana la primera:", "Zwei Fenster gleicher Priorität überlappen; das erste gilt:", "Deux créneaux de même priorité se chevauchent ; le premier l'emporte :", "Due fasce di pari priorità si sovrappongono; vince la prima:", "同じ優先度の時間帯が重なっています。先の方が有効:", "两个同优先级时段重叠，前者生效:", "Duas faixas com a mesma prioridade sobrepõem-se; ganha a primeira:"],
  previewAt: ["Preview at date and time", "Ver en una fecha y hora", "Vorschau für Datum und Uhrzeit", "Aperçu à une date et heure", "Anteprima a data e ora", "日時を指定してプレビュー", "按日期时间预览", "Ver numa data e hora"],
} satisfies Record<string, Row>;
