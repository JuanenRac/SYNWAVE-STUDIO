// =============================================================================
// SYNWAVE - src/views/PasswordField.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// A secret field of the sign-in page, with a note when Caps Lock is on.
import { useState, type KeyboardEvent } from "react";
import { SecretInput } from "./SecretInput";

export function PasswordField({ label, name, value, autoComplete, onChange, caps }: {
  label: string;
  name: string;
  value: string;
  autoComplete: string;
  onChange: (value: string) => void;
  caps: string;
}) {
  const [locked, setLocked] = useState(false);
  const keys = (event: KeyboardEvent<HTMLInputElement>) => setLocked(event.getModifierState?.("CapsLock") === true);
  return (
    <div className="secret">
      <label>
        {label}
        <SecretInput name={name} value={value} autoComplete={autoComplete} required onKeyUp={keys} onBlur={() => setLocked(false)} onChange={(event) => onChange(event.target.value)} />
      </label>
      {locked && <small className="hint" role="status">{caps}</small>}
    </div>
  );
}
