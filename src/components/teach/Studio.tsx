"use client";

import { AudioMutedOutlined, AudioOutlined, DesktopOutlined, DeleteOutlined, VideoCameraOutlined } from "@ant-design/icons";
import { App, Button, Input, InputNumber, Popconfirm, Radio, Switch } from "antd";
import { Room, RoomEvent, Track, type LocalParticipant, type RemoteParticipant, type RemoteTrack } from "livekit-client";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ClassEvent, PollResult, TeachState } from "@/lib/api/teach";
import { messageOf, useTeach } from "./TeachGate";

const SYNC_MS = 10_000;

export function Studio({ sessionId }: { sessionId: string }) {
  const { api } = useTeach();
  const { message } = App.useApp();
  const router = useRouter();
  const [state, setState] = useState<TeachState | null>(null);
  const [error, setError] = useState("");
  const [room, setRoom] = useState<Room | null>(null);
  const [starting, setStarting] = useState(false);
  const [reconnecting, setReconnecting] = useState(false);
  const roomRef = useRef<Room | null>(null);

  const sync = useCallback(async () => {
    try {
      setState(await api.state(sessionId));
      setError("");
    } catch (e) {
      setError(messageOf(e));
    }
  }, [api, sessionId]);

  useEffect(() => {
     
    void sync();
    const t = setInterval(() => void sync(), SYNC_MS);
    return () => clearInterval(t);
  }, [sync]);

  useEffect(
    () => () => {
      void roomRef.current?.disconnect();
    },
    [],
  );

  const start = async () => {
    setStarting(true);
    const r = new Room({ adaptiveStream: true, dynacast: true });
    const audio = new Map<string, HTMLMediaElement>();
    r.on(RoomEvent.TrackSubscribed, (track: RemoteTrack) => {
      // Only students with permission publish, and only audio.
      if (track.kind === Track.Kind.Audio && track.sid) audio.set(track.sid, track.attach());
    })
      .on(RoomEvent.TrackUnsubscribed, (track: RemoteTrack) => {
        track.detach();
        if (track.sid) audio.delete(track.sid);
      })
      .on(RoomEvent.Reconnecting, () => setReconnecting(true))
      .on(RoomEvent.Reconnected, () => {
        setReconnecting(false);
        void sync();
      })
      .on(RoomEvent.Disconnected, () => {
        roomRef.current = null;
        setRoom(null);
        setReconnecting(false);
        void sync();
      })
      .on(RoomEvent.DataReceived, (payload: Uint8Array, from?: RemoteParticipant, _k?: unknown, topic?: string) => {
        if (from || topic !== "class") return;
        const e = JSON.parse(new TextDecoder().decode(payload)) as ClassEvent;
        setState((s) => s && applyEvent(s, e));
        if (e.type === "hand" && e.status === "raised") void message.info(`${e.name} raised a hand`);
      });
    try {
      const { connection } = await api.start(sessionId);
      await r.connect(connection.url, connection.token);
      roomRef.current = r;
      setRoom(r);
      void sync();
      await r.localParticipant
        .enableCameraAndMicrophone()
        .catch(() => message.warning("Camera or microphone is blocked. Allow it in the browser, then use the buttons below the video."));
    } catch (e) {
      void r.disconnect();
      void message.error(messageOf(e));
    } finally {
      setStarting(false);
    }
  };

  const end = async () => {
    try {
      await api.end(sessionId);
      router.push("/teach");
    } catch (e) {
      void message.error(messageOf(e));
    }
  };

  if (!state) return <p className="p-10 text-center text-muted">{error || "Opening studio…"}</p>;
  if (state.phase === "ended") {
    return (
      <div className="p-16 text-center">
        <h1 className="font-display text-2xl font-bold">This class has ended</h1>
        <p className="mt-2 text-muted">{state.attended} students attended.</p>
        <Button type="primary" className="mt-6" onClick={() => router.push("/teach")}>
          Back to my classes
        </Button>
      </div>
    );
  }
  if (!room) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <h1 className="font-display text-3xl font-extrabold">{state.title}</h1>
        <p className="mt-3 text-muted">
          {state.phase === "live"
            ? "This class is live but you are not connected. Rejoin to continue."
            : "Students can join as soon as you start. Your camera and microphone will turn on."}
        </p>
        <Button type="primary" size="large" className="mt-8" loading={starting} onClick={() => void start()}>
          {state.phase === "live" ? "Rejoin class" : "Start class"}
        </Button>
      </div>
    );
  }
  return (
    <main className="grid flex-1 gap-4 p-4 lg:grid-cols-[1fr_380px]">
      <section>
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <span className="rounded-md bg-red-600 px-2 py-0.5 text-xs font-bold text-white">LIVE</span>
          <h1 className="font-display text-xl font-bold">{state.title}</h1>
          {reconnecting ? <span className="text-sm font-bold text-red-600">Reconnecting…</span> : null}
          <Popconfirm title="End the class for everyone?" description="Students will be sent out and it cannot be restarted." okText="End class" onConfirm={() => void end()}>
            <Button danger type="primary" className="ml-auto">
              End class
            </Button>
          </Popconfirm>
        </div>
        <Stage room={room} />
        <Students room={room} sessionId={sessionId} state={state} />
      </section>
      <aside className="flex flex-col gap-4">
        <Hands sessionId={sessionId} state={state} setState={setState} />
        <PollBox sessionId={sessionId} state={state} sync={sync} />
        <ChatBox sessionId={sessionId} state={state} setState={setState} />
      </aside>
    </main>
  );
}

function applyEvent(s: TeachState, e: ClassEvent): TeachState {
  switch (e.type) {
    case "chat":
      return s.messages.some((m) => m.id === e.message.id) ? s : { ...s, messages: [...s.messages.slice(-199), e.message] };
    case "chat_deleted":
      return { ...s, messages: s.messages.filter((m) => m.id !== e.messageId) };
    case "hand": {
      const rest = s.hands.filter((h) => h.userId !== e.userId);
      return { ...s, hands: e.status === "lowered" ? rest : [...rest, { userId: e.userId, name: e.name, status: e.status }] };
    }
    case "settings":
      return { ...s, chatEnabled: e.chatEnabled };
    default:
      return s;
  }
}

/** Re-renders on the room events that change who is here or what is published. */
function useRoomRefresh(room: Room) {
  const [, bump] = useState(0);
  useEffect(() => {
    const refresh = () => bump((n) => n + 1);
    const events = [
      RoomEvent.ParticipantConnected,
      RoomEvent.ParticipantDisconnected,
      RoomEvent.LocalTrackPublished,
      RoomEvent.LocalTrackUnpublished,
      RoomEvent.TrackMuted,
      RoomEvent.TrackUnmuted,
      RoomEvent.TrackPublished,
      RoomEvent.TrackUnpublished,
    ] as const;
    events.forEach((e) => room.on(e, refresh));
    return () => {
      events.forEach((e) => room.off(e, refresh));
    };
  }, [room]);
}

function LocalVideo({ me, source, className }: { me: LocalParticipant; source: Track.Source; className: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const track = me.getTrackPublication(source)?.videoTrack;
  useEffect(() => {
    const el = ref.current;
    if (!el || !track) return;
    track.attach(el);
    return () => {
      track.detach(el);
    };
  }, [track]);
  return <video ref={ref} muted playsInline autoPlay className={className} />;
}

function Stage({ room }: { room: Room }) {
  useRoomRefresh(room);
  const { message } = App.useApp();
  const me = room.localParticipant;
  const { isCameraEnabled: cam, isMicrophoneEnabled: mic, isScreenShareEnabled: screen } = me;

  const toggle = async (job: () => Promise<unknown>, blocked: string) => {
    try {
      await job();
    } catch (e) {
      // Closing the browser's "choose a screen" window is not an error.
      if ((e as Error).name !== "NotAllowedError" || blocked !== "screen") void message.error(`Could not use your ${blocked}. Check the browser permission.`);
    }
  };

  return (
    <>
      <div className="relative aspect-video overflow-hidden rounded-2xl bg-neutral-900">
        {screen ? <LocalVideo me={me} source={Track.Source.ScreenShare} className="h-full w-full object-contain" /> : null}
        {cam ? (
          <LocalVideo
            me={me}
            source={Track.Source.Camera}
            className={screen ? "absolute bottom-3 right-3 w-1/5 rounded-lg border-2 border-white/70" : "h-full w-full object-contain"}
          />
        ) : null}
        {!cam && !screen ? <p className="absolute inset-0 grid place-items-center text-neutral-400">Students cannot see you. Turn on the camera or share your screen.</p> : null}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="large" type={mic ? "default" : "primary"} danger={!mic} icon={mic ? <AudioOutlined /> : <AudioMutedOutlined />} onClick={() => void toggle(() => me.setMicrophoneEnabled(!mic), "microphone")}>
          {mic ? "Mute" : "Unmute"}
        </Button>
        <Button size="large" icon={<VideoCameraOutlined />} onClick={() => void toggle(() => me.setCameraEnabled(!cam), "camera")}>
          {cam ? "Camera off" : "Camera on"}
        </Button>
        <Button size="large" type={screen ? "primary" : "default"} icon={<DesktopOutlined />} onClick={() => void toggle(() => me.setScreenShareEnabled(!screen, { audio: true }), "screen")}>
          {screen ? "Stop sharing" : "Share screen"}
        </Button>
      </div>
    </>
  );
}

function Panel({ title, extra, children }: { title: string; extra?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-border-soft bg-card p-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h2 className="font-display font-bold">{title}</h2>
        {extra}
      </div>
      {children}
    </section>
  );
}

function Students({ room, sessionId, state }: { room: Room; sessionId: string; state: TeachState }) {
  useRoomRefresh(room);
  const { api } = useTeach();
  const { message } = App.useApp();
  const students = [...room.remoteParticipants.values()];
  return (
    <div className="mt-4">
      <Panel title={`Students here (${students.length})`} extra={<span className="text-xs text-muted">{state.attended} joined so far</span>}>
        {students.length === 0 ? <p className="text-sm text-muted">Waiting for students to join.</p> : null}
        <ul className="flex flex-wrap gap-2">
          {students.map((p) => (
            <li key={p.identity} className="flex items-center gap-2 rounded-full bg-surface-subtle py-1 pl-3 pr-1 text-sm font-semibold">
              {p.isMicrophoneEnabled ? <AudioOutlined className="text-green-600" /> : null}
              {p.name}
              <Popconfirm
                title={`Remove ${p.name}?`}
                description="They will not be able to rejoin this class."
                okText="Remove"
                onConfirm={() => api.remove(sessionId, p.identity).catch((e: unknown) => void message.error(messageOf(e)))}
              >
                <Button type="text" size="small" shape="circle" aria-label={`Remove ${p.name}`} icon={<DeleteOutlined />} />
              </Popconfirm>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}

type SetState = React.Dispatch<React.SetStateAction<TeachState | null>>;

function Hands({ sessionId, state, setState }: { sessionId: string; state: TeachState; setState: SetState }) {
  const { api } = useTeach();
  const { message } = App.useApp();
  const act = async (userId: string, name: string, action: "approve" | "dismiss") => {
    try {
      const { status } = await api.hand(sessionId, userId, action);
      setState((s) => s && applyEvent(s, { type: "hand", userId, name, status }));
    } catch (e) {
      void message.error(messageOf(e));
    }
  };
  return (
    <Panel title={`Raised hands (${state.hands.length})`}>
      {state.hands.length === 0 ? <p className="text-sm text-muted">No hands up right now.</p> : null}
      <ul className="space-y-2">
        {state.hands.map((h) => (
          <li key={h.userId} className="flex items-center gap-2">
            <span className="flex-1 truncate font-semibold">
              {h.status === "speaking" ? "🎙️" : "✋"} {h.name}
            </span>
            {h.status === "raised" ? (
              <>
                <Button size="small" type="primary" onClick={() => void act(h.userId, h.name, "approve")}>
                  Let them speak
                </Button>
                <Button size="small" onClick={() => void act(h.userId, h.name, "dismiss")}>
                  Lower
                </Button>
              </>
            ) : (
              <Button size="small" danger onClick={() => void act(h.userId, h.name, "dismiss")}>
                Turn mic off
              </Button>
            )}
          </li>
        ))}
      </ul>
    </Panel>
  );
}

const LETTERS = ["A", "B", "C", "D", "E", "F"];

function PollBox({ sessionId, state, sync }: { sessionId: string; state: TeachState; sync: () => Promise<void> }) {
  const { api } = useTeach();
  const { message } = App.useApp();
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState(["A", "B", "C", "D"]);
  const [correct, setCorrect] = useState<number | null>(null);
  const [duration, setDuration] = useState(30);
  const [busy, setBusy] = useState(false);
  const [running, setRunning] = useState<{ id: string; endsAt: number } | null>(null);
  const [finishedId, setFinishedId] = useState("");
  const [left, setLeft] = useState(0);
  const [result, setResult] = useState<PollResult | null>(null);

  // Picks up a poll already running, e.g. after the teacher's page was reloaded.
  const serverPoll = state.poll;
  useEffect(() => {
    // `state` can still hold a poll that just finished, until the next sync.
    if (serverPoll && !running && serverPoll.id !== finishedId) {
       
      setRunning({ id: serverPoll.id, endsAt: Date.now() + serverPoll.remainingMs });
    }
  }, [serverPoll, running, finishedId]);

  useEffect(() => {
    if (!running) return;
    let cancelled = false;
    const tick = setInterval(() => setLeft(Math.max(0, Math.ceil((running.endsAt - Date.now()) / 1000))), 250);
    const counter = setInterval(() => void sync(), 2500);
    const finish = setTimeout(
      () => {
        api.pollResult(sessionId, running.id).then(
          (r) => {
            if (cancelled) return;
            setResult(r);
            setFinishedId(running.id);
            setRunning(null);
            void sync();
          },
          () => {
            if (cancelled) return;
            setFinishedId(running.id);
            setRunning(null);
          },
        );
      },
      Math.max(0, running.endsAt - Date.now()) + 2000,
    );
    return () => {
      cancelled = true;
      clearInterval(tick);
      clearInterval(counter);
      clearTimeout(finish);
    };
  }, [running, api, sessionId, sync]);

  const launch = async () => {
    if (correct === null) return;
    setBusy(true);
    try {
      const { poll } = await api.startPoll(sessionId, { question, options, correctIndex: correct, durationSec: duration });
      setResult(null);
      setRunning({ id: poll.id, endsAt: Date.now() + poll.remainingMs });
      setQuestion("");
      setCorrect(null);
    } catch (e) {
      void message.error(messageOf(e));
    } finally {
      setBusy(false);
    }
  };

  if (running) {
    return (
      <Panel title="Poll is running" extra={<span className="font-bold text-primary">{left}s</span>}>
        <p className="text-sm text-muted">{state.poll?.id === running.id ? state.poll.answers : 0} answers so far</p>
        <Button
          className="mt-3"
          disabled={left === 0}
          onClick={() =>
            api.closePoll(sessionId, running.id).then(
              () => setRunning({ ...running, endsAt: Date.now() }),
              (e: unknown) => void message.error(messageOf(e)),
            )
          }
        >
          Close now
        </Button>
      </Panel>
    );
  }
  if (result) {
    const total = Math.max(1, result.counts.reduce((a, b) => a + b, 0));
    return (
      <Panel
        title="Poll result"
        extra={
          <Button size="small" type="primary" onClick={() => setResult(null)}>
            New poll
          </Button>
        }
      >
        <ul className="space-y-1 text-sm">
          {result.options.map((o, i) => (
            <li key={i} className={`relative overflow-hidden rounded-lg border px-3 py-1.5 ${i === result.correctIndex ? "border-green-600 font-bold" : "border-border-soft"}`}>
              <span className="absolute inset-y-0 left-0 bg-primary/15" style={{ width: `${((result.counts[i] ?? 0) / total) * 100}%` }} />
              <span className="relative flex justify-between">
                <span>
                  {o} {i === result.correctIndex ? "✓" : ""}
                </span>
                <span>{result.counts[i]}</span>
              </span>
            </li>
          ))}
        </ul>
        {result.fastest.length ? (
          <p className="mt-3 text-sm">
            <strong>Fastest:</strong> {result.fastest.map((f) => `${f.name} (${(f.timeMs / 1000).toFixed(1)}s)`).join(", ")}
          </p>
        ) : null}
      </Panel>
    );
  }
  return (
    <Panel title="Ask a poll">
      <Input value={question} maxLength={500} placeholder="Question (leave empty if it is on your screen)" onChange={(e) => setQuestion(e.target.value)} />
      <p className="mb-1 mt-3 text-xs text-muted">Options. Select the correct one.</p>
      <Radio.Group className="w-full" value={correct} onChange={(e) => setCorrect(e.target.value as number)}>
        {options.map((o, i) => (
          <div key={i} className="mb-1.5 flex items-center gap-1">
            <Radio value={i} aria-label={`Option ${LETTERS[i]} is correct`} />
            <Input size="small" value={o} maxLength={200} aria-label={`Option ${LETTERS[i]}`} onChange={(e) => setOptions(options.map((x, j) => (j === i ? e.target.value : x)))} />
          </div>
        ))}
      </Radio.Group>
      <div className="mt-2 flex items-center gap-2">
        <InputNumber size="small" min={10} max={300} value={duration} aria-label="Seconds" onChange={(v) => setDuration(v ?? 30)} />
        <span className="text-sm text-muted">seconds</span>
        <Button type="primary" className="ml-auto" loading={busy} disabled={correct === null || options.some((o) => !o.trim())} onClick={() => void launch()}>
          Start poll
        </Button>
      </div>
    </Panel>
  );
}

function ChatBox({ sessionId, state, setState }: { sessionId: string; state: TeachState; setState: SetState }) {
  const { api } = useTeach();
  const { message } = App.useApp();
  const [text, setText] = useState("");
  const list = useRef<HTMLUListElement>(null);
  const count = state.messages.length;
  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight });
  }, [count]);

  const run = async (job: () => Promise<unknown>) => {
    try {
      await job();
    } catch (e) {
      void message.error(messageOf(e));
    }
  };
  const send = () =>
    run(async () => {
      const value = text.trim();
      if (!value) return;
      const { message: sent } = await api.message(sessionId, value);
      setText("");
      setState((s) => s && applyEvent(s, { type: "chat", message: sent }));
    });

  return (
    <Panel
      title="Chat"
      extra={
        <label className="flex items-center gap-2 text-xs text-muted">
          Students can chat
          <Switch
            size="small"
            checked={state.chatEnabled}
            onChange={(on) =>
              void run(async () => {
                await api.settings(sessionId, on);
                setState((s) => s && { ...s, chatEnabled: on });
              })
            }
          />
        </label>
      }
    >
      <ul ref={list} className="h-64 space-y-2 overflow-y-auto text-sm">
        {state.messages.map((m) => (
          <li key={m.id} className="group flex items-start gap-2">
            <p className="min-w-0 flex-1 break-words">
              <strong className={m.role === "teacher" ? "text-primary" : ""}>{m.name}:</strong> {m.text}
            </p>
            <Button
              type="text"
              size="small"
              aria-label={`Delete message from ${m.name}`}
              icon={<DeleteOutlined />}
              onClick={() =>
                void run(async () => {
                  await api.deleteMessage(sessionId, m.id);
                  setState((s) => s && applyEvent(s, { type: "chat_deleted", messageId: m.id }));
                })
              }
            />
          </li>
        ))}
      </ul>
      <Input.Search className="mt-2" value={text} maxLength={300} placeholder="Reply to the class" enterButton="Send" onChange={(e) => setText(e.target.value)} onSearch={() => void send()} />
    </Panel>
  );
}
