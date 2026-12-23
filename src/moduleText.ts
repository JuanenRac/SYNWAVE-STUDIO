// =============================================================================
// SYNWAVE - src/moduleText.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The texts of the network input modules, in the eight languages of Studio. The
// type makes a missing text a type error.
import type { Language } from "./i18n";

const en = {
  title: "Network input modules",
  intro: "The input modules seen on the network or authorized before. The streams of a module are used only once it is authorized. A module that shows another key, type or serial counts as new. Authorizing never starts transmission.",
  module: "Module", type: "Input", status: "Status", serial: "Serial number", fingerprint: "Fingerprint",
  type_mpx: "Analogue MPX", type_aes3: "AES3 digital audio", type_analog: "Analogue audio",
  status_authorized: "Authorized", status_new: "New, not authorized", status_missing: "Authorized, not seen",
  summary: "Authorized and answering: {0}. New: {1}. Not seen: {2}.",
  none: "No input module is seen and none is authorized.",
  authorize: "Authorize", revoke: "Revoke",
  authorizeConfirm: "Authorize module {0} with fingerprint {1}?", revokeConfirm: "Stop trusting module {0}? Its streams will no longer be used.",
  adminOnly: "Your role may not authorize or revoke modules.",
  refused: "The server refused.", tooOld: "This server does not offer this yet. Update SYNWAVE-SERVER.",
};

export type ModuleTexts = typeof en;

const es: ModuleTexts = {
  title: "Módulos de entrada de red",
  intro: "Los módulos de entrada vistos en la red o autorizados antes. Los flujos de un módulo solo se usan cuando está autorizado. Un módulo que muestra otra clave, tipo o número de serie cuenta como nuevo. Autorizar nunca inicia la emisión.",
  module: "Módulo", type: "Entrada", status: "Estado", serial: "Número de serie", fingerprint: "Huella",
  type_mpx: "MPX analógico", type_aes3: "Audio digital AES3", type_analog: "Audio analógico",
  status_authorized: "Autorizado", status_new: "Nuevo, sin autorizar", status_missing: "Autorizado, no se le ve",
  summary: "Autorizados que contestan: {0}. Nuevos: {1}. No se ven: {2}.",
  none: "No se ve ningún módulo de entrada y no hay ninguno autorizado.",
  authorize: "Autorizar", revoke: "Revocar",
  authorizeConfirm: "¿Autorizar el módulo {0} con la huella {1}?", revokeConfirm: "¿Dejar de confiar en el módulo {0}? Sus flujos dejarán de usarse.",
  adminOnly: "Su rol no puede autorizar ni revocar módulos.",
  refused: "El servidor lo ha rechazado.", tooOld: "Este servidor todavía no ofrece esto. Actualice SYNWAVE-SERVER.",
};

const de: ModuleTexts = {
  title: "Netzwerk-Eingangsmodule",
  intro: "Die im Netz gesehenen oder früher zugelassenen Eingangsmodule. Die Streams eines Moduls werden erst verwendet, wenn es zugelassen ist. Ein Modul mit anderem Schlüssel, Typ oder anderer Seriennummer gilt als neu. Das Zulassen startet nie die Aussendung.",
  module: "Modul", type: "Eingang", status: "Zustand", serial: "Seriennummer", fingerprint: "Fingerabdruck",
  type_mpx: "Analoges MPX", type_aes3: "Digitales Audio AES3", type_analog: "Analoges Audio",
  status_authorized: "Zugelassen", status_new: "Neu, nicht zugelassen", status_missing: "Zugelassen, nicht gesehen",
  summary: "Zugelassen und antwortend: {0}. Neu: {1}. Nicht gesehen: {2}.",
  none: "Kein Eingangsmodul wird gesehen und keines ist zugelassen.",
  authorize: "Zulassen", revoke: "Widerrufen",
  authorizeConfirm: "Modul {0} mit dem Fingerabdruck {1} zulassen?", revokeConfirm: "Modul {0} nicht mehr vertrauen? Seine Streams werden nicht mehr verwendet.",
  adminOnly: "Ihre Rolle darf Module weder zulassen noch widerrufen.",
  refused: "Der Server hat abgelehnt.", tooOld: "Dieser Server bietet das noch nicht an. Aktualisieren Sie SYNWAVE-SERVER.",
};

const fr: ModuleTexts = {
  title: "Modules d'entrée réseau",
  intro: "Les modules d'entrée vus sur le réseau ou autorisés auparavant. Les flux d'un module ne sont utilisés qu'une fois le module autorisé. Un module qui présente une autre clé, un autre type ou un autre numéro de série compte comme nouveau. L'autorisation ne démarre jamais l'émission.",
  module: "Module", type: "Entrée", status: "État", serial: "Numéro de série", fingerprint: "Empreinte",
  type_mpx: "MPX analogique", type_aes3: "Audio numérique AES3", type_analog: "Audio analogique",
  status_authorized: "Autorisé", status_new: "Nouveau, non autorisé", status_missing: "Autorisé, non vu",
  summary: "Autorisés qui répondent : {0}. Nouveaux : {1}. Non vus : {2}.",
  none: "Aucun module d'entrée n'est vu et aucun n'est autorisé.",
  authorize: "Autoriser", revoke: "Révoquer",
  authorizeConfirm: "Autoriser le module {0} avec l'empreinte {1} ?", revokeConfirm: "Ne plus faire confiance au module {0} ? Ses flux ne seront plus utilisés.",
  adminOnly: "Votre rôle ne permet pas d'autoriser ni de révoquer des modules.",
  refused: "Le serveur a refusé.", tooOld: "Ce serveur ne propose pas encore cela. Mettez SYNWAVE-SERVER à jour.",
};

const it: ModuleTexts = {
  title: "Moduli di ingresso di rete",
  intro: "I moduli di ingresso visti in rete o autorizzati in precedenza. I flussi di un modulo si usano solo quando è autorizzato. Un modulo che mostra un'altra chiave, un altro tipo o un altro numero di serie vale come nuovo. Autorizzare non avvia mai la trasmissione.",
  module: "Modulo", type: "Ingresso", status: "Stato", serial: "Numero di serie", fingerprint: "Impronta",
  type_mpx: "MPX analogico", type_aes3: "Audio digitale AES3", type_analog: "Audio analogico",
  status_authorized: "Autorizzato", status_new: "Nuovo, non autorizzato", status_missing: "Autorizzato, non visto",
  summary: "Autorizzati che rispondono: {0}. Nuovi: {1}. Non visti: {2}.",
  none: "Non si vede alcun modulo di ingresso e nessuno è autorizzato.",
  authorize: "Autorizza", revoke: "Revoca",
  authorizeConfirm: "Autorizzare il modulo {0} con l'impronta {1}?", revokeConfirm: "Non fidarsi più del modulo {0}? I suoi flussi non saranno più usati.",
  adminOnly: "Il suo ruolo non può autorizzare né revocare moduli.",
  refused: "Il server ha rifiutato.", tooOld: "Questo server non lo offre ancora. Aggiorni SYNWAVE-SERVER.",
};

const ja: ModuleTexts = {
  title: "ネットワーク入力モジュール",
  intro: "ネットワーク上で検出された、または以前に許可した入力モジュールです。モジュールのストリームは、許可した後にのみ使われます。鍵、種類、シリアル番号が変わったモジュールは新規として扱います。許可しても送信は始まりません。",
  module: "モジュール", type: "入力", status: "状態", serial: "シリアル番号", fingerprint: "フィンガープリント",
  type_mpx: "アナログ MPX", type_aes3: "AES3 デジタル音声", type_analog: "アナログ音声",
  status_authorized: "許可済み", status_new: "新規、未許可", status_missing: "許可済み、未検出",
  summary: "許可済みで応答中：{0}。新規：{1}。未検出：{2}。",
  none: "入力モジュールは検出されず、許可されたものもありません。",
  authorize: "許可する", revoke: "取り消す",
  authorizeConfirm: "フィンガープリント {1} のモジュール {0} を許可しますか？", revokeConfirm: "モジュール {0} の信頼を取り消しますか？そのストリームは使われなくなります。",
  adminOnly: "このロールではモジュールの許可や取り消しはできません。",
  refused: "サーバーが拒否しました。", tooOld: "このサーバーはまだこの機能に対応していません。SYNWAVE-SERVER を更新してください。",
};

const zh: ModuleTexts = {
  title: "网络输入模块",
  intro: "在网络上发现或此前已授权的输入模块。模块的数据流只有在授权后才会使用。密钥、类型或序列号改变的模块按新模块处理。授权绝不会开始发射。",
  module: "模块", type: "输入", status: "状态", serial: "序列号", fingerprint: "指纹",
  type_mpx: "模拟 MPX", type_aes3: "AES3 数字音频", type_analog: "模拟音频",
  status_authorized: "已授权", status_new: "新模块，未授权", status_missing: "已授权，未发现",
  summary: "已授权且有响应：{0}。新模块：{1}。未发现：{2}。",
  none: "未发现任何输入模块，也没有已授权的模块。",
  authorize: "授权", revoke: "撤销",
  authorizeConfirm: "授权指纹为 {1} 的模块 {0}？", revokeConfirm: "不再信任模块 {0}？它的数据流将不再使用。",
  adminOnly: "您的角色无权授权或撤销模块。",
  refused: "服务器已拒绝。", tooOld: "此服务器尚未提供该功能。请更新 SYNWAVE-SERVER。",
};

const pt: ModuleTexts = {
  title: "Módulos de entrada de rede",
  intro: "Os módulos de entrada vistos na rede ou autorizados anteriormente. Os fluxos de um módulo só são usados depois de autorizado. Um módulo que apresente outra chave, tipo ou número de série conta como novo. Autorizar nunca inicia a emissão.",
  module: "Módulo", type: "Entrada", status: "Estado", serial: "Número de série", fingerprint: "Impressão digital",
  type_mpx: "MPX analógico", type_aes3: "Áudio digital AES3", type_analog: "Áudio analógico",
  status_authorized: "Autorizado", status_new: "Novo, não autorizado", status_missing: "Autorizado, não visto",
  summary: "Autorizados que respondem: {0}. Novos: {1}. Não vistos: {2}.",
  none: "Não se vê nenhum módulo de entrada e nenhum está autorizado.",
  authorize: "Autorizar", revoke: "Revogar",
  authorizeConfirm: "Autorizar o módulo {0} com a impressão digital {1}?", revokeConfirm: "Deixar de confiar no módulo {0}? Os seus fluxos deixarão de ser usados.",
  adminOnly: "A sua função não permite autorizar nem revogar módulos.",
  refused: "O servidor recusou.", tooOld: "Este servidor ainda não oferece isto. Atualize o SYNWAVE-SERVER.",
};

export const MODULE_TEXT: Record<Language, ModuleTexts> = { en, es, de, fr, it, ja, zh, pt };
