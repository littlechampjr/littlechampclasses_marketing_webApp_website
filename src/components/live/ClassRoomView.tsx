"use client";

import {
  AudioMutedOutlined,
  AudioOutlined,
  CompressOutlined,
  ExpandOutlined,
  LeftOutlined,
  LogoutOutlined,
  MessageOutlined,
  TeamOutlined,
  TrophyOutlined,
} from "@ant-design/icons";
import { App } from "antd";
import { ConnectionState } from "livekit-client";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import type { LiveApi, LiveJoinResponse } from "@/lib/api/live";
import { cn } from "@/lib/cn";
import { HandIcon, LeafIcon } from "./icons";
import { ChatPanel, LeaderboardPanel, PeoplePanel, PollCard, ResultCard } from "./Panels";
import { RoomAudio, Stage, useDataSaver } from "./Stage";
import { useLearnerClassroom, type ClassroomExit } from "./useLearnerClassroom";

type Tab = "chat" | "people" | "board";

export function ClassRoomView({
  api,
  join,
  myId,
  myName,
  onExit,
  onLeave,
}: {
  api: LiveApi;
  join: LiveJoinResponse & { connection: { url: string; token: string } };
  myId: string;
  myName: string;
  onExit: (exit: ClassroomExit) => void;
  onLeave: () => void;
}) {
  const sessionId = join.session.id;
  const cls = useLearnerClassroom({ api, sessionId, myId, myName, connection: join.connection, onExit });
  const { modal } = App.useApp();
  const rootRef = useRef<HTMLDivElement>(null);
  const [tab, setTab] = useState<Tab>("chat");
  const [seen, setSeen] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [dataSaver, setDataSaver] = useState(false);

  const count = cls.messages.length;
  // While the chat is open, everything in it counts as read.
  if (tab === "chat" && seen !== count) setSeen(count);
  const unread = tab === "chat" ? 0 : Math.max(0, count - seen);

  useEffect(() => {
    const onChange = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  useEffect(() => {
    document.title = `${join.session.title} · Live class`;
  }, [join.session.title]);

  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void rootRef.current?.requestFullscreen?.().catch(() => undefined);
  }, []);

  const askLeave = useCallback(() => {
    modal.confirm({
      title: "Leave the class?",
      content: "You can join again while the class is live.",
      okText: "Leave",
      okButtonProps: { danger: true },
      cancelText: "Stay",
      centered: true,
      onOk: onLeave,
    });
  }, [modal, onLeave]);

  if (!cls.room) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-[#0d1430] p-6 text-center text-white">
        <span className="h-12 w-12 animate-spin rounded-full border-4 border-white/15 border-t-primary" aria-hidden />
        <p className="font-display text-lg font-bold">Joining {join.session.title}…</p>
      </div>
    );
  }
  return (
    <ConnectedRoom
      cls={cls}
      api={api}
      join={join}
      myId={myId}
      rootRef={rootRef}
      tab={tab}
      setTab={setTab}
      unread={unread}
      fullscreen={fullscreen}
      toggleFullscreen={toggleFullscreen}
      dataSaver={dataSaver}
      setDataSaver={setDataSaver}
      askLeave={askLeave}
    />
  );
}

type Cls = ReturnType<typeof useLearnerClassroom>;

function ConnectedRoom({
  cls,
  api,
  join,
  myId,
  rootRef,
  tab,
  setTab,
  unread,
  fullscreen,
  toggleFullscreen,
  dataSaver,
  setDataSaver,
  askLeave,
}: {
  cls: Cls;
  api: LiveApi;
  join: LiveJoinResponse;
  myId: string;
  rootRef: React.RefObject<HTMLDivElement | null>;
  tab: Tab;
  setTab: (t: Tab) => void;
  unread: number;
  fullscreen: boolean;
  toggleFullscreen: () => void;
  dataSaver: boolean;
  setDataSaver: (on: boolean) => void;
  askLeave: () => void;
}) {
  const room = cls.room!;
  useDataSaver(room, dataSaver);
  const weak = cls.connState === ConnectionState.Reconnecting || cls.connState === ConnectionState.SignalReconnecting;
  const handUp = cls.myHand !== "lowered";
  const peopleCount = room.remoteParticipants.size + 1;
  // iPhones cannot put a page in full screen.
  const canFullscreen = typeof document !== "undefined" && document.fullscreenEnabled;

  const quiz = cls.poll ? (
    <PollCard key={cls.poll.id} poll={cls.poll} onAnswer={(i) => void cls.answer(i)} />
  ) : cls.result ? (
    <ResultCard
      key={cls.result.pollId}
      result={cls.result}
      myId={myId}
      onClose={cls.closeResult}
      onLeaderboard={() => {
        cls.closeResult();
        setTab("board");
      }}
    />
  ) : null;

  return (
    <div ref={rootRef} className="flex h-dvh flex-col overflow-hidden bg-[#0d1430] text-white">
      <RoomAudio room={room} />
      <header className="flex h-14 shrink-0 items-center gap-2 border-b border-white/10 px-2 sm:px-4">
        <button
          type="button"
          onClick={askLeave}
          aria-label="Leave class"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full text-white/80 transition hover:bg-white/10 hover:text-white"
        >
          <LeftOutlined />
        </button>
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-base font-extrabold leading-tight sm:text-lg">{join.session.title}</p>
          <p className="truncate text-xs text-white/55">
            {join.session.subject}
            {join.session.teacherName ? ` · with ${join.session.teacherName}` : ""}
          </p>
        </div>
        <span className="hidden items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold sm:inline-flex">
          <TeamOutlined aria-hidden /> {peopleCount} in class
        </span>
        <button
          type="button"
          onClick={askLeave}
          className="ml-1 hidden h-9 items-center gap-2 rounded-full bg-red-600 px-4 text-sm font-bold transition hover:bg-red-500 sm:inline-flex"
        >
          <LogoutOutlined aria-hidden /> Leave
        </button>
      </header>

      <div className="flex min-h-0 flex-1 flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-4 lg:p-4">
        <section aria-label="Class video" className="shrink-0 lg:flex lg:min-h-0 lg:flex-col lg:justify-center">
          <div className="mx-auto w-full lg:max-w-[calc((100dvh-12rem)*16/9)]">
            <Stage room={room} weakNetwork={weak} canPlayAudio={cls.canPlayAudio} onStartAudio={cls.startAudio} />
            {cls.speaking ? (
              <div className="flex items-center gap-3 bg-emerald-600 px-4 py-2.5 sm:mt-3 sm:rounded-2xl" role="status">
                <AudioOutlined aria-hidden />
                <p className="flex-1 text-sm font-bold">
                  {cls.micOn ? "Everyone can hear you!" : "Your mic is muted"}
                </p>
                <button
                  type="button"
                  onClick={() => void cls.toggleHand()}
                  className="rounded-full bg-white px-3 py-1 text-sm font-bold text-emerald-700 transition hover:bg-emerald-50"
                >
                  I&apos;m done
                </button>
              </div>
            ) : null}
            <div className="flex items-center justify-center gap-2 border-b border-white/10 px-3 py-3 sm:gap-3 lg:border-0">
              {cls.speaking ? null : (
                <ControlButton
                  label={handUp ? "Lower hand" : "Raise hand"}
                  pressed={handUp}
                  busy={cls.handBusy}
                  wide
                  onClick={() => void cls.toggleHand()}
                  tone={handUp ? "amber" : "primary"}
                >
                  <HandIcon className="h-5 w-5" />
                  <span>{handUp ? "Lower hand" : "Raise hand"}</span>
                </ControlButton>
              )}
              {cls.speaking ? (
                <ControlButton label={cls.micOn ? "Mute microphone" : "Unmute microphone"} pressed={cls.micOn} onClick={() => void cls.toggleMute()}>
                  {cls.micOn ? <AudioOutlined /> : <AudioMutedOutlined />}
                </ControlButton>
              ) : null}
              <ControlButton
                label={dataSaver ? "Turn off data saver" : "Turn on data saver"}
                pressed={dataSaver}
                onClick={() => {
                  setDataSaver(!dataSaver);
                  cls.setNotice(dataSaver ? "Best video quality" : "Data saver on: the video uses less internet");
                }}
              >
                <LeafIcon className="h-5 w-5" />
              </ControlButton>
              {canFullscreen ? (
                <ControlButton label={fullscreen ? "Exit full screen" : "Full screen"} pressed={fullscreen} onClick={toggleFullscreen}>
                  {fullscreen ? <CompressOutlined /> : <ExpandOutlined />}
                </ControlButton>
              ) : null}
              <ControlButton label="Leave class" onClick={askLeave} tone="danger" className="sm:hidden">
                <LogoutOutlined />
              </ControlButton>
            </div>
          </div>
        </section>

        <aside
          aria-label="Class activity"
          className="flex min-h-0 flex-1 flex-col overflow-hidden bg-[#141c3d] lg:rounded-2xl lg:border lg:border-white/10"
        >
          {quiz ? (
            <div className="min-h-0 shrink overflow-y-auto overscroll-contain border-b border-white/10 bg-[#18214a] max-lg:flex-1 lg:max-h-[68%] lg:shrink-0">{quiz}</div>
          ) : null}
          <div className={cn("flex min-h-0 flex-1 flex-col", quiz ? "max-lg:hidden" : undefined)}>
            <div role="tablist" aria-label="Class panels" className="flex shrink-0 border-b border-white/10">
              <TabButton id="chat" tab={tab} setTab={setTab} badge={unread}>
                <MessageOutlined aria-hidden /> Chat
              </TabButton>
              <TabButton id="people" tab={tab} setTab={setTab}>
                <TeamOutlined aria-hidden /> Class ({peopleCount})
              </TabButton>
              <TabButton id="board" tab={tab} setTab={setTab}>
                <TrophyOutlined aria-hidden /> Leaders
              </TabButton>
            </div>
            <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} className="flex min-h-0 flex-1 flex-col">
              {tab === "chat" ? (
                <ChatPanel cls={cls} myId={myId} />
              ) : tab === "people" ? (
                <PeoplePanel room={room} cls={cls} myId={myId} />
              ) : (
                <LeaderboardPanel api={api} sessionId={join.session.id} myId={myId} refreshKey={cls.resultsSeen} />
              )}
            </div>
          </div>
        </aside>
      </div>

      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center px-4 lg:bottom-8">
        {cls.notice || weak ? (
          <p className="max-w-md rounded-2xl border border-white/10 bg-black/85 px-4 py-2.5 text-center text-sm font-bold text-white shadow-2xl">
            {weak ? "Reconnecting… hold on" : cls.notice}
          </p>
        ) : null}
      </div>
    </div>
  );
}

function TabButton({
  id,
  tab,
  setTab,
  badge = 0,
  children,
}: {
  id: Tab;
  tab: Tab;
  setTab: (t: Tab) => void;
  badge?: number;
  children: ReactNode;
}) {
  const on = tab === id;
  return (
    <button
      type="button"
      role="tab"
      id={`tab-${id}`}
      aria-selected={on}
      aria-controls={`panel-${id}`}
      onClick={() => setTab(id)}
      className={cn(
        "relative flex flex-1 items-center justify-center gap-1.5 border-b-[3px] px-2 py-3 text-sm font-bold transition",
        on ? "border-primary text-white" : "border-transparent text-white/55 hover:text-white/85",
      )}
    >
      {children}
      {badge > 0 ? (
        <span className="ml-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[0.7rem] text-white">
          {badge > 9 ? "9+" : badge}
          <span className="sr-only"> new messages</span>
        </span>
      ) : null}
    </button>
  );
}

function ControlButton({
  label,
  pressed,
  busy = false,
  wide = false,
  tone = "neutral",
  className,
  onClick,
  children,
}: {
  label: string;
  pressed?: boolean;
  busy?: boolean;
  wide?: boolean;
  tone?: "neutral" | "primary" | "amber" | "danger";
  className?: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={wide ? undefined : label}
      title={label}
      aria-pressed={pressed}
      disabled={busy}
      onClick={onClick}
      className={cn(
        "inline-flex h-12 items-center justify-center gap-2 rounded-full text-lg font-bold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:opacity-60",
        wide ? "px-5 text-[0.95rem]" : "w-12",
        tone === "primary" && "bg-primary text-white hover:brightness-110",
        tone === "amber" && "bg-amber-400 text-amber-950 hover:bg-amber-300",
        tone === "danger" && "bg-red-600 text-white hover:bg-red-500",
        tone === "neutral" && (pressed ? "bg-white text-[#0d1430]" : "bg-white/10 text-white hover:bg-white/20"),
        className,
      )}
    >
      {children}
    </button>
  );
}
