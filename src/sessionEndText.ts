// =============================================================================
// SYNWAVE - src/sessionEndText.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// Why the sign-in page is back.
import type { Language } from "./i18n";

/** restarted: the server started again; ended: it closed the session; saved: a remembered session is no longer good. */
export type SessionEnd = "restarted" | "ended" | "saved";

export const SESSION_END_TEXT: Record<Language, Record<SessionEnd, string>> = {
  en: {
    restarted: "The server restarted. Sessions are kept in its memory, so you have to sign in again.",
    ended: "The server ended your session: its time ran out, it was closed from elsewhere or the account had too many sessions. Sign in again.",
    saved: "The remembered session is no longer valid (the server restarted or the session ran out). Sign in again.",
  },
  es: {
    restarted: "El servidor se ha reiniciado. Guarda las sesiones en memoria, así que hay que volver a entrar.",
    ended: "El servidor ha cerrado su sesión: se acabó su tiempo, se cerró desde otro sitio o la cuenta tenía demasiadas sesiones. Vuelva a entrar.",
    saved: "La sesión recordada ya no vale (el servidor se reinició o la sesión caducó). Vuelva a entrar.",
  },
  de: {
    restarted: "Der Server wurde neu gestartet. Sitzungen liegen in seinem Speicher, daher bitte erneut anmelden.",
    ended: "Der Server hat Ihre Sitzung beendet: Zeit abgelaufen, anderswo geschlossen oder zu viele Sitzungen des Kontos. Bitte erneut anmelden.",
    saved: "Die gemerkte Sitzung ist nicht mehr gültig (Serverneustart oder abgelaufen). Bitte erneut anmelden.",
  },
  fr: {
    restarted: "Le serveur a redémarré. Il garde les sessions en mémoire : il faut se reconnecter.",
    ended: "Le serveur a mis fin à votre session : durée écoulée, fermée ailleurs ou trop de sessions pour ce compte. Reconnectez-vous.",
    saved: "La session mémorisée n'est plus valable (serveur redémarré ou session expirée). Reconnectez-vous.",
  },
  it: {
    restarted: "Il server si è riavviato. Le sessioni sono nella sua memoria: occorre accedere di nuovo.",
    ended: "Il server ha chiuso la sessione: tempo scaduto, chiusa da un altro posto o troppe sessioni dell'account. Accedere di nuovo.",
    saved: "La sessione ricordata non è più valida (server riavviato o sessione scaduta). Accedere di nuovo.",
  },
  ja: {
    restarted: "サーバーが再起動しました。セッションはメモリに保持されるため、もう一度ログインしてください。",
    ended: "サーバーがセッションを終了しました。期限切れ、別の場所からの終了、またはアカウントのセッション過多です。もう一度ログインしてください。",
    saved: "記憶されたセッションは無効になりました（サーバーの再起動または期限切れ）。もう一度ログインしてください。",
  },
  zh: {
    restarted: "服务器已重启。会话保存在其内存中，因此需要重新登录。",
    ended: "服务器已结束您的会话：时间已到、在别处被关闭，或该账户会话过多。请重新登录。",
    saved: "记住的会话已失效（服务器重启或会话过期）。请重新登录。",
  },
  pt: {
    restarted: "O servidor reiniciou. Guarda as sessões em memória, por isso é preciso entrar novamente.",
    ended: "O servidor terminou a sua sessão: o tempo esgotou-se, foi fechada noutro local ou a conta tinha demasiadas sessões. Entre novamente.",
    saved: "A sessão memorizada já não é válida (o servidor reiniciou ou a sessão expirou). Entre novamente.",
  },
};
