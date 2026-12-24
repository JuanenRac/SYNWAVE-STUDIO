// =============================================================================
// SYNWAVE - src/networkText.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The texts of the network settings of the DAB chain and of what it reports of
// them, in the eight languages of Studio.
import type { Language } from "./i18n";

const en = {
  show: "Network inputs and outputs of the chain", intro: "ZeroMQ encoder inputs, further EDI destinations and live changes of the multiplex in the DAB chain service of the server computer. Apply them from here or copy the lines into chain.conf. An apply replaces all of them. Everything is off as shipped. This draft stays in this browser.",
  zmq: "Allow ZeroMQ encoder inputs", zmqNote: "ZeroMQ has no password and no encryption: listen on this computer or on a network you trust.",
  watch: "Take changed labels and service information without stopping", inputs: "Encoder inputs over ZeroMQ", useZmq: "Sub-channel {0} takes a ZeroMQ encoder",
  destinations: "Further EDI destinations", add: "Add destination", remove: "Remove", destination: "Destination {0}", kind: "Transport", address: "IPv4 address", port: "Port",
  pft: "PFT fragments", fec: "Lost fragments made good (0 to 5)", none: "None", enabled: "Enabled", lines: "Lines for chain.conf", download: "Download the lines",
  apply: "Apply from here",
  applyConfirm: "Apply these network settings? They replace the ones in use and the DAB outputs stop for a moment.", takeInUse: "Take the settings in use", notSetUp: "The server is not set up to apply settings to the DAB chain.", notTaken: "The DAB chain service does not report that it takes network settings.", stationIntro: "ZeroMQ, live changes and further EDI destinations of the multiplex of the stations. All are off as shipped; applying may restart the multiplexer. ZeroMQ and EDI have no password and no encryption.",
  w_input: "Input of sub-channel {0}", w_destination: "Destination {0}",
  p_address: "write an IPv4 address", p_port: "a port from 1 to 65535", p_port_repeated: "this port is used twice", p_fec: "0 to 5, and only with PFT", p_zmq_off: "allow ZeroMQ inputs first", p_subchannel: "the sub-channel is not in the multiplex",
  reported: "Destinations the multiplexer reports", noDestinations: "No further destination is reported.", packets: "Packets", errors: "Send errors", connected: "Connected", connections: "Connections", discarded: "Discarded", yes: "Yes", no: "No",
  updates: "Changes taken without stopping", refused: "Last change not taken", levels: "Encoder levels", disabled: "Switched off",
};
export type NetworkTexts = typeof en;

const es: NetworkTexts = {
  show: "Entradas y salidas de red de la cadena", intro: "Entradas de codificadores por ZeroMQ, más destinos EDI y cambios del múltiplex en caliente en el servicio de la cadena DAB del equipo del servidor. Aplíquelos desde aquí o copie las líneas en chain.conf. Al aplicar se sustituyen todos. Todo está apagado de fábrica. Este borrador queda en este navegador.",
  zmq: "Permitir entradas de codificador por ZeroMQ", zmqNote: "ZeroMQ no tiene contraseña ni cifrado: escuche en este equipo o en una red de confianza.",
  watch: "Aceptar cambios de etiquetas e información de servicio sin parar", inputs: "Entradas de codificador por ZeroMQ", useZmq: "El subcanal {0} recibe un codificador ZeroMQ",
  destinations: "Más destinos EDI", add: "Añadir destino", remove: "Quitar", destination: "Destino {0}", kind: "Transporte", address: "Dirección IPv4", port: "Puerto",
  pft: "Fragmentos PFT", fec: "Fragmentos perdidos que se recuperan (0 a 5)", none: "Ninguno", enabled: "Activado", lines: "Líneas para chain.conf", download: "Descargar las líneas",
  apply: "Aplicar desde aquí",
  applyConfirm: "¿Aplicar estos ajustes de red? Sustituyen a los que están en uso y las salidas DAB se paran un momento.", takeInUse: "Tomar los ajustes en uso", notSetUp: "El servidor no está preparado para aplicar ajustes a la cadena DAB.", notTaken: "El servicio de la cadena DAB no indica que admita ajustes de red.", stationIntro: "ZeroMQ, cambios en caliente y más destinos EDI del múltiplex de las emisoras. Todo está apagado de fábrica; aplicar puede reiniciar el multiplexor. ZeroMQ y EDI no tienen contraseña ni cifrado.",
  w_input: "Entrada del subcanal {0}", w_destination: "Destino {0}",
  p_address: "escriba una dirección IPv4", p_port: "un puerto del 1 al 65535", p_port_repeated: "este puerto está repetido", p_fec: "de 0 a 5, y solo con PFT", p_zmq_off: "permita antes las entradas ZeroMQ", p_subchannel: "el subcanal no está en el múltiplex",
  reported: "Destinos que comunica el multiplexor", noDestinations: "No comunica ningún otro destino.", packets: "Paquetes", errors: "Errores de envío", connected: "Conectado", connections: "Conexiones", discarded: "Descartados", yes: "Sí", no: "No",
  updates: "Cambios aceptados sin parar", refused: "Último cambio no aceptado", levels: "Niveles del codificador", disabled: "Apagada",
};

const de: NetworkTexts = {
  show: "Netzeingänge und -ausgänge der Kette", intro: "Encoder-Eingänge über ZeroMQ, weitere EDI-Ziele und Änderungen im Betrieb im DAB-Kettendienst des Serverrechners. Von hier anwenden oder die Zeilen in chain.conf übernehmen. Anwenden ersetzt alle. Ab Werk ist alles aus. Dieser Entwurf bleibt in diesem Browser.",
  zmq: "Encoder-Eingänge über ZeroMQ erlauben", zmqNote: "ZeroMQ hat weder Passwort noch Verschlüsselung: nur auf diesem Rechner oder in einem vertrauten Netz lauschen.",
  watch: "Geänderte Namen und Dienstinformationen ohne Anhalten übernehmen", inputs: "Encoder-Eingänge über ZeroMQ", useZmq: "Unterkanal {0} nimmt einen ZeroMQ-Encoder an",
  destinations: "Weitere EDI-Ziele", add: "Ziel hinzufügen", remove: "Entfernen", destination: "Ziel {0}", kind: "Transport", address: "IPv4-Adresse", port: "Port",
  pft: "PFT-Fragmente", fec: "Ausgleichbare verlorene Fragmente (0 bis 5)", none: "Keine", enabled: "Aktiv", lines: "Zeilen für chain.conf", download: "Zeilen herunterladen",
  apply: "Von hier anwenden",
  applyConfirm: "Diese Netzeinstellungen anwenden? Sie ersetzen die aktiven, und die DAB-Ausgänge stoppen kurz.", takeInUse: "Aktive Einstellungen übernehmen", notSetUp: "Der Server ist nicht dafür eingerichtet, Einstellungen auf die DAB-Kette anzuwenden.", notTaken: "Der DAB-Kettendienst meldet nicht, dass er Netzeinstellungen annimmt.", stationIntro: "ZeroMQ, Änderungen im Betrieb und weitere EDI-Ziele des Multiplex der Sender. Ab Werk ist alles aus; Anwenden kann den Multiplexer neu starten. ZeroMQ und EDI haben weder Passwort noch Verschlüsselung.",
  w_input: "Eingang von Unterkanal {0}", w_destination: "Ziel {0}",
  p_address: "eine IPv4-Adresse eingeben", p_port: "ein Port von 1 bis 65535", p_port_repeated: "dieser Port ist doppelt", p_fec: "0 bis 5, nur mit PFT", p_zmq_off: "zuerst ZeroMQ-Eingänge erlauben", p_subchannel: "der Unterkanal ist nicht im Multiplex",
  reported: "Vom Multiplexer gemeldete Ziele", noDestinations: "Kein weiteres Ziel gemeldet.", packets: "Pakete", errors: "Sendefehler", connected: "Verbunden", connections: "Verbindungen", discarded: "Verworfen", yes: "Ja", no: "Nein",
  updates: "Ohne Anhalten übernommene Änderungen", refused: "Letzte nicht übernommene Änderung", levels: "Pegel des Encoders", disabled: "Ausgeschaltet",
};

const fr: NetworkTexts = {
  show: "Entrées et sorties réseau de la chaîne", intro: "Entrées d'encodeurs par ZeroMQ, autres destinations EDI et changements à chaud dans le service de la chaîne DAB de l'ordinateur du serveur. Appliquez-les d'ici ou copiez les lignes dans chain.conf. Appliquer les remplace tous. Tout est désactivé d'origine. Ce brouillon reste dans ce navigateur.",
  zmq: "Autoriser les entrées d'encodeur ZeroMQ", zmqNote: "ZeroMQ n'a ni mot de passe ni chiffrement : écoutez sur cet ordinateur ou sur un réseau de confiance.",
  watch: "Prendre les noms et informations de service modifiés sans arrêter", inputs: "Entrées d'encodeur par ZeroMQ", useZmq: "Le sous-canal {0} reçoit un encodeur ZeroMQ",
  destinations: "Autres destinations EDI", add: "Ajouter une destination", remove: "Retirer", destination: "Destination {0}", kind: "Transport", address: "Adresse IPv4", port: "Port",
  pft: "Fragments PFT", fec: "Fragments perdus récupérés (0 à 5)", none: "Aucun", enabled: "Activée", lines: "Lignes pour chain.conf", download: "Télécharger les lignes",
  apply: "Appliquer d'ici",
  applyConfirm: "Appliquer ces réglages réseau ? Ils remplacent ceux en service et les sorties DAB s'arrêtent un instant.", takeInUse: "Reprendre les réglages en service", notSetUp: "Le serveur n'est pas réglé pour appliquer des réglages à la chaîne DAB.", notTaken: "Le service de la chaîne DAB n'indique pas qu'il accepte des réglages réseau.", stationIntro: "ZeroMQ, changements à chaud et autres destinations EDI du multiplex des stations. Tout est désactivé d'origine ; appliquer peut relancer le multiplexeur. ZeroMQ et EDI n'ont ni mot de passe ni chiffrement.",
  w_input: "Entrée du sous-canal {0}", w_destination: "Destination {0}",
  p_address: "saisissez une adresse IPv4", p_port: "un port de 1 à 65535", p_port_repeated: "ce port est utilisé deux fois", p_fec: "0 à 5, et seulement avec PFT", p_zmq_off: "autorisez d'abord les entrées ZeroMQ", p_subchannel: "le sous-canal n'est pas dans le multiplex",
  reported: "Destinations signalées par le multiplexeur", noDestinations: "Aucune autre destination signalée.", packets: "Paquets", errors: "Erreurs d'envoi", connected: "Connecté", connections: "Connexions", discarded: "Écartés", yes: "Oui", no: "Non",
  updates: "Changements pris sans arrêt", refused: "Dernier changement refusé", levels: "Niveaux de l'encodeur", disabled: "Désactivée",
};

const it: NetworkTexts = {
  show: "Ingressi e uscite di rete della catena", intro: "Ingressi di codificatori via ZeroMQ, altre destinazioni EDI e modifiche a caldo nel servizio della catena DAB del computer del server. Applicarle da qui o copiare le righe in chain.conf. Applicando si sostituiscono tutte. È tutto spento di fabbrica. Questa bozza resta in questo browser.",
  zmq: "Consentire ingressi di codificatore ZeroMQ", zmqNote: "ZeroMQ non ha password né cifratura: ascoltare su questo computer o su una rete fidata.",
  watch: "Accettare etichette e informazioni di servizio cambiate senza fermare", inputs: "Ingressi di codificatore via ZeroMQ", useZmq: "Il sottocanale {0} riceve un codificatore ZeroMQ",
  destinations: "Altre destinazioni EDI", add: "Aggiungi destinazione", remove: "Togli", destination: "Destinazione {0}", kind: "Trasporto", address: "Indirizzo IPv4", port: "Porta",
  pft: "Frammenti PFT", fec: "Frammenti persi recuperati (da 0 a 5)", none: "Nessuno", enabled: "Attiva", lines: "Righe per chain.conf", download: "Scarica le righe",
  apply: "Applica da qui",
  applyConfirm: "Applicare queste impostazioni di rete? Sostituiscono quelle in uso e le uscite DAB si fermano un momento.", takeInUse: "Prendi le impostazioni in uso", notSetUp: "Il server non è configurato per applicare impostazioni alla catena DAB.", notTaken: "Il servizio della catena DAB non dichiara di accettare impostazioni di rete.", stationIntro: "ZeroMQ, modifiche a caldo e altre destinazioni EDI del multiplex delle stazioni. È tutto spento di fabbrica; applicare può riavviare il multiplatore. ZeroMQ ed EDI non hanno password né cifratura.",
  w_input: "Ingresso del sottocanale {0}", w_destination: "Destinazione {0}",
  p_address: "scrivere un indirizzo IPv4", p_port: "una porta da 1 a 65535", p_port_repeated: "questa porta è ripetuta", p_fec: "da 0 a 5, e solo con PFT", p_zmq_off: "consentire prima gli ingressi ZeroMQ", p_subchannel: "il sottocanale non è nel multiplex",
  reported: "Destinazioni comunicate dal multiplatore", noDestinations: "Nessun'altra destinazione comunicata.", packets: "Pacchetti", errors: "Errori di invio", connected: "Collegato", connections: "Collegamenti", discarded: "Scartati", yes: "Sì", no: "No",
  updates: "Modifiche accettate senza fermare", refused: "Ultima modifica non accettata", levels: "Livelli del codificatore", disabled: "Spento",
};

const ja: NetworkTexts = {
  show: "チェーンのネットワーク入出力", intro: "サーバーのコンピューターの DAB チェーンサービスの ZeroMQ エンコーダー入力、追加の EDI 送信先、稼働中の変更です。ここから適用するか、chain.conf に行をコピーしてください。適用するとすべて置き換わります。初期状態はすべて無効です。この下書きはこのブラウザーに残ります。",
  zmq: "ZeroMQ のエンコーダー入力を許可", zmqNote: "ZeroMQ にはパスワードも暗号化もありません。このコンピューターか信頼できるネットワークで待ち受けてください。",
  watch: "停止せずにラベルとサービス情報の変更を取り込む", inputs: "ZeroMQ のエンコーダー入力", useZmq: "サブチャンネル {0} は ZeroMQ エンコーダーを受ける",
  destinations: "追加の EDI 送信先", add: "送信先を追加", remove: "削除", destination: "送信先 {0}", kind: "伝送方式", address: "IPv4 アドレス", port: "ポート",
  pft: "PFT フラグメント", fec: "補える損失フラグメント数（0～5）", none: "なし", enabled: "有効", lines: "chain.conf 用の行", download: "行をダウンロード",
  apply: "ここから適用",
  applyConfirm: "このネットワーク設定を適用しますか？ 使用中の設定は置き換わり、DAB の出力は一瞬止まります。", takeInUse: "使用中の設定を読み込む", notSetUp: "サーバーは DAB チェーンへの適用に対応する設定になっていません。", notTaken: "DAB チェーンサービスはネットワーク設定を受け付けると通知していません。", stationIntro: "局のマルチプレックスの ZeroMQ、稼働中の変更、追加の EDI 送信先です。初期状態はすべて無効です。適用するとマルチプレクサーが再起動することがあります。ZeroMQ と EDI にはパスワードも暗号化もありません。",
  w_input: "サブチャンネル {0} の入力", w_destination: "送信先 {0}",
  p_address: "IPv4 アドレスを入力してください", p_port: "ポートは 1～65535", p_port_repeated: "このポートは重複しています", p_fec: "0～5、PFT のときだけ", p_zmq_off: "先に ZeroMQ 入力を許可してください", p_subchannel: "サブチャンネルがマルチプレックスにありません",
  reported: "マルチプレクサーが通知する送信先", noDestinations: "追加の送信先は通知されていません。", packets: "パケット", errors: "送信エラー", connected: "接続中", connections: "接続回数", discarded: "破棄", yes: "はい", no: "いいえ",
  updates: "停止せずに取り込んだ変更", refused: "取り込まれなかった最後の変更", levels: "エンコーダーのレベル", disabled: "無効",
};

const zh: NetworkTexts = {
  show: "链路的网络输入与输出", intro: "服务器计算机上 DAB 链服务的 ZeroMQ 编码器输入、更多 EDI 目的地和运行中修改。可从此处应用，或将各行复制到 chain.conf。应用时整体替换。出厂时全部关闭。此草稿保存在本浏览器中。",
  zmq: "允许 ZeroMQ 编码器输入", zmqNote: "ZeroMQ 没有密码和加密：请仅在本机或可信网络上监听。",
  watch: "不停机接收修改后的标签和业务信息", inputs: "ZeroMQ 编码器输入", useZmq: "子通道 {0} 接收 ZeroMQ 编码器",
  destinations: "更多 EDI 目的地", add: "添加目的地", remove: "删除", destination: "目的地 {0}", kind: "传输方式", address: "IPv4 地址", port: "端口",
  pft: "PFT 分片", fec: "可恢复的丢失分片数（0 到 5）", none: "无", enabled: "启用", lines: "chain.conf 的行", download: "下载这些行",
  apply: "从此处应用",
  applyConfirm: "应用这些网络设置？它们将替换当前设置，DAB 输出会短暂停止。", takeInUse: "载入当前设置", notSetUp: "服务器未设置为向 DAB 链应用设置。", notTaken: "DAB 链服务未表示可接收网络设置。", stationIntro: "电台复用的 ZeroMQ、运行中修改和更多 EDI 目的地。出厂时全部关闭；应用时复用器可能重启。ZeroMQ 和 EDI 没有密码和加密。",
  w_input: "子通道 {0} 的输入", w_destination: "目的地 {0}",
  p_address: "请填写 IPv4 地址", p_port: "端口为 1 到 65535", p_port_repeated: "该端口重复使用", p_fec: "0 到 5，且仅用于 PFT", p_zmq_off: "请先允许 ZeroMQ 输入", p_subchannel: "复用中没有该子通道",
  reported: "复用器上报的目的地", noDestinations: "未上报其他目的地。", packets: "数据包", errors: "发送错误", connected: "已连接", connections: "连接次数", discarded: "丢弃", yes: "是", no: "否",
  updates: "不停机接收的修改次数", refused: "最后一次未接收的修改", levels: "编码器电平", disabled: "已关闭",
};

const pt: NetworkTexts = {
  show: "Entradas e saídas de rede da cadeia", intro: "Entradas de codificadores por ZeroMQ, mais destinos EDI e alterações em funcionamento no serviço da cadeia DAB do computador do servidor. Aplique-os daqui ou copie as linhas para o chain.conf. Ao aplicar substituem-se todos. De fábrica está tudo desligado. Este rascunho fica neste navegador.",
  zmq: "Permitir entradas de codificador por ZeroMQ", zmqNote: "O ZeroMQ não tem palavra-passe nem cifragem: escute neste computador ou numa rede de confiança.",
  watch: "Aceitar etiquetas e informação de serviço alteradas sem parar", inputs: "Entradas de codificador por ZeroMQ", useZmq: "O subcanal {0} recebe um codificador ZeroMQ",
  destinations: "Mais destinos EDI", add: "Adicionar destino", remove: "Retirar", destination: "Destino {0}", kind: "Transporte", address: "Endereço IPv4", port: "Porta",
  pft: "Fragmentos PFT", fec: "Fragmentos perdidos recuperados (0 a 5)", none: "Nenhum", enabled: "Ativo", lines: "Linhas para chain.conf", download: "Descarregar as linhas",
  apply: "Aplicar a partir daqui",
  applyConfirm: "Aplicar estas definições de rede? Substituem as que estão em uso e as saídas DAB param um momento.", takeInUse: "Carregar as definições em uso", notSetUp: "O servidor não está preparado para aplicar definições à cadeia DAB.", notTaken: "O serviço da cadeia DAB não indica que aceita definições de rede.", stationIntro: "ZeroMQ, alterações em funcionamento e mais destinos EDI do multiplex das estações. De fábrica está tudo desligado; aplicar pode reiniciar o multiplexador. ZeroMQ e EDI não têm palavra-passe nem cifragem.",
  w_input: "Entrada do subcanal {0}", w_destination: "Destino {0}",
  p_address: "escreva um endereço IPv4", p_port: "uma porta de 1 a 65535", p_port_repeated: "esta porta está repetida", p_fec: "0 a 5, e apenas com PFT", p_zmq_off: "permita primeiro as entradas ZeroMQ", p_subchannel: "o subcanal não está no multiplex",
  reported: "Destinos comunicados pelo multiplexador", noDestinations: "Não é comunicado nenhum outro destino.", packets: "Pacotes", errors: "Erros de envio", connected: "Ligado", connections: "Ligações", discarded: "Descartados", yes: "Sim", no: "Não",
  updates: "Alterações aceites sem parar", refused: "Última alteração não aceite", levels: "Níveis do codificador", disabled: "Desligada",
};

export const NETWORK_TEXT: Record<Language, NetworkTexts> = { en, es, de, fr, it, ja, zh, pt };
