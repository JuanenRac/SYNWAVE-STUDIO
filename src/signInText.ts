// =============================================================================
// SYNWAVE - src/signInText.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The words of the sign-in screen that no other screen has, in the eight languages.
import type { Language } from "./i18n";

const english = { tagline: "Broadcast transmitter console", caps: "Caps Lock is on", byToken: "Sign in with a token" };

export const SIGN_IN_TEXT: Record<Language, typeof english> = {
  en: english,
  es: { tagline: "Consola del transmisor", caps: "Bloq Mayús está activado", byToken: "Entrar con un token" },
  de: { tagline: "Konsole des Rundfunksenders", caps: "Die Feststelltaste ist aktiv", byToken: "Mit einem Token anmelden" },
  fr: { tagline: "Console de l'émetteur de radiodiffusion", caps: "Verr. Maj est activé", byToken: "Se connecter avec un jeton" },
  it: { tagline: "Console del trasmettitore", caps: "Blocco maiuscole attivo", byToken: "Accedi con un token" },
  ja: { tagline: "放送送信機コンソール", caps: "Caps Lock がオンです", byToken: "トークンでサインイン" },
  zh: { tagline: "广播发射机控制台", caps: "大写锁定已开启", byToken: "使用令牌登录" },
  pt: { tagline: "Consola do emissor", caps: "Caps Lock ligado", byToken: "Entrar com um token" },
};
