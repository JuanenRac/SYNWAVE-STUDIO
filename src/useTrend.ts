// =============================================================================
// SYNWAVE - src/useTrend.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// The history of this session: the readings received while the page is open.
import { useEffect, useState } from "react";
import type { Reading } from "./api/types";
import { addSamples, type Trend } from "./quantities";

export function useTrend(readings: Reading[], receivedAt: number | null): Trend {
  const [trend, setTrend] = useState<Trend>(() => new Map());
  useEffect(() => {
    if (receivedAt !== null) setTrend((old) => addSamples(old, readings));
  }, [readings, receivedAt]);
  return trend;
}
