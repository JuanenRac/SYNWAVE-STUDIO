// =============================================================================
// SYNWAVE - src/processorText.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The words of the audio processor page in the eight languages. The names of the
// stages and settings come with the catalog of the server.
import type { Language } from "./i18n";

const english = {
  title: "Audio processor",
  intro: "The sound of each programme before it goes on the air, FM and DAB apart.",
  controlling: "You are controlling",
  notSent: "Simulation: these settings act on a simulated signal. They are not sent to synwave-fm nor to the multiplexer yet.",
  other: "The FM signal engine of the multiplexer has its own processor, which this page does not control.",
  channel: "Channel",
  on: "On", off: "Off", bypass: "Bypass", bypassed: "Bypassed", passing: "Off: the audio passes untouched.",
  active: "Processing", inactive: "Not processing",
  input: "Input", output: "Output", loudness: "Loudness", momentary: "Momentary", short: "Short term", integrated: "Integrated",
  reduction: "Gain of each stage", agc: "AGC gain", band: "Band", limiter: "Limiter reduction", leveller: "Leveller gain",
  spectrum: "Spectrum", deviation: "Peak deviation", power: "MPX power",
  stages: "Stages", preset: "Preset", choose: "Choose a preset", save: "Save as preset", name: "Preset name", remove: "Delete preset",
  config: "Lines for the configuration file of synwave-fm",
  readOnly: "Your role may look, not change.",
  noSettings: "This stage has no settings.",
  unavailable: "This server has no audio processor.",
  failed: "The change was not made",
  noMeters: "No meters from the server.",
};

export type ProcessorTexts = typeof english;

export const PROCESSOR_TEXT: Record<Language, ProcessorTexts> = {
  en: english,
  es: {
    title: "Procesador de audio", intro: "El sonido de cada programa antes de salir al aire, FM y DAB por separado.", controlling: "Estás controlando",
    notSent: "Simulación: estos ajustes actúan sobre una señal simulada. Todavía no se envían a synwave-fm ni al multiplexor.",
    other: "El motor de señal FM del multiplexor tiene su propio procesador, que esta página no controla.",
    channel: "Canal", on: "Encendido", off: "Apagado", bypass: "Puente", bypassed: "En puente", passing: "Apagado: el audio pasa sin tocar.",
    active: "Procesando", inactive: "Sin procesar", input: "Entrada", output: "Salida", loudness: "Sonoridad", momentary: "Momentánea", short: "Corto plazo", integrated: "Integrada",
    reduction: "Ganancia de cada etapa", agc: "Ganancia del AGC", band: "Banda", limiter: "Reducción del limitador", leveller: "Ganancia del nivelador",
    spectrum: "Espectro", deviation: "Desviación de pico", power: "Potencia MPX", stages: "Etapas", preset: "Preajuste", choose: "Elegir un preajuste",
    save: "Guardar como preajuste", name: "Nombre del preajuste", remove: "Borrar preajuste", config: "Líneas para el fichero de configuración de synwave-fm",
    readOnly: "Tu rol puede mirar, no cambiar.", noSettings: "Esta etapa no tiene ajustes.", unavailable: "Este servidor no tiene procesador de audio.",
    failed: "No se ha hecho el cambio", noMeters: "El servidor no da medidas.",
  },
  de: {
    title: "Audioprozessor", intro: "Der Klang jedes Programms vor der Ausstrahlung, FM und DAB getrennt.", controlling: "Sie steuern",
    notSent: "Simulation: Diese Einstellungen wirken auf ein simuliertes Signal. Sie werden noch nicht an synwave-fm oder den Multiplexer gesendet.",
    other: "Die FM-Signaleinheit des Multiplexers hat einen eigenen Prozessor, den diese Seite nicht steuert.",
    channel: "Kanal", on: "Ein", off: "Aus", bypass: "Bypass", bypassed: "Umgangen", passing: "Aus: Das Audio läuft unverändert durch.",
    active: "Arbeitet", inactive: "Arbeitet nicht", input: "Eingang", output: "Ausgang", loudness: "Lautheit", momentary: "Momentan", short: "Kurzzeit", integrated: "Integriert",
    reduction: "Verstärkung je Stufe", agc: "AGC-Verstärkung", band: "Band", limiter: "Limiter-Reduktion", leveller: "Pegelregler-Verstärkung",
    spectrum: "Spektrum", deviation: "Spitzenhub", power: "MPX-Leistung", stages: "Stufen", preset: "Voreinstellung", choose: "Voreinstellung wählen",
    save: "Als Voreinstellung speichern", name: "Name der Voreinstellung", remove: "Voreinstellung löschen", config: "Zeilen für die Konfigurationsdatei von synwave-fm",
    readOnly: "Ihre Rolle darf ansehen, nicht ändern.", noSettings: "Diese Stufe hat keine Einstellungen.", unavailable: "Dieser Server hat keinen Audioprozessor.",
    failed: "Die Änderung wurde nicht vorgenommen", noMeters: "Keine Messwerte vom Server.",
  },
  fr: {
    title: "Processeur audio", intro: "Le son de chaque programme avant l'antenne, FM et DAB séparément.", controlling: "Vous pilotez",
    notSent: "Simulation : ces réglages agissent sur un signal simulé. Ils ne sont pas encore envoyés à synwave-fm ni au multiplexeur.",
    other: "Le moteur de signal FM du multiplexeur a son propre processeur, que cette page ne pilote pas.",
    channel: "Canal", on: "Marche", off: "Arrêt", bypass: "Contournement", bypassed: "Contourné", passing: "Arrêt : l'audio passe sans être touché.",
    active: "En traitement", inactive: "Sans traitement", input: "Entrée", output: "Sortie", loudness: "Sonie", momentary: "Momentanée", short: "Court terme", integrated: "Intégrée",
    reduction: "Gain de chaque étage", agc: "Gain de l'AGC", band: "Bande", limiter: "Réduction du limiteur", leveller: "Gain du niveleur",
    spectrum: "Spectre", deviation: "Excursion de crête", power: "Puissance MPX", stages: "Étages", preset: "Préréglage", choose: "Choisir un préréglage",
    save: "Enregistrer comme préréglage", name: "Nom du préréglage", remove: "Supprimer le préréglage", config: "Lignes pour le fichier de configuration de synwave-fm",
    readOnly: "Votre rôle permet de voir, pas de modifier.", noSettings: "Cet étage n'a pas de réglages.", unavailable: "Ce serveur n'a pas de processeur audio.",
    failed: "La modification n'a pas été faite", noMeters: "Aucune mesure du serveur.",
  },
  it: {
    title: "Processore audio", intro: "Il suono di ogni programma prima della messa in onda, FM e DAB separati.", controlling: "Stai controllando",
    notSent: "Simulazione: queste impostazioni agiscono su un segnale simulato. Non vengono ancora inviate a synwave-fm né al multiplexer.",
    other: "Il motore del segnale FM del multiplexer ha un proprio processore, che questa pagina non controlla.",
    channel: "Canale", on: "Acceso", off: "Spento", bypass: "Bypass", bypassed: "Escluso", passing: "Spento: l'audio passa senza modifiche.",
    active: "In elaborazione", inactive: "Non elabora", input: "Ingresso", output: "Uscita", loudness: "Sonorità", momentary: "Momentanea", short: "A breve termine", integrated: "Integrata",
    reduction: "Guadagno di ogni stadio", agc: "Guadagno dell'AGC", band: "Banda", limiter: "Riduzione del limitatore", leveller: "Guadagno del livellatore",
    spectrum: "Spettro", deviation: "Deviazione di picco", power: "Potenza MPX", stages: "Stadi", preset: "Preimpostazione", choose: "Scegli una preimpostazione",
    save: "Salva come preimpostazione", name: "Nome della preimpostazione", remove: "Elimina preimpostazione", config: "Righe per il file di configurazione di synwave-fm",
    readOnly: "Il tuo ruolo può guardare, non modificare.", noSettings: "Questo stadio non ha impostazioni.", unavailable: "Questo server non ha il processore audio.",
    failed: "La modifica non è stata fatta", noMeters: "Nessuna misura dal server.",
  },
  ja: {
    title: "音声プロセッサー", intro: "放送前の各番組の音。FM と DAB は別々です。", controlling: "操作中の対象",
    notSent: "シミュレーション：この設定は模擬信号に作用します。synwave-fm やマルチプレクサーにはまだ送られません。",
    other: "マルチプレクサーの FM 信号エンジンには独自のプロセッサーがあり、このページでは操作しません。",
    channel: "チャンネル", on: "オン", off: "オフ", bypass: "バイパス", bypassed: "バイパス中", passing: "オフ：音声はそのまま通ります。",
    active: "処理中", inactive: "処理していません", input: "入力", output: "出力", loudness: "ラウドネス", momentary: "瞬時", short: "短期", integrated: "平均",
    reduction: "各段の利得", agc: "AGC の利得", band: "バンド", limiter: "リミッターの抑圧量", leveller: "レベラーの利得",
    spectrum: "スペクトル", deviation: "ピーク周波数偏移", power: "MPX 電力", stages: "処理段", preset: "プリセット", choose: "プリセットを選ぶ",
    save: "プリセットとして保存", name: "プリセット名", remove: "プリセットを削除", config: "synwave-fm の設定ファイル用の行",
    readOnly: "この権限では閲覧のみで、変更できません。", noSettings: "この段に設定はありません。", unavailable: "このサーバーには音声プロセッサーがありません。",
    failed: "変更されませんでした", noMeters: "サーバーから測定値がありません。",
  },
  zh: {
    title: "音频处理器", intro: "每个节目播出前的声音，FM 与 DAB 分开处理。", controlling: "正在控制",
    notSent: "模拟：这些设置作用于模拟信号，尚未发送给 synwave-fm 或复用器。",
    other: "复用器的 FM 信号引擎有自己的处理器，本页面不控制它。",
    channel: "通道", on: "开", off: "关", bypass: "旁路", bypassed: "已旁路", passing: "已关闭：音频原样通过。",
    active: "处理中", inactive: "未处理", input: "输入", output: "输出", loudness: "响度", momentary: "瞬时", short: "短期", integrated: "综合",
    reduction: "各级增益", agc: "AGC 增益", band: "频段", limiter: "限幅器衰减", leveller: "电平器增益",
    spectrum: "频谱", deviation: "峰值频偏", power: "MPX 功率", stages: "处理级", preset: "预设", choose: "选择预设",
    save: "保存为预设", name: "预设名称", remove: "删除预设", config: "用于 synwave-fm 配置文件的行",
    readOnly: "您的角色只能查看，不能修改。", noSettings: "该级没有设置项。", unavailable: "此服务器没有音频处理器。",
    failed: "未能修改", noMeters: "服务器未提供测量值。",
  },
  pt: {
    title: "Processador de áudio", intro: "O som de cada programa antes de ir para o ar, FM e DAB em separado.", controlling: "Está a controlar",
    notSent: "Simulação: estes ajustes atuam sobre um sinal simulado. Ainda não são enviados para o synwave-fm nem para o multiplexador.",
    other: "O motor de sinal FM do multiplexador tem o seu próprio processador, que esta página não controla.",
    channel: "Canal", on: "Ligado", off: "Desligado", bypass: "Desvio", bypassed: "Em desvio", passing: "Desligado: o áudio passa sem alterações.",
    active: "A processar", inactive: "Sem processar", input: "Entrada", output: "Saída", loudness: "Sonoridade", momentary: "Momentânea", short: "Curto prazo", integrated: "Integrada",
    reduction: "Ganho de cada andar", agc: "Ganho do AGC", band: "Banda", limiter: "Redução do limitador", leveller: "Ganho do nivelador",
    spectrum: "Espetro", deviation: "Desvio de pico", power: "Potência MPX", stages: "Andares", preset: "Predefinição", choose: "Escolher uma predefinição",
    save: "Guardar como predefinição", name: "Nome da predefinição", remove: "Eliminar predefinição", config: "Linhas para o ficheiro de configuração do synwave-fm",
    readOnly: "A sua função permite ver, não alterar.", noSettings: "Este andar não tem ajustes.", unavailable: "Este servidor não tem processador de áudio.",
    failed: "A alteração não foi feita", noMeters: "Sem medidas do servidor.",
  },
};
