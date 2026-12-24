// =============================================================================
// SYNWAVE - src/views/stations/Ask.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// A question before something that interrupts or takes away.
import type { Texts } from "../../i18n";

export function Ask({ words, action, busy, text, onYes, onNo }: { words: string; action: string; busy: boolean; text: Texts; onYes: () => void; onNo: () => void }) {
  return (
    <span className="confirm" role="alertdialog" aria-label={words}>
      <span>{words}</span>
      <button type="button" data-action={`${action}-confirm`} disabled={busy} onClick={onYes}>{text.confirm}</button>
      <button type="button" data-action={`${action}-cancel`} onClick={onNo}>{text.cancel}</button>
    </span>
  );
}
