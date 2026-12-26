// =============================================================================
// SYNWAVE - src/views/grid/Ask.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The question before an order or before something is lost from the screen.
import type { Texts } from "../../i18n";

export function Ask({ text, question, busy, onYes, onNo }: { text: Texts; question: string; busy?: boolean; onYes: () => void; onNo: () => void }) {
  return (
    <span className="confirm" role="alertdialog" aria-label={question}>
      <span>{question}</span>
      <button type="button" data-action="grid-confirm" disabled={busy} onClick={onYes}>{text.confirm}</button>
      <button type="button" data-action="grid-cancel" onClick={onNo}>{text.cancel}</button>
    </span>
  );
}
