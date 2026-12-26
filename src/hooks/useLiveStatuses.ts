"use client";

import { useEffect, useMemo, useState } from "react";
import { liveApi, type LiveClassStatus } from "@/lib/api/live";

const REFRESH_MS = 30_000;

/**
 * Live phase, recording, notes and rating for the classes on screen, refreshed every 30 s so
 * "Join class" appears by itself when the teacher starts.
 */
export function useLiveStatuses(token: string | null, ids: string[]) {
  const key = useMemo(() => [...new Set(ids)].sort().join(","), [ids]);
  const [statuses, setStatuses] = useState<Record<string, LiveClassStatus>>({});

  useEffect(() => {
    if (!token || !key) return;
    const api = liveApi(token);
    const list = key.split(",");
    let cancelled = false;
    const load = () =>
      api.statuses(list).then(
        (r) => !cancelled && setStatuses((now) => ({ ...now, ...r.statuses })),
        () => undefined,
      );
    void load();
    const t = setInterval(() => void load(), REFRESH_MS);
    const onFocus = () => {
      if (document.visibilityState === "visible") void load();
    };
    document.addEventListener("visibilitychange", onFocus);
    return () => {
      cancelled = true;
      clearInterval(t);
      document.removeEventListener("visibilitychange", onFocus);
    };
  }, [token, key]);

  return statuses;
}
