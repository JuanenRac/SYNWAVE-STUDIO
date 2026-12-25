// =============================================================================
// SYNWAVE - src/views/useAsked.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// One read of the server, asked on opening and again when wanted.
import { useCallback, useEffect, useRef, useState } from "react";
import { ApiFailure } from "../api/client";
import type { Answer } from "../api/types";

export type Problem = "tooOld" | "failed" | "denied";

/** `good` tells an answer of the expected shape; anything else counts as a failure. */
export function useAsked<T>(ask: () => Promise<Answer<T>>, good: (data: T) => boolean) {
  const [data, setData] = useState<T | null>(null);
  const [problem, setProblem] = useState<Problem | null>(null);
  const latest = useRef({ ask, good });
  latest.current = { ask, good };
  const read = useCallback(async () => {
    try {
      const answer = await latest.current.ask();
      if (answer.data === null || !latest.current.good(answer.data)) throw new ApiFailure("INTERNAL_FAULT");
      setData(answer.data);
      setProblem(null);
    } catch (failure) {
      const code = failure instanceof ApiFailure ? failure.code : null;
      setProblem(code === "NOT_FOUND" ? "tooOld" : code === "PERMISSION_DENIED" ? "denied" : "failed");
    }
  }, []);
  useEffect(() => {
    void read();
  }, [read]);
  return { data, problem, read, take: setData };
}
