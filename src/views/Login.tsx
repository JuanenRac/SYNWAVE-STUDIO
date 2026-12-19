// =============================================================================
// SYNWAVE - src/views/Login.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D)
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
  const [actor, setActor] = useState("");
  const [token, setToken] = useState("");
  const [remember, setRemember] = useState(false);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (actor.trim() && token.trim()) onSignIn({ actor: actor.trim(), token: token.trim() }, remember);
  };
  return (
    <form className="login" onSubmit={submit}>
      <h1>{text.loginTitle}</h1>
      <p>{text.loginIntro}</p>
      <label>
        {text.userName}
        <input name="actor" value={actor} autoComplete="username" required onChange={(event) => setActor(event.target.value)} />
      </label>
      <label>
        {text.token}
        <input name="token" type="password" value={token} autoComplete="current-password" required onChange={(event) => setToken(event.target.value)} />
      </label>
      <label className="check">
        <input name="remember" type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} />
        {text.remember}
      </label>
      <p className="hint">{text.rememberHint}</p>
      {error && <p role="alert" className="problem">{label(text, "err", error)}</p>}
      <button type="submit" disabled={busy}>{busy ? text.signingIn : text.signIn}</button>
    </form>
  );
}
