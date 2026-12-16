"use client";

import { App, Button, Input, Segmented, Skeleton } from "antd";
import { useCallback, useEffect, useState } from "react";
import type { TeachDoubt } from "@/lib/api/teach";
import { messageOf, useTeach } from "./TeachGate";

const when = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });

/** Questions students asked in the app outside class. */
export function DoubtList() {
  const { api } = useTeach();
  const [answered, setAnswered] = useState(false);
  const [list, setList] = useState<{ answered: boolean; doubts: TeachDoubt[] } | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const { doubts } = await api.doubts(answered);
      setList({ answered, doubts });
      setError("");
    } catch (e) {
      setError(messageOf(e));
    }
  }, [api, answered]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial fetch; state is set after await
    void load();
  }, [load]);

  const doubts = list?.answered === answered ? list.doubts : null;
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-extrabold">Doubts</h1>
        <Segmented
          value={answered ? "Answered" : "Waiting"}
          options={["Waiting", "Answered"]}
          onChange={(v) => setAnswered(v === "Answered")}
        />
      </div>
      {error ? (
        <p role="alert" className="mt-6 text-red-600">
          {error}
        </p>
      ) : null}
      {!doubts && !error ? <Skeleton active className="mt-8" /> : null}
      {doubts?.length === 0 ? (
        <p className="mt-8 text-muted">{answered ? "Answered questions will show here." : "No questions are waiting."}</p>
      ) : null}
      <ul className="mt-6 space-y-4">{doubts?.map((d) => <Doubt key={d.id} d={d} onSaved={load} />)}</ul>
    </main>
  );
}

function Doubt({ d, onSaved }: { d: TeachDoubt; onSaved: () => Promise<void> }) {
  const { api } = useTeach();
  const { message } = App.useApp();
  const [text, setText] = useState(d.answer);
  const [busy, setBusy] = useState(false);
  const send = async () => {
    setBusy(true);
    try {
      await api.answerDoubt(d.id, text.trim());
      void message.success("Answer sent to the student");
      await onSaved();
    } catch (e) {
      void message.error(messageOf(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <li className="rounded-2xl border border-border-soft bg-card p-4">
      <p className="text-sm text-muted">
        <strong className="text-foreground">{d.student}</strong>
        {d.grade ? ` · Class ${d.grade}` : ""} · {d.subject} · {when.format(new Date(d.askedAt))}
      </p>
      <p className="my-3 whitespace-pre-wrap font-semibold">{d.text}</p>
      <Input.TextArea
        aria-label={`Answer for ${d.student}`}
        placeholder="Type your answer"
        autoSize={{ minRows: 2, maxRows: 8 }}
        maxLength={2000}
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <div className="mt-3 flex items-center gap-3">
        <Button type="primary" loading={busy} disabled={!text.trim() || text === d.answer} onClick={() => void send()}>
          {d.answer ? "Update answer" : "Send answer"}
        </Button>
        {d.answeredBy ? <span className="text-sm text-muted">Answered by {d.answeredBy}</span> : null}
      </div>
    </li>
  );
}
