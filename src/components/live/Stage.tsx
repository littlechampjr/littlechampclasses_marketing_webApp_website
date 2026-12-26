"use client";

import { SoundOutlined } from "@ant-design/icons";
import {
  RemoteTrackPublication,
  Track,
  VideoQuality,
  type RemoteAudioTrack,
  type RemoteVideoTrack,
  type Room,
} from "livekit-client";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/cn";
import { isTeacherParticipant } from "./useLearnerClassroom";

/** The teacher's visible video tracks. Muted or not-yet-subscribed tracks are left out. */
export function teacherTracks(room: Room) {
  const teacher = [...room.remoteParticipants.values()].find(isTeacherParticipant) ?? null;
  const pick = (source: Track.Source) => {
    const pub = teacher?.getTrackPublication(source);
    return pub && pub.isSubscribed && !pub.isMuted && pub.videoTrack ? (pub.videoTrack as RemoteVideoTrack) : null;
  };
  return { teacher, screen: pick(Track.Source.ScreenShare), camera: pick(Track.Source.Camera) };
}

function VideoView({ track, className, label }: { track: RemoteVideoTrack; className: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    track.attach(el);
    return () => {
      track.detach(el);
    };
  }, [track]);
  return <video ref={ref} aria-label={label} playsInline autoPlay muted className={className} />;
}

function AudioOut({ track }: { track: RemoteAudioTrack }) {
  const ref = useRef<HTMLAudioElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    track.attach(el);
    return () => {
      track.detach(el);
    };
  }, [track]);
  return <audio ref={ref} autoPlay />;
}

/** Plays everyone who is allowed to speak: the teacher, screen-share sound and called-on children. */
export function RoomAudio({ room }: { room: Room }) {
  const tracks: RemoteAudioTrack[] = [];
  for (const p of room.remoteParticipants.values()) {
    for (const pub of p.audioTrackPublications.values()) {
      if (pub.isSubscribed && pub.audioTrack) tracks.push(pub.audioTrack as RemoteAudioTrack);
    }
  }
  return (
    <div hidden>
      {tracks.map((t) => (
        <AudioOut key={t.sid ?? t.mediaStreamTrack.id} track={t} />
      ))}
    </div>
  );
}

/** Lower video quality for weak connections. */
export function useDataSaver(room: Room, on: boolean) {
  const { teacher } = teacherTracks(room);
  const key = teacher ? [...teacher.trackPublications.keys()].join() : "";
  useEffect(() => {
    if (!teacher) return;
    for (const pub of teacher.trackPublications.values()) {
      if (pub instanceof RemoteTrackPublication && pub.kind === Track.Kind.Video) {
        pub.setVideoQuality(on ? VideoQuality.LOW : VideoQuality.HIGH);
      }
    }
    // `teacher` is the same object across renders; `key` changes when tracks come and go.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on, key]);
}

export function Stage({
  room,
  weakNetwork,
  canPlayAudio,
  onStartAudio,
}: {
  room: Room;
  weakNetwork: boolean;
  canPlayAudio: boolean;
  onStartAudio: () => void;
}) {
  const { teacher, screen, camera } = teacherTracks(room);
  const main = screen ?? camera;
  const teacherName = teacher?.name || "Your teacher";

  return (
    <div className="relative aspect-video w-full overflow-hidden bg-black sm:rounded-2xl">
      {main ? (
        <VideoView
          key={main.sid}
          track={main}
          label={screen ? `${teacherName}'s screen` : `${teacherName}'s camera`}
          className="absolute inset-0 h-full w-full object-contain"
        />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[radial-gradient(circle_at_30%_20%,rgba(249,115,22,0.22),transparent_55%),radial-gradient(circle_at_80%_90%,rgba(14,165,233,0.18),transparent_50%)] p-6 text-center">
          <span className="text-5xl" aria-hidden>
            🧑‍🏫
          </span>
          <p className="font-display text-lg font-bold text-white">
            {teacher ? `${teacherName}'s board will appear here` : "Your teacher is joining…"}
          </p>
          <p className="max-w-sm text-sm text-white/65">Keep this page open. You can say hello in the chat.</p>
        </div>
      )}
      {screen && camera ? (
        <div className="absolute bottom-3 right-3 aspect-[4/3] w-[24%] min-w-24 overflow-hidden rounded-xl border-2 border-white/70 bg-zinc-800 shadow-lg">
          <VideoView key={camera.sid} track={camera} label={`${teacherName}'s camera`} className="h-full w-full object-cover" />
        </div>
      ) : null}
      <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-md bg-red-600 px-2 py-0.5 text-[0.7rem] font-extrabold tracking-wide text-white">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" aria-hidden />
          LIVE
        </span>
        {weakNetwork ? (
          <span className="rounded-md bg-black/60 px-2 py-0.5 text-xs font-bold text-amber-300">Weak internet</span>
        ) : null}
      </div>
      {!canPlayAudio ? (
        <button
          type="button"
          onClick={onStartAudio}
          className={cn(
            "absolute inset-x-0 bottom-0 mx-auto mb-4 flex w-fit items-center gap-2 rounded-full bg-primary px-5 py-3",
            "font-bold text-white shadow-xl shadow-black/40 transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white",
          )}
        >
          <SoundOutlined aria-hidden /> Tap to hear your teacher
        </button>
      ) : null}
    </div>
  );
}
