// =============================================================================
// SYNWAVE - src/views/power/texts.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The texts of the output level timetable: en, es, de, fr, it, ja, zh, pt.
import type { Row } from "../../rds/texts";

export const POWER = {
  title: ["Output level by time of day", "Nivel de salida por horario", "Ausgangspegel nach Uhrzeit", "Niveau de sortie par horaire", "Livello di uscita a orario", "時間帯ごとの出力レベル", "按时段的输出电平", "Nível de saída por horário"],
  help: ["It only lowers the level set for the transmitter and never switches RF on. Mute, faults and protections go before it. Simulated: no transmitter is commanded.", "Solo baja el nivel configurado en el transmisor y nunca enciende RF. El silencio, los fallos y las protecciones mandan. Simulado: no se ordena nada a ningún transmisor.", "Senkt nur den eingestellten Pegel und schaltet nie HF ein. Stummschaltung, Fehler und Schutz gehen vor. Simuliert: kein Sender wird angesteuert.", "Il ne fait que baisser le niveau réglé et n'active jamais la RF. Coupure, défauts et protections priment. Simulé : aucun émetteur n'est commandé.", "Abbassa soltanto il livello impostato e non accende mai la RF. Silenziamento, guasti e protezioni prevalgono. Simulato: nessun trasmettitore è comandato.", "設定レベルを下げるだけで、RFは起動しません。ミュート、故障、保護が優先します。シミュレーションのため送信機は操作しません。", "只会降低发射机设定的电平，绝不开启射频。静音、故障和保护优先。仅为模拟：不控制任何发射机。", "Só baixa o nível definido no transmissor e nunca liga a RF. Silenciar, falhas e proteções prevalecem. Simulado: nenhum transmissor é comandado."],
  enabled: ["Timetable on", "Horario activado", "Zeitplan an", "Grille active", "Palinsesto attivo", "時間割を有効", "启用时间表", "Horário ligado"],
  inForce: ["In force", "En vigor", "Aktuell gültig", "En vigueur", "In vigore", "現在値", "当前生效", "Em vigor"],
  configured: ["Set for the transmitter", "Configurado en el transmisor", "Am Sender eingestellt", "Réglé sur l'émetteur", "Impostato sul trasmettitore", "送信機の設定値", "发射机设定值", "Definido no transmissor"],
  onAir: ["RF on (simulated)", "Con RF (simulada)", "HF an (simuliert)", "RF active (simulée)", "RF accesa (simulata)", "RFオン (模擬)", "射频开启(模拟)", "RF ligada (simulada)"],
  offAir: ["RF off", "Sin RF", "HF aus", "RF coupée", "RF spenta", "RFオフ", "射频关闭", "RF desligada"],
  noClock: ["The clock is not synchronised: the level in force stays.", "El reloj no está sincronizado: se mantiene el nivel en vigor.", "Die Uhr ist nicht synchron: der Pegel bleibt.", "Horloge non synchronisée : le niveau reste.", "Orologio non sincronizzato: il livello resta.", "時計が未同期のため、現在のレベルを維持します。", "时钟未同步：保持当前电平。", "Relógio não sincronizado: mantém-se o nível."],
  level: ["Level (dB, -60 to 0)", "Nivel (dB, -60 a 0)", "Pegel (dB, -60 bis 0)", "Niveau (dB, -60 à 0)", "Livello (dB, -60-0)", "レベル (dB, -60～0)", "电平(dB, -60到0)", "Nível (dB, -60 a 0)"],
  limit: ["Licensed limit (dB, empty for none)", "Límite de la licencia (dB, vacío sin límite)", "Lizenzgrenze (dB, leer: keine)", "Limite de licence (dB, vide : aucune)", "Limite di licenza (dB, vuoto: nessuno)", "免許上の上限 (dB、空欄はなし)", "许可上限(dB，留空为无)", "Limite da licença (dB, vazio sem limite)"],
  saveLimit: ["Set the limit", "Fijar el límite", "Grenze setzen", "Fixer la limite", "Imposta limite", "上限を設定", "设置上限", "Definir o limite"],
  day: ["Day level", "Nivel de día", "Tagpegel", "Niveau de jour", "Livello diurno", "昼のレベル", "白天电平", "Nível de dia"],
  night: ["Night level", "Nivel de noche", "Nachtpegel", "Niveau de nuit", "Livello notturno", "夜のレベル", "夜间电平", "Nível de noite"],
  dayFrom: ["Day starts", "El día empieza", "Tag beginnt", "Début du jour", "Inizio giorno", "昼の開始", "白天开始", "O dia começa"],
  nightFrom: ["Night starts", "La noche empieza", "Nacht beginnt", "Début de la nuit", "Inizio notte", "夜の開始", "夜间开始", "A noite começa"],
  useTwo: ["Use two slots, the same every day", "Usar dos franjas iguales todos los días", "Zwei Fenster, jeden Tag gleich", "Deux créneaux identiques chaque jour", "Due fasce uguali ogni giorno", "毎日同じ2つの時間帯を使う", "使用每天相同的两个时段", "Usar duas faixas iguais todos os dias"],
  richer: ["This timetable was made in a higher profile; it is kept as it is.", "Este horario se hizo en un perfil superior; se conserva tal cual.", "Dieser Zeitplan stammt aus einem höheren Profil und bleibt.", "Cette grille vient d'un profil supérieur ; elle est conservée.", "Palinsesto creato in un profilo superiore; resta invariato.", "この時間割は上位プロファイルで作成されたため、そのまま保持します。", "该时间表由更高配置档创建，保持原样。", "Este horário foi feito num perfil superior; mantém-se."],
  ramp: ["Ramp between levels (s)", "Rampa entre niveles (s)", "Rampe zwischen Pegeln (s)", "Rampe entre niveaux (s)", "Rampa tra livelli (s)", "レベル間の移行時間 (秒)", "电平过渡时间(秒)", "Rampa entre níveis (s)"],
  other: ["In the hours left (empty: as set)", "En las horas sin franja (vacío: el configurado)", "Übrige Stunden (leer: wie eingestellt)", "Reste du temps (vide : réglage)", "Ore restanti (vuoto: impostato)", "その他の時間 (空欄は設定値)", "其余时间(留空为设定值)", "Nas horas restantes (vazio: o definido)"],
  override: ["Use this level now (empty: none)", "Forzar este nivel (vacío: ninguno)", "Diesen Pegel erzwingen (leer: keiner)", "Forcer ce niveau (vide : aucun)", "Forza questo livello (vuoto: nessuno)", "このレベルを強制 (空欄はなし)", "立即强制此电平(留空为无)", "Forçar este nível (vazio: nenhum)"],
  asSet: ["as set", "el configurado", "wie eingestellt", "réglage", "impostato", "設定値", "设定值", "o definido"],
  save: ["Save timetable", "Guardar horario", "Zeitplan speichern", "Enregistrer la grille", "Salva palinsesto", "時間割を保存", "保存时间表", "Guardar horário"],
} satisfies Record<string, string[]> as unknown as Record<
  "title" | "help" | "enabled" | "inForce" | "configured" | "onAir" | "offAir" | "noClock" | "level" | "limit" | "saveLimit" | "day" | "night" | "dayFrom" |
  "nightFrom" | "useTwo" | "richer" | "ramp" | "other" | "override" | "asSet" | "save", Row>;
