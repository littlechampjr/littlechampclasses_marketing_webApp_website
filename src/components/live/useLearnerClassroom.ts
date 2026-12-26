"use client";

import {
  ConnectionState,
  DisconnectReason,
  Room,
  RoomEvent,
  type Participant,
  type RemoteParticipant,
} from "livekit-client";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  LIVE_DATA_TOPIC,
  type HandStatus,
  type LiveApi,
  type LiveChatMessage,
  type LiveClassEvent,
  type LiveClassState,
  type LiveHand,
  type LivePoll,
  type LivePollResult,
} from "@/lib/api/live";
import { ApiError } from "@/lib/api/types";

/** The server keeps taking answers briefly after the timer, so results are ready a bit later. */
const RESULT_DELAY_MS = 2000;
/** Attendance counts gaps of up to 90 s between beats; 20 s keeps it accurate on weak networks. */
export const HEARTBEAT_MS = 20_000;
const NOTICE_MS = 4500;
const MAX_MESSAGES = 200;

export type ActivePoll = LivePoll & {
  /** Local clock deadline, from the server's relative `remainingMs`. */
  deadline: number;
  chosen: number | null;
  locked: boolean;
};

export type ClassroomExit = { kind: "ended" } | { kind: "dropped"; reason?: DisconnectReason };

export function isTeacherParticipant(p: Participant): boolean {
  if (p.identity.startsWith("teacher_")) return true;
  try {
    return (JSON.parse(p.metadata ?? "{}") as { role?: string }).role === "teacher";
  } catch {
    return false;
  }
}

export const errorText = (e: unknown) =>
  e instanceof Error && e.message ? e.message : "Something went wrong. Please try again.";

/**
 * One learner in one live class: the LiveKit room for audio/video plus the class state.
 * The API snapshot (`/state`) is the source of truth and is read again after every reconnect;
 * server events on the data channel keep it current in between.
 */
export function useLearnerClassroom({
  api,
  sessionId,
  myId,
  myName,
  connection,
  onExit,
}: {
  api: LiveApi;
  sessionId: string;
  myId: string;
  myName: string;
  connection: { url: string; token: string };
  onExit: (exit: ClassroomExit) => void;
}) {
  /** Set once connected. A new Room per connection, so React's double-run of effects is harmless. */
  const [room, setRoom] = useState<Room | null>(null);
  const [connState, setConnState] = useState<ConnectionState>(ConnectionState.Connecting);
  const [, setTick] = useState(0);
  const bump = useCallback(() => setTick((n) => n + 1), []);
  const [messages, setMessages] = useState<LiveChatMessage[]>([]);
  const [hands, setHands] = useState<LiveHand[]>([]);
  const [chatEnabled, setChatEnabled] = useState(true);
  const [poll, setPoll] = useState<ActivePoll | null>(null);
  const [result, setResult] = useState<LivePollResult | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [handBusy, setHandBusy] = useState(false);
  const [canPlayAudio, setCanPlayAudio] = useState(true);
  const [canPublish, setCanPublish] = useState(false);
  const [micOn, setMicOn] = useState(false);
  const [resultsSeen, setResultsSeen] = useState(0);
  const onExitRef = useRef(onExit);
  useEffect(() => {
    onExitRef.current = onExit;
  }, [onExit]);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), NOTICE_MS);
    return () => clearTimeout(t);
  }, [notice]);

  const applyHand = useCallback((h: LiveHand) => {
    setHands((all) => {
      const rest = all.filter((x) => x.userId !== h.userId);
      return h.status === "lowered" ? rest : [...rest, h];
    });
  }, []);

  const loadState = useCallback(async () => {
    try {
      const s: LiveClassState = await api.state(sessionId);
      // Messages that arrived as events while this was loading must survive.
      setMessages((now) => [...s.messages, ...now.filter((m) => !s.messages.some((x) => x.id === m.id))].slice(-MAX_MESSAGES));
      setHands(s.hands);
      setChatEnabled(s.chatEnabled);
      if (s.poll) {
        const { answered, ...p } = s.poll;
        setPoll((now) => (now?.id === p.id ? now : { ...p, deadline: Date.now() + p.remainingMs, chosen: null, locked: answered }));
      }
      if (s.phase === "ended") onExitRef.current({ kind: "ended" });
    } catch {
      setNotice("Some class updates could not load. They will catch up shortly.");
    }
  }, [api, sessionId]);

  // Connect once per token; the parent remounts this hook for a new token.
  useEffect(() => {
    let left = false;
    const room = new Room({ adaptiveStream: true, dynacast: true });
    const onData = (payload: Uint8Array, from?: RemoteParticipant, _kind?: unknown, topic?: string) => {
      // Class events only ever come from our server, which has no participant identity.
      if (from || topic !== LIVE_DATA_TOPIC) return;
      let e: LiveClassEvent;
      try {
        e = JSON.parse(new TextDecoder().decode(payload)) as LiveClassEvent;
      } catch {
        return;
      }
      switch (e.type) {
        case "chat":
          setMessages((all) => (all.some((m) => m.id === e.message.id) ? all : [...all.slice(-(MAX_MESSAGES - 1)), e.message]));
          break;
        case "chat_deleted":
          setMessages((all) => all.filter((m) => m.id !== e.messageId));
          break;
        case "hand":
          applyHand({ userId: e.userId, name: e.name, status: e.status });
          if (e.userId === myId && e.status === "lowered") setNotice("Your hand is down");
          break;
        case "settings":
          setChatEnabled(e.chatEnabled);
          setNotice(e.chatEnabled ? "Chat is open again" : "Your teacher has paused the chat");
          break;
        case "poll_started":
          if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate?.(60);
          setResult(null);
          setPoll({ ...e.poll, deadline: Date.now() + e.poll.remainingMs, chosen: null, locked: false });
          break;
        case "poll_closed":
          setPoll((p) => (p?.id === e.pollId ? { ...p, deadline: Math.min(p.deadline, Date.now()), locked: true } : p));
          break;
        case "ended":
          left = true;
          onExitRef.current({ kind: "ended" });
          void room.disconnect();
          break;
      }
    };
    const onPermissions = (_prev: unknown, p: Participant) => {
      if (p === room.localParticipant) setCanPublish(Boolean(room.localParticipant.permissions?.canPublish));
    };
    const onConnState = (s: ConnectionState) => setConnState(s);
    const onReconnected = () => void loadState();
    const onAudio = () => setCanPlayAudio(room.canPlaybackAudio);
    const onDisconnected = (reason?: DisconnectReason) => {
      if (left) return;
      left = true;
      onExitRef.current(reason === DisconnectReason.ROOM_DELETED ? { kind: "ended" } : { kind: "dropped", reason });
    };

    room
      .on(RoomEvent.DataReceived, onData)
      .on(RoomEvent.ParticipantPermissionsChanged, onPermissions)
      .on(RoomEvent.ConnectionStateChanged, onConnState)
      .on(RoomEvent.Reconnected, onReconnected)
      .on(RoomEvent.AudioPlaybackStatusChanged, onAudio)
      .on(RoomEvent.Disconnected, onDisconnected);
    const refreshers = [
      RoomEvent.ParticipantConnected,
      RoomEvent.ParticipantDisconnected,
      RoomEvent.TrackSubscribed,
      RoomEvent.TrackUnsubscribed,
      RoomEvent.TrackMuted,
      RoomEvent.TrackUnmuted,
      RoomEvent.TrackPublished,
      RoomEvent.TrackUnpublished,
      RoomEvent.LocalTrackPublished,
      RoomEvent.LocalTrackUnpublished,
      RoomEvent.ActiveSpeakersChanged,
      RoomEvent.ParticipantMetadataChanged,
    ] as const;
    refreshers.forEach((ev) => room.on(ev, bump));

    room
      .connect(connection.url, connection.token, { autoSubscribe: true })
      .then(() => {
        if (left) return;
        setRoom(room);
        setCanPublish(Boolean(room.localParticipant.permissions?.canPublish));
        setCanPlayAudio(room.canPlaybackAudio);
        void loadState();
      })
      .catch(() => {
        if (left) return;
        left = true;
        onExitRef.current({ kind: "dropped" });
      });

    return () => {
      left = true;
      room.removeAllListeners();
      void room.disconnect();
    };
  }, [connection.url, connection.token, loadState, applyHand, bump, myId]);

  // Attendance: a beat every 20 s while in the room, plus one on the way out.
  useEffect(() => {
    const beat = (keepalive = false) =>
      api.heartbeat(sessionId, keepalive).then(
        (r) => {
          if (r.phase === "ended") onExitRef.current({ kind: "ended" });
        },
        () => undefined,
      );
    const t = setInterval(() => void beat(), HEARTBEAT_MS);
    return () => {
      clearInterval(t);
      void beat(true);
    };
  }, [api, sessionId]);

  // When the timer runs out, swap the question for its result.
  const pollId = poll?.id;
  const deadline = poll?.deadline;
  useEffect(() => {
    if (!pollId || deadline === undefined) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;
    const show = async (triesLeft: number) => {
      try {
        const r = await api.pollResult(sessionId, pollId);
        if (cancelled) return;
        setResult(r);
        setResultsSeen((n) => n + 1);
        setPoll((p) => (p?.id === pollId ? null : p));
      } catch {
        if (cancelled) return;
        if (triesLeft > 0) timer = setTimeout(() => void show(triesLeft - 1), 1500);
        else setPoll((p) => (p?.id === pollId ? null : p));
      }
    };
    timer = setTimeout(() => void show(3), Math.max(0, deadline - Date.now()) + RESULT_DELAY_MS);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [pollId, deadline, api, sessionId]);

  const answer = useCallback(
    async (optionIndex: number) => {
      if (!pollId) return;
      setPoll((p) => (p ? { ...p, chosen: optionIndex, locked: true } : p));
      try {
        await api.answer(sessionId, pollId, optionIndex);
      } catch (e) {
        setNotice(errorText(e));
        // Allow another try only when the answer never reached the server.
        if (!(e instanceof ApiError)) setPoll((p) => (p?.id === pollId ? { ...p, locked: false } : p));
      }
    },
    [api, sessionId, pollId],
  );

  /** Throws with the server's reason (chat paused, links, phone numbers) for the composer to show. */
  const send = useCallback(
    async (text: string) => {
      const { message } = await api.message(sessionId, text);
      setMessages((all) => (all.some((m) => m.id === message.id) ? all : [...all.slice(-(MAX_MESSAGES - 1)), message]));
    },
    [api, sessionId],
  );

  const myHand: HandStatus = hands.find((h) => h.userId === myId)?.status ?? "lowered";

  const toggleHand = useCallback(async () => {
    if (handBusy) return;
    const raise = myHand === "lowered";
    if (raise) {
      // Ask for the microphone now, while it is clear why, not when the teacher says "go ahead".
      const ok = await ensureMicPermission();
      if (ok !== true) {
        setNotice(ok);
        return;
      }
    }
    setHandBusy(true);
    try {
      const { status } = await api.hand(sessionId, raise);
      applyHand({ userId: myId, name: myName, status });
      if (raise) setNotice("Hand raised! Your teacher will call on you.");
    } catch (e) {
      setNotice(errorText(e));
    } finally {
      setHandBusy(false);
    }
  }, [api, applyHand, handBusy, myHand, myId, myName, sessionId]);

  // The teacher calling on this child turns the mic on; losing the turn always turns it off.
  const speaking = myHand === "speaking" && canPublish;
  const wasSpeaking = useRef(false);
  useEffect(() => {
    if (!room || speaking === wasSpeaking.current) return;
    wasSpeaking.current = speaking;
    room.localParticipant
      .setMicrophoneEnabled(speaking)
      .then(() => {
        setMicOn(speaking);
        setNotice(speaking ? "You can speak now. Your mic is on!" : "Your mic is off");
      })
      .catch(() => {
        setMicOn(false);
        if (speaking) setNotice("Could not turn on the microphone. Check the browser permission.");
      });
  }, [speaking, room]);

  const toggleMute = useCallback(async () => {
    if (!room || !speaking) return;
    try {
      await room.localParticipant.setMicrophoneEnabled(!micOn);
      setMicOn(!micOn);
    } catch {
      setNotice("Could not change the microphone");
    }
  }, [room, speaking, micOn]);

  const startAudio = useCallback(() => {
    if (!room) return;
    void room.startAudio().then(() => setCanPlayAudio(room.canPlaybackAudio));
  }, [room]);

  return {
    room,
    connState,
    messages,
    hands,
    chatEnabled,
    poll,
    result,
    resultsSeen,
    closeResult: () => setResult(null),
    notice,
    setNotice,
    answer,
    send,
    myHand,
    handBusy,
    toggleHand,
    speaking,
    micOn,
    toggleMute,
    canPlayAudio,
    startAudio,
  };
}

export type Classroom = ReturnType<typeof useLearnerClassroom>;

/** True when the mic can be used, otherwise a message for the child. */
async function ensureMicPermission(): Promise<true | string> {
  if (!navigator.mediaDevices?.getUserMedia) return "This browser cannot use a microphone. You can still use chat.";
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    stream.getTracks().forEach((t) => t.stop());
    return true;
  } catch (e) {
    const name = (e as DOMException).name;
    if (name === "NotFoundError" || name === "OverconstrainedError") {
      return "No microphone found. Plug one in to speak, or use chat.";
    }
    return "Allow the microphone in your browser to speak in class. You can still use chat.";
  }
}
