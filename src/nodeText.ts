// =============================================================================
// SYNWAVE - src/nodeText.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The texts of the Nodes area, in the eight languages of Studio. The type makes
// a missing text a type error.
import type { Language } from "./i18n";

const en = {
  intro: "The nodes of the unit: which ones answer, which ones are enrolled and how each of them is. Enrolling a node only adds it to the list: it never starts transmission.",
  node: "Node", kind: "Kind", status: "Status", fingerprint: "Fingerprint", lastSeen: "Last heard", ago: "{0} s ago", never: "Not heard",
  none: "No node answers and none is enrolled.", answering: "Answering now: {0}",
  summary: "{0} of {1} enrolled nodes are online. Not enrolled: {2}.",
  kind_power_amplifier: "Power amplifier", kind_power_supply: "Power supply", kind_fan_board: "Fan board",
  status_discovered: "Not enrolled", status_online: "Online", status_silent: "Not heard", status_fault: "Reports a fault",
  status_replaced: "Another unit answers", status_conflict: "Two units at one place",
  enrol: "Enrol", remove: "Remove",
  enrolConfirm: "Enrol node {0} with fingerprint {1}?", removeConfirm: "Remove node {0} from the enrolled ones?",
  adminOnly: "Only an administrator enrols or removes nodes.",
  reason_already_enrolled: "The node is already enrolled.", reason_fingerprint_mismatch: "Another unit answers at that place now.",
  reason_address_conflict: "Two units answer at that place.",
  refused: "The server refused.", tooOld: "This server does not offer this yet. Update SYNWAVE-SERVER.",
};

export type NodeTexts = typeof en;

const es: NodeTexts = {
  intro: "Los nodos del equipo: cuáles contestan, cuáles están dados de alta y cómo está cada uno. Dar de alta un nodo solo lo añade a la lista: nunca inicia la emisión.",
  node: "Nodo", kind: "Tipo", status: "Estado", fingerprint: "Huella", lastSeen: "Visto por última vez", ago: "hace {0} s", never: "No se le oye",
  none: "No contesta ningún nodo y no hay ninguno dado de alta.", answering: "Contesta ahora: {0}",
  summary: "{0} de {1} nodos dados de alta en línea. Sin dar de alta: {2}.",
  kind_power_amplifier: "Amplificador de potencia", kind_power_supply: "Fuente de alimentación", kind_fan_board: "Placa de ventiladores",
  status_discovered: "Sin dar de alta", status_online: "En línea", status_silent: "No se le oye", status_fault: "Comunica un fallo",
  status_replaced: "Contesta otra unidad", status_conflict: "Dos unidades en un mismo sitio",
  enrol: "Dar de alta", remove: "Dar de baja",
  enrolConfirm: "¿Dar de alta el nodo {0} con la huella {1}?", removeConfirm: "¿Dar de baja el nodo {0}?",
  adminOnly: "Solo un administrador da de alta o de baja los nodos.",
  reason_already_enrolled: "El nodo ya está dado de alta.", reason_fingerprint_mismatch: "Ahora contesta otra unidad en ese sitio.",
  reason_address_conflict: "Contestan dos unidades en ese sitio.",
  refused: "El servidor lo ha rechazado.", tooOld: "Este servidor todavía no ofrece esto. Actualice SYNWAVE-SERVER.",
};

const de: NodeTexts = {
  intro: "Die Knoten des Geräts: welche antworten, welche angemeldet sind und wie es jedem geht. Das Anmelden nimmt einen Knoten nur in die Liste auf: Es startet nie die Aussendung.",
  node: "Knoten", kind: "Art", status: "Zustand", fingerprint: "Fingerabdruck", lastSeen: "Zuletzt gehört", ago: "vor {0} s", never: "Nicht gehört",
  none: "Kein Knoten antwortet und keiner ist angemeldet.", answering: "Antwortet jetzt: {0}",
  summary: "{0} von {1} angemeldeten Knoten sind online. Nicht angemeldet: {2}.",
  kind_power_amplifier: "Leistungsverstärker", kind_power_supply: "Netzteil", kind_fan_board: "Lüfterplatine",
  status_discovered: "Nicht angemeldet", status_online: "Online", status_silent: "Nicht gehört", status_fault: "Meldet einen Fehler",
  status_replaced: "Eine andere Einheit antwortet", status_conflict: "Zwei Einheiten an einem Platz",
  enrol: "Anmelden", remove: "Entfernen",
  enrolConfirm: "Knoten {0} mit dem Fingerabdruck {1} anmelden?", removeConfirm: "Knoten {0} aus den angemeldeten entfernen?",
  adminOnly: "Nur ein Administrator meldet Knoten an oder entfernt sie.",
  reason_already_enrolled: "Der Knoten ist bereits angemeldet.", reason_fingerprint_mismatch: "An diesem Platz antwortet jetzt eine andere Einheit.",
  reason_address_conflict: "An diesem Platz antworten zwei Einheiten.",
  refused: "Der Server hat abgelehnt.", tooOld: "Dieser Server bietet das noch nicht an. Aktualisieren Sie SYNWAVE-SERVER.",
};

const fr: NodeTexts = {
  intro: "Les nœuds de l'appareil : lesquels répondent, lesquels sont inscrits et comment va chacun. Inscrire un nœud l'ajoute seulement à la liste : cela ne démarre jamais l'émission.",
  node: "Nœud", kind: "Type", status: "État", fingerprint: "Empreinte", lastSeen: "Dernier signe", ago: "il y a {0} s", never: "Pas entendu",
  none: "Aucun nœud ne répond et aucun n'est inscrit.", answering: "Répond maintenant : {0}",
  summary: "{0} nœuds inscrits en ligne sur {1}. Non inscrits : {2}.",
  kind_power_amplifier: "Amplificateur de puissance", kind_power_supply: "Alimentation", kind_fan_board: "Carte des ventilateurs",
  status_discovered: "Non inscrit", status_online: "En ligne", status_silent: "Pas entendu", status_fault: "Signale un défaut",
  status_replaced: "Une autre unité répond", status_conflict: "Deux unités au même endroit",
  enrol: "Inscrire", remove: "Retirer",
  enrolConfirm: "Inscrire le nœud {0} avec l'empreinte {1} ?", removeConfirm: "Retirer le nœud {0} des nœuds inscrits ?",
  adminOnly: "Seul un administrateur inscrit ou retire des nœuds.",
  reason_already_enrolled: "Le nœud est déjà inscrit.", reason_fingerprint_mismatch: "Une autre unité répond maintenant à cet endroit.",
  reason_address_conflict: "Deux unités répondent à cet endroit.",
  refused: "Le serveur a refusé.", tooOld: "Ce serveur ne propose pas encore cela. Mettez SYNWAVE-SERVER à jour.",
};

const it: NodeTexts = {
  intro: "I nodi dell'apparato: quali rispondono, quali sono registrati e come sta ciascuno. Registrare un nodo lo aggiunge solo all'elenco: non avvia mai la trasmissione.",
  node: "Nodo", kind: "Tipo", status: "Stato", fingerprint: "Impronta", lastSeen: "Ultimo segnale", ago: "{0} s fa", never: "Non sentito",
  none: "Nessun nodo risponde e nessuno è registrato.", answering: "Risponde ora: {0}",
  summary: "{0} nodi registrati in linea su {1}. Non registrati: {2}.",
  kind_power_amplifier: "Amplificatore di potenza", kind_power_supply: "Alimentatore", kind_fan_board: "Scheda delle ventole",
  status_discovered: "Non registrato", status_online: "In linea", status_silent: "Non sentito", status_fault: "Segnala un guasto",
  status_replaced: "Risponde un'altra unità", status_conflict: "Due unità nello stesso posto",
  enrol: "Registra", remove: "Rimuovi",
  enrolConfirm: "Registrare il nodo {0} con l'impronta {1}?", removeConfirm: "Rimuovere il nodo {0} dai registrati?",
  adminOnly: "Solo un amministratore registra o rimuove i nodi.",
  reason_already_enrolled: "Il nodo è già registrato.", reason_fingerprint_mismatch: "Ora in quel posto risponde un'altra unità.",
  reason_address_conflict: "In quel posto rispondono due unità.",
  refused: "Il server ha rifiutato.", tooOld: "Questo server non lo offre ancora. Aggiornare SYNWAVE-SERVER.",
};

const ja: NodeTexts = {
  intro: "装置のノードです。どれが応答し、どれが登録され、それぞれがどのような状態かを示します。登録は一覧に追加するだけで、送信を始めることはありません。",
  node: "ノード", kind: "種類", status: "状態", fingerprint: "識別値", lastSeen: "最後の応答", ago: "{0} 秒前", never: "応答なし",
  none: "応答するノードも登録済みのノードもありません。", answering: "現在の応答：{0}",
  summary: "登録済み {1} 台のうち {0} 台がオンラインです。未登録：{2} 台。",
  kind_power_amplifier: "電力増幅器", kind_power_supply: "電源", kind_fan_board: "ファン基板",
  status_discovered: "未登録", status_online: "オンライン", status_silent: "応答なし", status_fault: "異常を報告",
  status_replaced: "別のユニットが応答", status_conflict: "同じ位置に二つのユニット",
  enrol: "登録する", remove: "削除する",
  enrolConfirm: "ノード {0}（識別値 {1}）を登録しますか。", removeConfirm: "ノード {0} を登録から削除しますか。",
  adminOnly: "ノードの登録と削除は管理者だけが行えます。",
  reason_already_enrolled: "このノードは登録済みです。", reason_fingerprint_mismatch: "その位置では今は別のユニットが応答しています。",
  reason_address_conflict: "その位置で二つのユニットが応答しています。",
  refused: "サーバーが拒否しました。", tooOld: "このサーバーはまだこの機能に対応していません。SYNWAVE-SERVER を更新してください。",
};

const zh: NodeTexts = {
  intro: "设备的节点：哪些有应答、哪些已登记、各自状态如何。登记节点只是把它加入列表，绝不会开始发射。",
  node: "节点", kind: "类型", status: "状态", fingerprint: "指纹", lastSeen: "最后应答", ago: "{0} 秒前", never: "无应答",
  none: "没有节点应答，也没有已登记的节点。", answering: "当前应答：{0}",
  summary: "已登记的 {1} 个节点中有 {0} 个在线。未登记：{2} 个。",
  kind_power_amplifier: "功率放大器", kind_power_supply: "电源", kind_fan_board: "风扇板",
  status_discovered: "未登记", status_online: "在线", status_silent: "无应答", status_fault: "报告故障",
  status_replaced: "应答的是另一个单元", status_conflict: "同一位置有两个单元",
  enrol: "登记", remove: "移除",
  enrolConfirm: "是否登记节点 {0}（指纹 {1}）？", removeConfirm: "是否将节点 {0} 从已登记节点中移除？",
  adminOnly: "只有管理员可以登记或移除节点。",
  reason_already_enrolled: "该节点已经登记。", reason_fingerprint_mismatch: "现在该位置应答的是另一个单元。",
  reason_address_conflict: "该位置有两个单元应答。",
  refused: "服务器已拒绝。", tooOld: "此服务器尚不支持该功能。请更新 SYNWAVE-SERVER。",
};

const pt: NodeTexts = {
  intro: "Os nós do equipamento: quais respondem, quais estão registados e como está cada um. Registar um nó apenas o junta à lista: nunca inicia a emissão.",
  node: "Nó", kind: "Tipo", status: "Estado", fingerprint: "Impressão", lastSeen: "Ouvido pela última vez", ago: "há {0} s", never: "Não é ouvido",
  none: "Nenhum nó responde e nenhum está registado.", answering: "Responde agora: {0}",
  summary: "{0} de {1} nós registados em linha. Por registar: {2}.",
  kind_power_amplifier: "Amplificador de potência", kind_power_supply: "Fonte de alimentação", kind_fan_board: "Placa de ventoinhas",
  status_discovered: "Por registar", status_online: "Em linha", status_silent: "Não é ouvido", status_fault: "Comunica uma avaria",
  status_replaced: "Responde outra unidade", status_conflict: "Duas unidades no mesmo lugar",
  enrol: "Registar", remove: "Retirar",
  enrolConfirm: "Registar o nó {0} com a impressão {1}?", removeConfirm: "Retirar o nó {0} dos registados?",
  adminOnly: "Só um administrador regista ou retira nós.",
  reason_already_enrolled: "O nó já está registado.", reason_fingerprint_mismatch: "Nesse lugar responde agora outra unidade.",
  reason_address_conflict: "Nesse lugar respondem duas unidades.",
  refused: "O servidor recusou.", tooOld: "Este servidor ainda não oferece isto. Atualize o SYNWAVE-SERVER.",
};

export const NODE_TEXT: Record<Language, NodeTexts> = { en, es, de, fr, it, ja, zh, pt };
