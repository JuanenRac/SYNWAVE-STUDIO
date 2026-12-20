// =============================================================================
// SYNWAVE - src/views/Login.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
import { useState, type FormEvent } from "react";
import type { FailureCode, Session } from "../api/client";
import { label, type Texts } from "../i18n";

export function Login({ text, busy, error, onSignIn }: {
  text: Texts;
  busy: boolean;
  error: FailureCode | null;
  onSignIn: (session: Session, remember: boolean) => void;
}) {
  const [token, setToken] = useState("");
  const [remember, setRemember] = useState(false);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (token.trim()) onSignIn({ token: token.trim() }, remember);
  };
  return (
    <form className="login" onSubmit={submit}>
      <h1>{text.loginTitle}</h1>
      <p>{text.loginIntro}</p>
      <label>
        {text.token}
        <input name="token" type="password" value={token} autoComplete="current-password" required onChange={(event) => setToken(event.target.value)} />
      </label>
      <label className="check">
        <input name="remember" type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} />
        {text.remember}
      </label>
      <p className="hint">{text.rememberHint}</p>
      {/* Signing in only asks who the token is: a server that does not have that question is too old. */}
      {error && <p role="alert" className="problem">{error === "NOT_FOUND" ? text.serverTooOld : label(text, "err", error)}</p>}
      <button type="submit" disabled={busy}>{busy ? text.signingIn : text.signIn}</button>
    </form>
  );
}
