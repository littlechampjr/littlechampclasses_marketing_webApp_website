"use client";

import { useEffect, useRef, useState } from "react";
import { useWatchTime, type WatchTimeControls } from "@/hooks/useWatchTime";
import { cn } from "@/lib/cn";
import { youTubeId } from "@/lib/video";

type Props = {
  videoUrl: string;
  title: string;
  /** Fun Zone video id: the first report of a viewing also counts one view. */
  funVideoId?: string;
  autoPlay?: boolean;
  /** Portrait clips (Quick Bites) get a 9:16 frame. */
  vertical?: boolean;
  className?: string;
};

/**
 * The one video player for learners: recordings, chapter lectures and Fun Zone clips.
 * Plays files with the browser player and YouTube links through the YouTube player, and reports
 * the seconds actually watched to the learning-time API either way.
 */
export function TrackedVideo({ videoUrl, title, funVideoId, autoPlay = false, vertical = false, className }: Props) {
  const watch = useWatchTime({ funVideoId });
  const ytId = youTubeId(videoUrl);
  const frame = cn(
    "relative overflow-hidden rounded-xl bg-black ring-1 ring-black/20",
    // Portrait: as tall as fits, never wider than the screen allows.
    vertical
      ? "mx-auto aspect-[9/16] h-[min(72dvh,680px,calc((100vw-5rem)*16/9))] max-w-full"
      : "aspect-video w-full",
    className,
  );
  return (
    <div className={frame}>
      {ytId ? (
        <YouTubeFrame key={ytId} videoId={ytId} title={title} autoPlay={autoPlay} watch={watch} />
      ) : (
        <FileVideo key={videoUrl} videoUrl={videoUrl} title={title} autoPlay={autoPlay} watch={watch} />
      )}
    </div>
  );
}

function FileVideo({
  videoUrl,
  title,
  autoPlay,
  watch,
}: {
  videoUrl: string;
  title: string;
  autoPlay: boolean;
  watch: WatchTimeControls;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-zinc-900 p-6 text-center">
        <p className="font-medium text-white">This video could not be played in the browser.</p>
        <a
          href={videoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm font-bold text-orange-300 underline-offset-2 hover:underline"
        >
          Open video in a new tab
        </a>
      </div>
    );
  }
  return (
    <video
      controls
      playsInline
      autoPlay={autoPlay}
      preload={autoPlay ? "auto" : "metadata"}
      controlsList="nodownload"
      aria-label={title}
      className="absolute inset-0 h-full w-full"
      src={videoUrl}
      onPlaying={watch.onPlaying}
      onPause={watch.onStopped}
      onWaiting={watch.onStopped}
      onEnded={watch.onStopped}
      onEmptied={watch.onStopped}
      onError={() => {
        watch.onStopped();
        setFailed(true);
      }}
    />
  );
}

/* Minimal typing for the YouTube IFrame API, loaded on demand. */
type YTPlayer = { destroy: () => void };
type YTNamespace = {
  Player: new (
    el: HTMLElement,
    opts: {
      videoId: string;
      playerVars?: Record<string, number | string>;
      events?: { onStateChange?: (e: { data: number }) => void; onError?: () => void };
    },
  ) => YTPlayer;
  PlayerState: { PLAYING: number };
};
declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let ytApi: Promise<YTNamespace> | null = null;
function loadYouTubeApi(): Promise<YTNamespace> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  ytApi ??= new Promise<YTNamespace>((resolve, reject) => {
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previous?.();
      if (window.YT) resolve(window.YT);
    };
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.async = true;
    script.onerror = () => {
      ytApi = null;
      reject(new Error("YouTube player could not load"));
    };
    document.head.appendChild(script);
  });
  return ytApi;
}

function YouTubeFrame({
  videoId,
  title,
  autoPlay,
  watch,
}: {
  videoId: string;
  title: string;
  autoPlay: boolean;
  watch: WatchTimeControls;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let player: YTPlayer | null = null;
    let cancelled = false;
    // The API replaces the element it is given, so it gets a child React does not manage.
    const mount = document.createElement("div");
    mount.className = "h-full w-full";
    el.appendChild(mount);
    loadYouTubeApi().then(
      (YT) => {
        if (cancelled) return;
        player = new YT.Player(mount, {
          videoId,
          playerVars: { autoplay: autoPlay ? 1 : 0, rel: 0, modestbranding: 1, playsinline: 1 },
          events: {
            onStateChange: (e) => (e.data === YT.PlayerState.PLAYING ? watch.onPlaying() : watch.onStopped()),
            onError: () => watch.onStopped(),
          },
        });
        const iframe = el.querySelector("iframe");
        if (iframe) {
          iframe.title = title;
          iframe.className = "absolute inset-0 h-full w-full";
        }
      },
      () => !cancelled && setFailed(true),
    );
    return () => {
      cancelled = true;
      watch.onStopped();
      player?.destroy();
      el.replaceChildren();
    };
  }, [videoId, autoPlay, title, watch]);

  if (failed) {
    return (
      <iframe
        title={title}
        src={`https://www.youtube.com/embed/${videoId}?rel=0`}
        className="absolute inset-0 h-full w-full"
        allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen"
        allowFullScreen
      />
    );
  }
  return <div ref={host} className="absolute inset-0 [&_iframe]:h-full [&_iframe]:w-full" />;
}
