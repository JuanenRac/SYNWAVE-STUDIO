// =============================================================================
// SYNWAVE - src/encoderText.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The texts of the choice of the encoder of a station and of what each encoder
// can do, in the eight languages of Studio; {names} are filled in.
import type { Language } from "./i18n";

const en = {
  encoderInUse: "Encoder", choose: "Encoder of this station", general: "General one of the service ({name})", missing: "not installed on the server",
  other: "Your own command", none: "No encoder", now: "Coding now with {name}.",
  notPublished: "This station service does not say which encoders it has, so none can be chosen here. It reports: {name}.",
  whyExternal: "Your external encoder codes this station: the encoder, the channel mode and HE-AAC are set in that encoder, not here.",
  whyNone: "Without an encoder nothing codes this station: the channel mode and HE-AAC cannot be chosen.",
  whyCustom: "Your own command only takes what it has a placeholder for; the rest is greyed out.",
  whyMissing: "This encoder is not installed on the server. The service may code the station with another one and says so with an alarm.",
  compare: "What each encoder can do", feature: "Feature", installed: "Installed on the server", yes: "Yes", no: "No",
  codecs: "Codecs", modes: "Channel modes", sbr: "HE-AAC (SBR)",
  checked: "SYNWAVE-ENCODER has only been checked with software decoders. The two do not sound exactly the same.",
  rates: "Bit rates (kbit/s)", noCaps: "This station service does not publish what each encoder can do.", badRate: "This encoder does not take {rate} kbit/s with this coding and channel mode: choose another bit rate.", psy: "Psychoacoustic model", psy_default: "The encoder's own", psy_improved: "Improved", psy_classic: "Classic", psy_tuned: "Tuned", psyOnly: "This encoder does not apply the psychoacoustic model; {name} does.", sbrChoose: "Selectable", sbrAlways: "always up to {kbps} kbit/s", sbrAuto: "automatic up to {kbps} kbit/s", options: "Further options",
};
export type EncoderTexts = typeof en;

const es: EncoderTexts = {
  encoderInUse: "Codificador", choose: "Codificador de esta emisora", general: "El general del servicio ({name})", missing: "no instalado en el servidor",
  other: "Su propia orden", none: "Sin codificador", now: "Ahora codifica con {name}.",
  notPublished: "Este servicio de emisoras no dice qué codificadores tiene, así que aquí no se puede elegir. Indica: {name}.",
  whyExternal: "Esta emisora la codifica su codificador externo: el codificador, el modo de canal y HE-AAC se ajustan en él, no aquí.",
  whyNone: "Sin codificador nada codifica esta emisora: no se pueden elegir el modo de canal ni HE-AAC.",
  whyCustom: "Su propia orden solo admite aquello para lo que tiene marcador; lo demás queda en gris.",
  whyMissing: "Este codificador no está instalado en el servidor. El servicio puede codificar la emisora con otro y lo avisa con una alarma.",
  compare: "Qué puede cada codificador", feature: "Función", installed: "Instalado en el servidor", yes: "Sí", no: "No",
  codecs: "Códecs", modes: "Modos de canal", sbr: "HE-AAC (SBR)",
  checked: "SYNWAVE-ENCODER solo se ha comprobado con decodificadores por software. Los dos no suenan exactamente igual.",
  rates: "Tasas (kbit/s)", noCaps: "Este servicio de emisoras no publica lo que puede cada codificador.", badRate: "Este codificador no admite {rate} kbit/s con esta codificación y modo de canal: elija otra tasa.", psy: "Modelo psicoacústico", psy_default: "El propio del codificador", psy_improved: "Mejorado", psy_classic: "Clásico", psy_tuned: "Afinado", psyOnly: "Este codificador no aplica el modelo psicoacústico; lo aplica {name}.", sbrChoose: "Se puede elegir", sbrAlways: "siempre hasta {kbps} kbit/s", sbrAuto: "automático hasta {kbps} kbit/s", options: "Otras opciones",
};

const de: EncoderTexts = {
  encoderInUse: "Encoder", choose: "Encoder dieses Senders", general: "Der allgemeine des Dienstes ({name})", missing: "auf dem Server nicht installiert",
  other: "Eigener Befehl", none: "Kein Encoder", now: "Codiert gerade mit {name}.",
  notPublished: "Dieser Senderdienst gibt nicht an, welche Encoder er hat, daher ist hier keine Auswahl möglich. Er meldet: {name}.",
  whyExternal: "Diesen Sender codiert Ihr externer Encoder: Encoder, Kanalmodus und HE-AAC werden dort eingestellt, nicht hier.",
  whyNone: "Ohne Encoder codiert nichts diesen Sender: Kanalmodus und HE-AAC sind nicht wählbar.",
  whyCustom: "Ihr eigener Befehl nimmt nur an, wofür er einen Platzhalter hat; der Rest ist ausgegraut.",
  whyMissing: "Dieser Encoder ist auf dem Server nicht installiert. Der Dienst codiert den Sender dann eventuell mit einem anderen und meldet das mit einem Alarm.",
  compare: "Was jeder Encoder kann", feature: "Funktion", installed: "Auf dem Server installiert", yes: "Ja", no: "Nein",
  codecs: "Codecs", modes: "Kanalmodi", sbr: "HE-AAC (SBR)",
  checked: "SYNWAVE-ENCODER wurde nur mit Software-Decodern geprüft. Beide klingen nicht genau gleich.",
  rates: "Bitraten (kbit/s)", noCaps: "Dieser Senderdienst veröffentlicht nicht, was jeder Encoder kann.", badRate: "Dieser Encoder nimmt {rate} kbit/s bei dieser Codierung und diesem Kanalmodus nicht an: andere Bitrate wählen.", psy: "Psychoakustisches Modell", psy_default: "Das des Encoders", psy_improved: "Verbessert", psy_classic: "Klassisch", psy_tuned: "Abgestimmt", psyOnly: "Dieser Encoder wendet das psychoakustische Modell nicht an; {name} tut es.", sbrChoose: "Wählbar", sbrAlways: "immer bis {kbps} kbit/s", sbrAuto: "automatisch bis {kbps} kbit/s", options: "Weitere Optionen",
};

const fr: EncoderTexts = {
  encoderInUse: "Encodeur", choose: "Encodeur de cette station", general: "Le général du service ({name})", missing: "non installé sur le serveur",
  other: "Votre propre commande", none: "Aucun encodeur", now: "Encode actuellement avec {name}.",
  notPublished: "Ce service de stations n'indique pas quels encodeurs il a : aucun ne peut être choisi ici. Il signale : {name}.",
  whyExternal: "Votre encodeur externe encode cette station : l'encodeur, le mode de canal et HE-AAC se règlent dans celui-ci, pas ici.",
  whyNone: "Sans encodeur, rien n'encode cette station : le mode de canal et HE-AAC ne peuvent pas être choisis.",
  whyCustom: "Votre commande n'accepte que ce pour quoi elle a un paramètre ; le reste est grisé.",
  whyMissing: "Cet encodeur n'est pas installé sur le serveur. Le service peut encoder la station avec un autre et le signale par une alarme.",
  compare: "Ce que fait chaque encodeur", feature: "Fonction", installed: "Installé sur le serveur", yes: "Oui", no: "Non",
  codecs: "Codecs", modes: "Modes de canal", sbr: "HE-AAC (SBR)",
  checked: "SYNWAVE-ENCODER n'a été vérifié qu'avec des décodeurs logiciels. Les deux ne sonnent pas exactement pareil.",
  rates: "Débits (kbit/s)", noCaps: "Ce service de stations ne publie pas ce que fait chaque encodeur.", badRate: "Cet encodeur n'accepte pas {rate} kbit/s avec ce codage et ce mode de canal : choisissez un autre débit.", psy: "Modèle psychoacoustique", psy_default: "Celui de l'encodeur", psy_improved: "Amélioré", psy_classic: "Classique", psy_tuned: "Ajusté", psyOnly: "Cet encodeur n'applique pas le modèle psychoacoustique ; {name} le fait.", sbrChoose: "Au choix", sbrAlways: "toujours jusqu'à {kbps} kbit/s", sbrAuto: "automatique jusqu'à {kbps} kbit/s", options: "Autres options",
};

const it: EncoderTexts = {
  encoderInUse: "Codificatore", choose: "Codificatore di questa stazione", general: "Quello generale del servizio ({name})", missing: "non installato sul server",
  other: "Il proprio comando", none: "Nessun codificatore", now: "Ora codifica con {name}.",
  notPublished: "Questo servizio delle stazioni non dice quali codificatori ha, quindi qui non se ne può scegliere uno. Indica: {name}.",
  whyExternal: "Questa stazione è codificata dal codificatore esterno: codificatore, modo di canale e HE-AAC si regolano lì, non qui.",
  whyNone: "Senza codificatore nulla codifica questa stazione: non si possono scegliere il modo di canale né HE-AAC.",
  whyCustom: "Il proprio comando accetta solo ciò per cui ha un segnaposto; il resto è in grigio.",
  whyMissing: "Questo codificatore non è installato sul server. Il servizio può codificare la stazione con un altro e lo segnala con un allarme.",
  compare: "Che cosa fa ogni codificatore", feature: "Funzione", installed: "Installato sul server", yes: "Sì", no: "No",
  codecs: "Codec", modes: "Modi di canale", sbr: "HE-AAC (SBR)",
  checked: "SYNWAVE-ENCODER è stato controllato solo con decodificatori software. I due non suonano esattamente uguali.",
  rates: "Bit rate (kbit/s)", noCaps: "Questo servizio delle stazioni non pubblica che cosa fa ogni codificatore.", badRate: "Questo codificatore non accetta {rate} kbit/s con questa codifica e questo modo di canale: scegliere un altro bit rate.", psy: "Modello psicoacustico", psy_default: "Quello del codificatore", psy_improved: "Migliorato", psy_classic: "Classico", psy_tuned: "Ottimizzato", psyOnly: "Questo codificatore non applica il modello psicoacustico; lo applica {name}.", sbrChoose: "A scelta", sbrAlways: "sempre fino a {kbps} kbit/s", sbrAuto: "automatico fino a {kbps} kbit/s", options: "Altre opzioni",
};

const ja: EncoderTexts = {
  encoderInUse: "エンコーダー", choose: "この局のエンコーダー", general: "サービス全体の設定（{name}）", missing: "サーバーに未インストール",
  other: "独自のコマンド", none: "エンコーダーなし", now: "現在 {name} で符号化しています。",
  notPublished: "この局サービスは利用できるエンコーダーを通知しないため、ここでは選択できません。通知内容：{name}。",
  whyExternal: "この局は外部エンコーダーが符号化します。エンコーダー、チャンネルモード、HE-AAC はそちらで設定してください。",
  whyNone: "エンコーダーがないため、この局は符号化されません。チャンネルモードと HE-AAC は選択できません。",
  whyCustom: "独自のコマンドはプレースホルダーがある項目だけを受け付けます。それ以外は選択できません。",
  whyMissing: "このエンコーダーはサーバーにインストールされていません。サービスは別のエンコーダーで符号化し、アラームで知らせることがあります。",
  compare: "エンコーダーの機能比較", feature: "機能", installed: "サーバーにインストール済み", yes: "はい", no: "いいえ",
  codecs: "コーデック", modes: "チャンネルモード", sbr: "HE-AAC (SBR)",
  checked: "SYNWAVE-ENCODER はソフトウェアデコーダーでのみ確認しています。両者の音は完全には同じではありません。",
  rates: "ビットレート (kbit/s)", noCaps: "この局サービスは各エンコーダーの機能を公開していません。", badRate: "このエンコーダーは、この符号化とチャンネルモードで {rate} kbit/s に対応していません。別のビットレートを選んでください。", psy: "心理聴覚モデル", psy_default: "エンコーダーの既定", psy_improved: "改良版", psy_classic: "従来型", psy_tuned: "調整版", psyOnly: "このエンコーダーは心理聴覚モデルを適用しません。適用するのは {name} です。", sbrChoose: "選択可能", sbrAlways: "{kbps} kbit/s 以下は常に使用", sbrAuto: "{kbps} kbit/s 以下は自動", options: "その他のオプション",
};

const zh: EncoderTexts = {
  encoderInUse: "编码器", choose: "该电台的编码器", general: "服务的通用设置（{name}）", missing: "服务器上未安装",
  other: "您自己的命令", none: "无编码器", now: "当前使用 {name} 编码。",
  notPublished: "该电台服务未说明它有哪些编码器，因此无法在此选择。它报告：{name}。",
  whyExternal: "该电台由您的外部编码器编码：编码器、声道模式和 HE-AAC 在那里设置，而不是在此处。",
  whyNone: "没有编码器时不会编码该电台：无法选择声道模式和 HE-AAC。",
  whyCustom: "您自己的命令只接受带有占位符的选项，其余置灰。",
  whyMissing: "服务器上未安装该编码器。服务可能改用其他编码器，并以告警提示。",
  compare: "各编码器的能力", feature: "功能", installed: "服务器上已安装", yes: "是", no: "否",
  codecs: "编解码", modes: "声道模式", sbr: "HE-AAC (SBR)",
  checked: "SYNWAVE-ENCODER 仅用软件解码器验证过。两者的声音并不完全相同。",
  rates: "码率 (kbit/s)", noCaps: "该电台服务未公布各编码器的能力。", badRate: "在此编码和声道模式下，该编码器不支持 {rate} kbit/s：请选择其他码率。", psy: "心理声学模型", psy_default: "编码器默认", psy_improved: "改进型", psy_classic: "经典型", psy_tuned: "调优型", psyOnly: "该编码器不使用心理声学模型；{name} 使用。", sbrChoose: "可选", sbrAlways: "{kbps} kbit/s 及以下始终使用", sbrAuto: "{kbps} kbit/s 及以下自动", options: "其他选项",
};

const pt: EncoderTexts = {
  encoderInUse: "Codificador", choose: "Codificador desta estação", general: "O geral do serviço ({name})", missing: "não instalado no servidor",
  other: "O seu próprio comando", none: "Sem codificador", now: "Agora codifica com {name}.",
  notPublished: "Este serviço de estações não indica que codificadores tem, por isso não se pode escolher aqui. Indica: {name}.",
  whyExternal: "Esta estação é codificada pelo seu codificador externo: o codificador, o modo de canal e o HE-AAC ajustam-se nele, não aqui.",
  whyNone: "Sem codificador nada codifica esta estação: não se podem escolher o modo de canal nem o HE-AAC.",
  whyCustom: "O seu próprio comando só aceita aquilo para que tem marcador; o resto fica a cinzento.",
  whyMissing: "Este codificador não está instalado no servidor. O serviço pode codificar a estação com outro e avisa com um alarme.",
  compare: "O que faz cada codificador", feature: "Função", installed: "Instalado no servidor", yes: "Sim", no: "Não",
  codecs: "Codecs", modes: "Modos de canal", sbr: "HE-AAC (SBR)",
  checked: "O SYNWAVE-ENCODER só foi verificado com descodificadores por software. Os dois não soam exatamente igual.",
  rates: "Débitos (kbit/s)", noCaps: "Este serviço de estações não publica o que faz cada codificador.", badRate: "Este codificador não aceita {rate} kbit/s com esta codificação e modo de canal: escolha outro débito.", psy: "Modelo psicoacústico", psy_default: "O do codificador", psy_improved: "Melhorado", psy_classic: "Clássico", psy_tuned: "Afinado", psyOnly: "Este codificador não aplica o modelo psicoacústico; o {name} aplica.", sbrChoose: "Pode escolher-se", sbrAlways: "sempre até {kbps} kbit/s", sbrAuto: "automático até {kbps} kbit/s", options: "Outras opções",
};

export const ENCODER_TEXT: Record<Language, EncoderTexts> = { en, es, de, fr, it, ja, zh, pt };
