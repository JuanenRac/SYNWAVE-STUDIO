// =============================================================================
// SYNWAVE - src/views/usePolled.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// One read of the server, asked again while the panel is open. It only reads.
import { useEffect, useRef, useState } from "react";
import { ApiFailure } from "../api/client";
import type { Answer } from "../api/types";

/** `missing`: the server or what is behind it does not have the route. A new `deps` asks at once. */
export function usePolled<T>(ask: () => Promise<Answer<T>>, deps: readonly unknown[], every: number) {
  const [state, setState] = useState<{ data: T | null; missing: boolean; failed: boolean }>({ data: null, missing: false, failed: false });
  const latest = useRef(ask);
  latest.current = ask;
  useEffect(() => {
    let shown = true;
    let busy = false;
    const read = async () => {
      if (busy) return;
      busy = true;
      try {
        const { data } = await latest.current();
        if (shown) setState({ data: data ?? null, missing: false, failed: data === null });
      } catch (failure) {
        const code = failure instanceof ApiFailure ? failure.code : null;
        if (shown) setState((old) => ({ data: old.data, missing: code === "NOT_FOUND" || code === "UNSUPPORTED_CAPABILITY", failed: true }));
      }
      busy = false;
    };
    void read();
    const timer = setInterval(() => void read(), every);
    return () => {
      shown = false;
      clearInterval(timer);
    };
  }, [every, ...deps]);
  return state;
}
