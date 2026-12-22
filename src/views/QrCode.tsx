// =============================================================================
// SYNWAVE - src/views/QrCode.tsx
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// Black on white in every theme, with the quiet zone a camera needs.
import { useMemo } from "react";
import { qrMatrix } from "../qr";

export function QrCode({ value, title }: { value: string; title: string }) {
  const { size, path } = useMemo(() => {
    const matrix = qrMatrix(value);
    const dark = matrix.flatMap((row, y) => row.map((module, x) => (module ? `M${x + 4} ${y + 4}h1v1h-1z` : "")));
    return { size: matrix.length + 8, path: dark.join("") };
  }, [value]);
  return (
    <svg data-testid="qr" role="img" aria-label={title} viewBox={`0 0 ${size} ${size}`} width="220" height="220" shapeRendering="crispEdges">
      <rect width={size} height={size} fill="white" />
      <path d={path} fill="black" />
    </svg>
  );
}
