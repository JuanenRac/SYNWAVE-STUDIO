// =============================================================================
// SYNWAVE - src/views/Login.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
import { useState, type FormEvent } from "react";
import type { FailureCode, Session } from "../api/client";
import { label, type Texts } from "../i18n";

export interface Credentials {
  user: string;
  password: string;
  code: string;
}

export function Login({ text, busy, error, reason, onSignIn, onPassword }: {
  text: Texts;
  busy: boolean;
  error: FailureCode | null;
  /** Why signing in with a password was refused. */
  reason: string | null;
  onPassword: (credentials: Credentials, remember: boolean) => void;
  onSignIn: (session: Session, remember: boolean) => void;
}) {
  const [token, setToken] = useState("");
  const [remember, setRemember] = useState(false);
  const [byPassword, setByPassword] = useState(false);
  const [user, setUser] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const askCode = reason === "code_required" || reason === "bad_code";
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (byPassword) {
      if (user.trim() && password) onPassword({ user: user.trim(), password, code: code.trim() }, remember);
    } else if (token.trim()) onSignIn({ token: token.trim() }, remember);
  };
  return (
    <form className="login" onSubmit={submit}>
      <h1>{text.loginTitle}</h1>
      <label className="check">
        <input name="by-password" type="checkbox" checked={byPassword} onChange={(event) => setByPassword(event.target.checked)} />
        {text.byPassword}
      </label>
      {byPassword ? (
        <>
          <label>
            {text.userName}
            <input name="user" value={user} autoComplete="username" required onChange={(event) => setUser(event.target.value)} />
          </label>
          <label>
            {text.password}
            <input name="password" type="password" value={password} autoComplete="current-password" required onChange={(event) => setPassword(event.target.value)} />
          </label>
          {askCode && (
            <label>
              {text.oneTimeCode}
              <input name="code" value={code} inputMode="numeric" autoComplete="one-time-code" required onChange={(event) => setCode(event.target.value)} />
            </label>
          )}
        </>
      ) : (
        <>
          <p>{text.loginIntro}</p>
          <label>
            {text.token}
            <input name="token" type="password" value={token} autoComplete="current-password" required onChange={(event) => setToken(event.target.value)} />
          </label>
        </>
      )}
      <label className="check">
        <input name="remember" type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} />
        {text.remember}
      </label>
      <p className="hint">{text.rememberHint}</p>
      {/* Signing in only asks who the token is: a server that does not have that question is too old. */}
      {byPassword && reason && <p role="alert" className="problem">{label(text, "acc", reason)}</p>}
      {error && !(byPassword && reason) && <p role="alert" className="problem">{error === "NOT_FOUND" ? text.serverTooOld : label(text, "err", error)}</p>}
      <button type="submit" disabled={busy}>{busy ? text.signingIn : text.signIn}</button>
    </form>
  );
}
