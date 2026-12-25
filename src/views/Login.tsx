// =============================================================================
// SYNWAVE - src/views/Login.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
import { useState, type FormEvent } from "react";
import type { FailureCode, Session } from "../api/client";
import { label, type Language, type Texts } from "../i18n";
import { SIGN_IN_TEXT } from "../signInText";
import { PasswordField } from "./PasswordField";
import "../signin.css";

export interface Credentials {
  user: string;
  password: string;
  code: string;
}

export function Login({ text, language, busy, error, reason, onSignIn, onPassword }: {
  text: Texts;
  language: Language;
  busy: boolean;
  error: FailureCode | null;
  /** Why signing in with a password was refused. */
  reason: string | null;
  onPassword: (credentials: Credentials, remember: boolean) => void;
  onSignIn: (session: Session, remember: boolean) => void;
}) {
  const [token, setToken] = useState("");
  const [remember, setRemember] = useState(false);
  const [byToken, setByToken] = useState(false);
  const byPassword = !byToken;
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
  const own = SIGN_IN_TEXT[language];
  return (
    <form className="login" onSubmit={submit}>
      <div className="login-orbit" aria-hidden="true"><img src="/icon.svg" alt="" width="66" height="66" /></div>
      <p className="eyebrow">{own.tagline}</p>
      <p className="login-brand">SYN<span>WAVE</span> Studio</p>
      <h1>{text.loginTitle}</h1>
      {byPassword ? (
        <>
          <label>
            {text.userName}
            <input name="user" value={user} autoComplete="username" required onChange={(event) => setUser(event.target.value)} />
          </label>
          <PasswordField label={text.password} name="password" value={password} autoComplete="current-password" onChange={setPassword} caps={own.caps} />
          {askCode && (
            <label>
              {text.codeOrRecovery}
              <input name="code" value={code} autoComplete="one-time-code" required onChange={(event) => setCode(event.target.value)} />
            </label>
          )}
        </>
      ) : (
        <>
          <p>{text.loginIntro}</p>
          <PasswordField label={text.token} name="token" value={token} autoComplete="current-password" onChange={setToken} caps={own.caps} />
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
      {/* The other way in: a token of the security file, for setting up and for service. */}
      <label className="check login-other">
        <input name="by-token" type="checkbox" checked={byToken} onChange={(event) => setByToken(event.target.checked)} />
        {own.byToken}
      </label>
      <p className="login-note">{text.noTransmit}</p>
    </form>
  );
}
