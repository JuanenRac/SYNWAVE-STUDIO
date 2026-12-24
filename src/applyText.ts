// =============================================================================
// SYNWAVE - src/applyText.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The texts of applying the multiplex to the equipment, in the eight languages of
// Studio. The type makes a missing text a type error.
import type { Language } from "./i18n";

const en = {
  title: "Apply to the equipment",
  intro: "Sends this multiplex to the DAB chain service of the server computer, which checks it, starts again with it and goes back by itself if it does not run. Simulation: nothing is transmitted.",
  apply: "Apply this multiplex", revert: "Go back to the previous one",
  applyConfirm: "Apply this multiplex to the equipment? The DAB outputs stop for a moment.",
  revertConfirm: "Go back to the configuration that ran before? The DAB outputs stop for a moment.",
  state: "Last order", revision: "Configuration in use", detail: "Answer of the service",
  s_idle: "Nothing applied yet", s_pending: "Sent, waiting for the service", s_applying: "Being tried", s_applied: "Applied",
  s_rejected: "Refused: nothing was changed", s_rolled_back: "It did not run: the previous one is back", s_no_answer: "No answer from the service",
  s_unknown: "Unknown", off: "The server is not set up to apply a multiplex.", noChain: "The DAB chain service is not reporting or does not take configurations.",
  noRole: "Your role may not apply a multiplex.", fix: "Solve the problems of the draft first.", failed: "The order was not accepted",
};

export type ApplyTexts = typeof en;

const es: ApplyTexts = {
  title: "Aplicar al equipo",
  intro: "Envía este múltiplex al servicio de la cadena DAB del equipo del servidor, que lo comprueba, arranca de nuevo con él y vuelve solo al anterior si no funciona. Simulación: no se emite nada.",
  apply: "Aplicar este múltiplex", revert: "Volver al anterior",
  applyConfirm: "¿Aplicar este múltiplex al equipo? Las salidas DAB se paran un momento.",
  revertConfirm: "¿Volver a la configuración que funcionaba antes? Las salidas DAB se paran un momento.",
  state: "Última orden", revision: "Configuración en uso", detail: "Respuesta del servicio",
  s_idle: "Aún no se ha aplicado nada", s_pending: "Enviado, esperando al servicio", s_applying: "A prueba", s_applied: "Aplicado",
  s_rejected: "Rechazado: no se ha cambiado nada", s_rolled_back: "No funcionó: vuelve el anterior", s_no_answer: "El servicio no responde",
  s_unknown: "Desconocido", off: "El servidor no está configurado para aplicar un múltiplex.", noChain: "El servicio de la cadena DAB no informa o no admite configuraciones.",
  noRole: "Su rol no permite aplicar un múltiplex.", fix: "Resuelva primero los problemas del borrador.", failed: "La orden no se ha aceptado",
};

const de: ApplyTexts = {
  title: "Auf das Gerät anwenden",
  intro: "Sendet diesen Multiplex an den DAB-Kettendienst des Serverrechners. Er prüft ihn, startet damit neu und kehrt selbst zum vorigen zurück, wenn er nicht läuft. Simulation: es wird nichts ausgesendet.",
  apply: "Diesen Multiplex anwenden", revert: "Zum vorigen zurück",
  applyConfirm: "Diesen Multiplex auf das Gerät anwenden? Die DAB-Ausgänge halten kurz an.",
  revertConfirm: "Zur vorher laufenden Konfiguration zurückkehren? Die DAB-Ausgänge halten kurz an.",
  state: "Letzter Auftrag", revision: "Verwendete Konfiguration", detail: "Antwort des Dienstes",
  s_idle: "Noch nichts angewendet", s_pending: "Gesendet, wartet auf den Dienst", s_applying: "Wird erprobt", s_applied: "Angewendet",
  s_rejected: "Abgelehnt: nichts wurde geändert", s_rolled_back: "Lief nicht: der vorige ist wieder da", s_no_answer: "Keine Antwort des Dienstes",
  s_unknown: "Unbekannt", off: "Der Server ist nicht zum Anwenden eines Multiplex eingerichtet.", noChain: "Der DAB-Kettendienst meldet sich nicht oder nimmt keine Konfigurationen an.",
  noRole: "Ihre Rolle darf keinen Multiplex anwenden.", fix: "Lösen Sie zuerst die Probleme des Entwurfs.", failed: "Der Auftrag wurde nicht angenommen",
};

const fr: ApplyTexts = {
  title: "Appliquer à l'équipement",
  intro: "Envoie ce multiplex au service de la chaîne DAB de l'ordinateur du serveur, qui le vérifie, redémarre avec lui et revient seul au précédent s'il ne fonctionne pas. Simulation : rien n'est émis.",
  apply: "Appliquer ce multiplex", revert: "Revenir au précédent",
  applyConfirm: "Appliquer ce multiplex à l'équipement ? Les sorties DAB s'arrêtent un instant.",
  revertConfirm: "Revenir à la configuration qui fonctionnait avant ? Les sorties DAB s'arrêtent un instant.",
  state: "Dernier ordre", revision: "Configuration en service", detail: "Réponse du service",
  s_idle: "Rien d'appliqué pour le moment", s_pending: "Envoyé, en attente du service", s_applying: "À l'essai", s_applied: "Appliqué",
  s_rejected: "Refusé : rien n'a changé", s_rolled_back: "N'a pas fonctionné : le précédent est revenu", s_no_answer: "Aucune réponse du service",
  s_unknown: "Inconnu", off: "Le serveur n'est pas réglé pour appliquer un multiplex.", noChain: "Le service de la chaîne DAB ne répond pas ou ne prend pas de configurations.",
  noRole: "Votre rôle ne permet pas d'appliquer un multiplex.", fix: "Résolvez d'abord les problèmes du brouillon.", failed: "L'ordre n'a pas été accepté",
};

const it: ApplyTexts = {
  title: "Applica all'apparato",
  intro: "Invia questo multiplex al servizio della catena DAB del computer del server, che lo controlla, riparte con esso e torna da solo al precedente se non funziona. Simulazione: non si trasmette nulla.",
  apply: "Applica questo multiplex", revert: "Torna al precedente",
  applyConfirm: "Applicare questo multiplex all'apparato? Le uscite DAB si fermano un momento.",
  revertConfirm: "Tornare alla configurazione che funzionava prima? Le uscite DAB si fermano un momento.",
  state: "Ultimo ordine", revision: "Configurazione in uso", detail: "Risposta del servizio",
  s_idle: "Ancora nulla di applicato", s_pending: "Inviato, in attesa del servizio", s_applying: "In prova", s_applied: "Applicato",
  s_rejected: "Rifiutato: nulla è cambiato", s_rolled_back: "Non funzionava: è tornato il precedente", s_no_answer: "Nessuna risposta dal servizio",
  s_unknown: "Sconosciuto", off: "Il server non è predisposto per applicare un multiplex.", noChain: "Il servizio della catena DAB non risponde o non accetta configurazioni.",
  noRole: "Il suo ruolo non può applicare un multiplex.", fix: "Risolva prima i problemi della bozza.", failed: "L'ordine non è stato accettato",
};

const ja: ApplyTexts = {
  title: "装置に適用",
  intro: "このマルチプレックスをサーバー機の DAB チェーンサービスに送ります。サービスは内容を確認して再起動し、動かない場合は自動で前の設定に戻します。シミュレーションであり、何も送信されません。",
  apply: "このマルチプレックスを適用", revert: "前の設定に戻す",
  applyConfirm: "このマルチプレックスを装置に適用しますか？DAB 出力は一時的に止まります。",
  revertConfirm: "直前に動いていた設定に戻しますか？DAB 出力は一時的に止まります。",
  state: "直近の指示", revision: "使用中の設定", detail: "サービスの応答",
  s_idle: "まだ何も適用していません", s_pending: "送信済み、サービスの応答待ち", s_applying: "試行中", s_applied: "適用しました",
  s_rejected: "拒否されました：何も変わっていません", s_rolled_back: "動作しなかったため前の設定に戻しました", s_no_answer: "サービスから応答がありません",
  s_unknown: "不明", off: "サーバーはマルチプレックスを適用するように設定されていません。", noChain: "DAB チェーンサービスが報告していないか、設定を受け付けません。",
  noRole: "あなたの役割ではマルチプレックスを適用できません。", fix: "先に下書きの問題を解決してください。", failed: "指示は受け付けられませんでした",
};

const zh: ApplyTexts = {
  title: "应用到设备",
  intro: "将此复用发送给服务器计算机上的 DAB 链服务。服务先检查，再用它重新启动；若无法运行会自动退回上一个配置。仅为模拟：不发射任何信号。",
  apply: "应用此复用", revert: "退回上一个",
  applyConfirm: "要将此复用应用到设备吗？DAB 输出会短暂停止。",
  revertConfirm: "要退回此前运行的配置吗？DAB 输出会短暂停止。",
  state: "最近的指令", revision: "正在使用的配置", detail: "服务的答复",
  s_idle: "尚未应用任何配置", s_pending: "已发送，等待服务", s_applying: "试运行中", s_applied: "已应用",
  s_rejected: "已拒绝：没有任何更改", s_rolled_back: "无法运行：已退回上一个", s_no_answer: "服务没有答复",
  s_unknown: "未知", off: "服务器未设置为可应用复用。", noChain: "DAB 链服务没有上报，或不接受配置。",
  noRole: "您的角色无权应用复用。", fix: "请先解决草稿中的问题。", failed: "指令未被接受",
};

const pt: ApplyTexts = {
  title: "Aplicar ao equipamento",
  intro: "Envia este multiplex ao serviço da cadeia DAB do computador do servidor, que o verifica, arranca de novo com ele e volta sozinho ao anterior se não funcionar. Simulação: nada é emitido.",
  apply: "Aplicar este multiplex", revert: "Voltar ao anterior",
  applyConfirm: "Aplicar este multiplex ao equipamento? As saídas DAB param por um momento.",
  revertConfirm: "Voltar à configuração que funcionava antes? As saídas DAB param por um momento.",
  state: "Última ordem", revision: "Configuração em uso", detail: "Resposta do serviço",
  s_idle: "Ainda nada foi aplicado", s_pending: "Enviado, à espera do serviço", s_applying: "Em teste", s_applied: "Aplicado",
  s_rejected: "Recusado: nada foi alterado", s_rolled_back: "Não funcionou: voltou o anterior", s_no_answer: "O serviço não responde",
  s_unknown: "Desconhecido", off: "O servidor não está preparado para aplicar um multiplex.", noChain: "O serviço da cadeia DAB não informa ou não aceita configurações.",
  noRole: "A sua função não permite aplicar um multiplex.", fix: "Resolva primeiro os problemas do rascunho.", failed: "A ordem não foi aceite",
};

export const APPLY_TEXT: Record<Language, ApplyTexts> = { en, es, de, fr, it, ja, zh, pt };
