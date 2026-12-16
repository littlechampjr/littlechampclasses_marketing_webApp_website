"use client";

import { App, Button, Form, Input, InputNumber, Modal, Popconfirm, Select, Skeleton, Table, Tag } from "antd";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import type { ClassReport, TeachSession } from "@/lib/api/teach";
import { messageOf, useTeach } from "./TeachGate";

const SUBJECTS = ["Maths", "English", "Science", "Social Studies", "Activity"];
const when = new Intl.DateTimeFormat("en-IN", {
  weekday: "short",
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "Asia/Kolkata",
});

/** The form is always in Indian time, wherever the teacher's computer is set. */
const istToIso = (local: string) => new Date(`${local}:00+05:30`).toISOString();
const isoToIst = (iso: string) => new Date(Date.parse(iso) + 5.5 * 3_600_000).toISOString().slice(0, 16);

type Dialog = { kind: "schedule" } | { kind: "edit" | "materials" | "report"; session: TeachSession };

export function ClassList() {
  const { api } = useTeach();
  const { message } = App.useApp();
  const [sessions, setSessions] = useState<TeachSession[] | null>(null);
  const [error, setError] = useState("");
  const [dialog, setDialog] = useState<Dialog | null>(null);

  const load = useCallback(async () => {
    try {
      setSessions((await api.sessions()).sessions);
      setError("");
    } catch (e) {
      setError(messageOf(e));
    }
  }, [api]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial fetch; state is set after await
    void load();
    const t = setInterval(() => void load(), 30_000);
    return () => clearInterval(t);
  }, [load]);

  const close = () => setDialog(null);
  const saved = (text: string) => {
    close();
    void message.success(text);
    void load();
  };
  const cancel = async (s: TeachSession) => {
    try {
      await api.cancel(s.id);
      saved("Class cancelled");
    } catch (e) {
      void message.error(messageOf(e));
    }
  };

  const open = sessions?.filter((s) => s.phase !== "ended") ?? [];
  const past = sessions?.filter((s) => s.phase === "ended").reverse() ?? [];

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-extrabold">My classes</h1>
        <Button type="primary" size="large" onClick={() => setDialog({ kind: "schedule" })}>
          Schedule a class
        </Button>
      </div>
      {error ? (
        <p role="alert" className="mt-6 text-red-600">
          {error}
        </p>
      ) : null}
      {!sessions ? (
        error ? null : <Skeleton active className="mt-8" />
      ) : (
        <>
          <Section title="Coming up" empty="Nothing scheduled. Use “Schedule a class” to add one." rows={open} onOpen={setDialog} onCancel={cancel} />
          <Section title="Finished" empty="Finished classes will show here." rows={past} onOpen={setDialog} onCancel={cancel} />
        </>
      )}
      {dialog?.kind === "schedule" ? (
        <ScheduleModal onClose={close} onSaved={() => saved("Class scheduled. Students can see it in the app now.")} />
      ) : null}
      {dialog?.kind === "edit" ? <ScheduleModal session={dialog.session} onClose={close} onSaved={() => saved("Class updated")} /> : null}
      {dialog?.kind === "materials" ? <MaterialsModal session={dialog.session} onClose={close} onSaved={() => saved("Saved")} /> : null}
      {dialog?.kind === "report" ? <ReportModal session={dialog.session} onClose={close} /> : null}
    </main>
  );
}

function Section({
  title,
  empty,
  rows,
  onOpen,
  onCancel,
}: {
  title: string;
  empty: string;
  rows: TeachSession[];
  onOpen: (d: Dialog) => void;
  onCancel: (s: TeachSession) => Promise<void>;
}) {
  const router = useRouter();
  return (
    <section className="mt-8">
      <h2 className="font-display text-lg font-bold">{title}</h2>
      {rows.length === 0 ? <p className="mt-2 text-sm text-muted">{empty}</p> : null}
      <ul className="mt-3 space-y-3">
        {rows.map((s) => (
          <li key={s.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-border-soft bg-card p-4">
            <div className="min-w-52 flex-1">
              <p className="font-bold">
                {s.title} {s.phase === "live" ? <Tag color="red">LIVE</Tag> : null}
              </p>
              <p className="text-sm text-muted">
                {s.subject} · {when.format(new Date(s.startsAt))} · {s.durationMinutes} min
              </p>
            </div>
            {s.phase === "upcoming" || s.phase === "lobby" ? (
              <>
                <Button onClick={() => onOpen({ kind: "edit", session: s })}>Edit</Button>
                <Popconfirm title="Cancel this class?" description="It will disappear from the students' app." okText="Cancel class" cancelText="Keep" onConfirm={() => onCancel(s)}>
                  <Button danger>Cancel</Button>
                </Popconfirm>
              </>
            ) : (
              <Button onClick={() => onOpen({ kind: "report", session: s })}>Report</Button>
            )}
            <Button onClick={() => onOpen({ kind: "materials", session: s })}>
              Notes &amp; recording{s.attachments.length + (s.recordingUrl ? 1 : 0) > 0 ? ` (${s.attachments.length + (s.recordingUrl ? 1 : 0)})` : ""}
            </Button>
            {s.phase !== "ended" ? (
              <Button type="primary" danger={s.phase === "live"} onClick={() => router.push(`/teach/${s.id}`)}>
                {s.phase === "live" ? "Rejoin class" : "Open studio"}
              </Button>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}

type ScheduleForm = { batchId: string; title: string; subject: string; startsAt: string; durationMinutes: number };

/** Schedules a class, or changes one when given `session`. */
function ScheduleModal({ session, onClose, onSaved }: { session?: TeachSession; onClose: () => void; onSaved: () => void }) {
  const { api } = useTeach();
  const [form] = Form.useForm<ScheduleForm>();
  const [batches, setBatches] = useState<{ id: string; label: string }[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    api.batches().then(
      (r) => setBatches(r.batches),
      (e: unknown) => setError(messageOf(e)),
    );
  }, [api]);

  const save = async (v: ScheduleForm) => {
    setBusy(true);
    setError("");
    try {
      const details = { title: v.title, subject: v.subject, startsAt: istToIso(v.startsAt), durationMinutes: v.durationMinutes };
      if (session) await api.update(session.id, details);
      else await api.create({ ...details, batchId: v.batchId });
      onSaved();
    } catch (e) {
      setError(messageOf(e));
      setBusy(false);
    }
  };

  return (
    <Modal open title={session ? "Edit class" : "Schedule a class"} okText={session ? "Save" : "Schedule"} confirmLoading={busy} onOk={form.submit} onCancel={onClose}>
      <Form form={form} layout="vertical" requiredMark={false} initialValues={session ? { ...session, startsAt: isoToIst(session.startsAt) } : { durationMinutes: 60 }} onFinish={(v) => void save(v)}>
        <Form.Item name="batchId" label="Batch" rules={[{ required: true, message: "Choose a batch" }]}>
          <Select
            disabled={Boolean(session)}
            loading={!batches && !error}
            options={batches?.map((b) => ({ value: b.id, label: b.label }))}
            notFoundContent="No running batches"
          />
        </Form.Item>
        <Form.Item name="title" label="Topic" rules={[{ required: true, message: "What is the class about?" }]}>
          <Input maxLength={160} placeholder="Fun with fractions" />
        </Form.Item>
        <Form.Item name="subject" label="Subject" rules={[{ required: true, message: "Choose a subject" }]}>
          <Select options={SUBJECTS.map((s) => ({ value: s, label: s }))} />
        </Form.Item>
        <Form.Item name="startsAt" label="Date and time (India)" rules={[{ required: true, message: "Choose a time" }]}>
          <Input type="datetime-local" />
        </Form.Item>
        <Form.Item name="durationMinutes" label="Length in minutes" rules={[{ required: true, message: "Enter the length" }]}>
          <InputNumber min={10} max={240} />
        </Form.Item>
      </Form>
      {error ? (
        <p role="alert" className="text-red-600">
          {error}
        </p>
      ) : null}
    </Modal>
  );
}

type MaterialsForm = { recordingUrl?: string; attachments?: { title: string; url: string }[] };
const httpsRule = { pattern: /^https:\/\/\S+$/, message: "Use a full https:// link" };

function MaterialsModal({ session, onClose, onSaved }: { session: TeachSession; onClose: () => void; onSaved: () => void }) {
  const { api } = useTeach();
  const [form] = Form.useForm<MaterialsForm>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const save = async (v: MaterialsForm) => {
    setBusy(true);
    setError("");
    try {
      await api.materials(session.id, { recordingUrl: v.recordingUrl?.trim() ?? "", attachments: v.attachments ?? [] });
      onSaved();
    } catch (e) {
      setError(messageOf(e));
      setBusy(false);
    }
  };
  return (
    <Modal open title={`Notes & recording · ${session.title}`} okText="Save" confirmLoading={busy} onOk={form.submit} onCancel={onClose}>
      <Form form={form} layout="vertical" initialValues={{ recordingUrl: session.recordingUrl, attachments: session.attachments }} onFinish={(v) => void save(v)}>
        <Form.Item name="recordingUrl" label="Recording link" rules={[httpsRule]}>
          <Input placeholder="https://…" />
        </Form.Item>
        <Form.List name="attachments">
          {(fields, { add, remove }) => (
            <>
              <p className="mb-2">Notes and worksheets</p>
              {fields.map((f) => (
                <div key={f.key} className="flex gap-2">
                  <Form.Item name={[f.name, "title"]} className="flex-1" rules={[{ required: true, message: "Name it" }]}>
                    <Input placeholder="Worksheet 1" maxLength={120} />
                  </Form.Item>
                  <Form.Item name={[f.name, "url"]} className="flex-[2]" rules={[{ required: true, message: "Add a link" }, httpsRule]}>
                    <Input placeholder="https://…" />
                  </Form.Item>
                  <Button onClick={() => remove(f.name)}>Remove</Button>
                </div>
              ))}
              {fields.length < 10 ? <Button onClick={() => add({ title: "", url: "" })}>Add a link</Button> : null}
            </>
          )}
        </Form.List>
      </Form>
      {error ? (
        <p role="alert" className="mt-3 text-red-600">
          {error}
        </p>
      ) : null}
    </Modal>
  );
}

function ReportModal({ session, onClose }: { session: TeachSession; onClose: () => void }) {
  const { api } = useTeach();
  const [report, setReport] = useState<ClassReport | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api.report(session.id).then(setReport, (e: unknown) => setError(messageOf(e)));
  }, [api, session.id]);

  return (
    <Modal open width={680} title={`Report · ${session.title}`} footer={null} onCancel={onClose}>
      {error ? (
        <p role="alert" className="text-red-600">
          {error}
        </p>
      ) : null}
      {report ? (
        <p className="mb-4 text-muted">
          {report.attended} of {report.students.length} students came · {report.polls} polls ·{" "}
          {report.averageRating ? `rated ${report.averageRating} out of 5` : "not rated yet"}
        </p>
      ) : null}
      <Table
        size="small"
        rowKey="userId"
        loading={!report && !error}
        pagination={false}
        scroll={{ y: 420 }}
        dataSource={report?.students}
        columns={[
          { title: "Student", dataIndex: "name" },
          { title: "Attendance", render: (_, s) => (s.attended ? <Tag color="green">Present</Tag> : <Tag>Absent</Tag>) },
          { title: "Minutes", render: (_, s) => (s.attended ? s.minutes : "–") },
          { title: "Polls right", render: (_, s) => (s.attended ? `${s.correct}/${report?.polls ?? 0}` : "–") },
          { title: "Rating", render: (_, s) => (s.rating ? `${s.rating}/5` : "–") },
        ]}
      />
    </Modal>
  );
}
