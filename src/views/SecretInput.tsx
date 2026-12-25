// =============================================================================
// SYNWAVE - src/views/SecretInput.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// Every field that hides what is typed (password, passphrase, token, key) is
// this one: an eye shows it and hides it again. A test keeps it so.
import { useState, type InputHTMLAttributes } from "react";
import type { Language } from "../i18n";

export const SECRET_WORDS: Record<Language, { show: string; hide: string }> = {
  en: { show: "Show what is typed", hide: "Hide what is typed" },
  es: { show: "Mostrar lo escrito", hide: "Ocultar lo escrito" },
  de: { show: "Eingabe anzeigen", hide: "Eingabe verbergen" },
  fr: { show: "Afficher la saisie", hide: "Masquer la saisie" },
  it: { show: "Mostra il testo digitato", hide: "Nascondi il testo digitato" },
  ja: { show: "入力内容を表示", hide: "入力内容を隠す" },
  zh: { show: "显示输入内容", hide: "隐藏输入内容" },
  pt: { show: "Mostrar o que foi escrito", hide: "Ocultar o que foi escrito" },
};

const words = () => SECRET_WORDS[(typeof document === "undefined" ? "" : document.documentElement.lang).slice(0, 2) as Language] ?? SECRET_WORDS.en;

function Eye({ off }: { off: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
      {off && <path d="M3 3l18 18" />}
    </svg>
  );
}

export function SecretInput(input: Omit<InputHTMLAttributes<HTMLInputElement>, "type">) {
  const [seen, setSeen] = useState(false);
  const label = seen ? words().hide : words().show;
  return (
    <span className="secret-box">
      <input spellCheck={false} {...input} type={seen ? "text" : "password"} />
      <button type="button" className="secret-eye" aria-label={label} title={label} aria-pressed={seen} onClick={() => setSeen(!seen)}>
        <Eye off={seen} />
      </button>
    </span>
  );
}
