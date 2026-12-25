// =============================================================================
// SYNWAVE - src/views/PasswordField.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// A secret field with a button that shows what was typed, and a note when Caps
// Lock is on.
import { useState, type KeyboardEvent } from "react";

export function PasswordField({ label, name, value, autoComplete, onChange, show, hide, caps }: {
  label: string;
  name: string;
  value: string;
  autoComplete: string;
  onChange: (value: string) => void;
  show: string;
  hide: string;
  caps: string;
}) {
  const [seen, setSeen] = useState(false);
  const [locked, setLocked] = useState(false);
  const keys = (event: KeyboardEvent<HTMLInputElement>) => setLocked(event.getModifierState?.("CapsLock") === true);
  return (
    <div className="secret">
      <label>
        {label}
        <input name={name} type={seen ? "text" : "password"} value={value} autoComplete={autoComplete} required onKeyUp={keys} onBlur={() => setLocked(false)} onChange={(event) => onChange(event.target.value)} />
      </label>
      <button type="button" className="secret-eye" aria-pressed={seen} onClick={() => setSeen(!seen)}>{seen ? hide : show}</button>
      {locked && <small className="hint" role="status">{caps}</small>}
    </div>
  );
}
