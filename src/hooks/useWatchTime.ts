"use client";

import { useEffect, useMemo, useRef } from "react";
import { reportActivity } from "@/lib/api/learn";
import { ApiError } from "@/lib/api/types";
import { WATCH_REPORT_EVERY_SEC, WatchTimeMeter } from "@/lib/watchTime";
import { useAuth } from "@/providers/AuthProvider";

export type WatchTimeControls = {
  /** Call when playback really runs (the `playing` event). */
  onPlaying: () => void;
  /** Call on pause, buffering, end or error. */
  onStopped: () => void;
};

/**
 * Reports watched seconds for the signed-in learner about every 30 seconds of real playback,
 * and the remainder when the player closes. A Fun Zone video passes its id so the first report
 * also counts one view. Signed-out visitors report nothing.
 */
export function useWatchTime(opts: { funVideoId?: string } = {}): WatchTimeControls {
  const { token } = useAuth();
  const funVideoId = opts.funVideoId;
  const meter = useMemo(() => new WatchTimeMeter(), []);
  const started = useRef(false);
  const sending = useRef(false);
  const tokenRef = useRef(token);
  useEffect(() => {
    tokenRef.current = token;
  }, [token]);

  useEffect(() => {
    started.current = false;

    const flush = (minSec: number, keepalive: boolean) => {
      const t = tokenRef.current;
      // One report at a time, except the last one when the page or player is going away.
      if (!t || (sending.current && !keepalive)) return;
      const seconds = meter.take(minSec);
      if (seconds <= 0) return;
      const first = Boolean(funVideoId) && !started.current;
      if (first) started.current = true;
      sending.current = true;
      reportActivity(
        t,
        { seconds, ...(funVideoId ? { funVideoId } : {}), ...(first ? { started: true } : {}) },
        keepalive,
      )
        .catch((e: unknown) => {
          // A rejected report (bad input, signed out) is dropped; a network blip is retried.
          if (!(e instanceof ApiError) || e.status >= 500 || e.status === 429) {
            meter.giveBack(seconds);
            if (first) started.current = false;
          }
        })
        .finally(() => {
          sending.current = false;
        });
    };

    const timer = window.setInterval(() => flush(WATCH_REPORT_EVERY_SEC, false), 5_000);
    const onHide = () => {
      if (document.visibilityState === "hidden") flush(1, true);
    };
    document.addEventListener("visibilitychange", onHide);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onHide);
      meter.stop();
      flush(1, true);
    };
  }, [meter, funVideoId]);

  return useMemo(
    () => ({ onPlaying: () => meter.play(), onStopped: () => meter.stop() }),
    [meter],
  );
}
