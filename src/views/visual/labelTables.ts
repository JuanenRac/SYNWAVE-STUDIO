// =============================================================================
// SYNWAVE - src/views/visual/labelTables.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// Writes on every cell of every table the head of its column, so that a table can
// be drawn as one card for each row (the style sheet shows the head in the cell).
import { useEffect, type RefObject } from "react";

export function labelCells(root: ParentNode): void {
  for (const table of root.querySelectorAll("table")) {
    const heads = [...table.querySelectorAll(":scope > thead > tr:last-child > th")].map((head) => head.textContent?.trim() ?? "");
    if (heads.length === 0) continue;
    for (const row of table.querySelectorAll(":scope > tbody > tr")) {
      [...row.children].forEach((cell, at) => {
        const name = heads[at] ?? "";
        if (cell.getAttribute("data-label") !== name) cell.setAttribute("data-label", name);
      });
    }
  }
}

export function useTableLabels(root: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const node = root.current;
    if (!node) return;
    labelCells(node);
    // Rows and languages change while the page is open; only the attribute is written, which is not watched.
    const watcher = new MutationObserver(() => labelCells(node));
    watcher.observe(node, { childList: true, subtree: true, characterData: true });
    return () => watcher.disconnect();
  }, [root]);
}
