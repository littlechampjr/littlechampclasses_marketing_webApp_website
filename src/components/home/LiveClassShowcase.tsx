"use client";

import { useEffect, useState } from "react";
import { fetchTeachersOnce } from "@/components/home/FacultyCarousel";
import { SectionHeading } from "@/components/home/SectionHeading";
import type { PublicTeacher } from "@/lib/api/teachers";

const POINTS = [
  { icon: "✋", title: "Raise a hand, come on stage", body: "The teacher invites your child to speak — mic on, in front of the class." },
  { icon: "⚡", title: "Live quizzes & leaderboard", body: "Quick questions during class keep every child thinking, not just listening." },
  { icon: "💬", title: "Chat with the teacher", body: "Children type answers and doubts; the teacher replies right away." },
  { icon: "🎬", title: "Recording + notes after class", body: "Missed something? Watch the class again with the teacher's notes." },
];

const CHAT = [
  { who: "Aarav", text: "Is ½ bigger than ⅓? 🤔" },
  { who: "Teacher", text: "Great question! Let's cut two pizzas and see 🍕", teacher: true },
  { who: "Diya", text: "½ is bigger!! 🎉" },
];

function ClassroomMock() {
  const [teacher, setTeacher] = useState<PublicTeacher | null>(null);
  useEffect(() => {
    let alive = true;
    fetchTeachersOnce().then((t) => alive && setTeacher(t.find((x) => x.imageUrl) ?? null));
    return () => {
      alive = false;
    };
  }, []);

  return (
    <div className="relative">
      <div aria-hidden className="absolute -inset-6 rounded-[40px] bg-orange-500/20 blur-3xl" />
      <div className="relative overflow-hidden rounded-[28px] bg-slate-900 ring-1 ring-white/10">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3">
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-red-500 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">Live</span>
            <span className="text-sm font-semibold text-white">Maths · Fractions with pizza</span>
          </div>
          <span className="text-xs text-slate-400">24 learners</span>
        </div>
        <div className="grid gap-0 sm:grid-cols-[1.5fr_1fr]">
          <div className="relative aspect-[4/3] bg-gradient-to-br from-indigo-500/30 via-slate-800 to-orange-500/20 sm:aspect-auto">
            {teacher ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={teacher.imageUrl} alt="" className="absolute inset-x-0 bottom-0 mx-auto h-[88%] object-contain object-bottom" />
            ) : (
              <span className="absolute inset-0 flex items-center justify-center text-7xl" aria-hidden>
                👩‍🏫
              </span>
            )}
            <span className="absolute bottom-3 left-3 rounded-lg bg-black/50 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur">
              {teacher ? teacher.name : "Your teacher"}
            </span>
            <div className="absolute right-3 top-3 w-48 rounded-2xl bg-white p-3 shadow-xl">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-orange-600">Quick quiz · 0:12</p>
              <p className="mt-1 text-xs font-bold text-slate-900">Which is bigger?</p>
              <div className="mt-2 grid grid-cols-2 gap-1.5 text-xs font-bold">
                <span className="rounded-lg bg-emerald-500 px-2 py-1.5 text-center text-white">½ ✓</span>
                <span className="rounded-lg bg-slate-100 px-2 py-1.5 text-center text-slate-600">⅓</span>
              </div>
            </div>
          </div>
          <div className="flex flex-col gap-2.5 border-t border-white/10 p-4 sm:border-l sm:border-t-0">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Class chat</p>
            {CHAT.map((m) => (
              <div key={m.text} className={m.teacher ? "rounded-2xl rounded-tl-sm bg-orange-500/15 p-2.5" : "rounded-2xl rounded-tl-sm bg-white/5 p-2.5"}>
                <p className={m.teacher ? "text-[11px] font-bold text-orange-300" : "text-[11px] font-bold text-sky-300"}>{m.who}</p>
                <p className="text-xs text-slate-200">{m.text}</p>
              </div>
            ))}
            <div className="mt-auto flex items-center gap-2 rounded-2xl bg-amber-400/15 p-2.5 ring-1 ring-amber-300/30">
              <span aria-hidden>✋</span>
              <p className="text-xs font-semibold text-amber-200">Kabir raised a hand</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function LiveClassShowcase() {
  return (
    <section className="relative overflow-hidden bg-slate-950 px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
      <div aria-hidden className="pointer-events-none absolute -left-40 top-0 h-96 w-96 rounded-full bg-sky-500/15 blur-3xl" />
      <div className="relative mx-auto grid max-w-[1180px] items-center gap-14 lg:grid-cols-[1fr_1.15fr]">
        <div>
          <SectionHeading
            dark
            align="left"
            eyebrow="Inside a live class"
            title={
              <>
                Not a video call. <span className="text-orange-400">A classroom.</span>
              </>
            }
            text="Our live classroom is built for children — on the website and in the Little Champ Junior app."
          />
          <ul className="mt-10 grid gap-5 sm:grid-cols-2">
            {POINTS.map((p) => (
              <li key={p.title} className="rounded-2xl bg-white/[0.04] p-5 ring-1 ring-white/10">
                <span className="text-2xl" aria-hidden>
                  {p.icon}
                </span>
                <h3 className="mt-3 font-display text-base font-extrabold text-white">{p.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{p.body}</p>
              </li>
            ))}
          </ul>
        </div>
        <ClassroomMock />
      </div>
    </section>
  );
}
