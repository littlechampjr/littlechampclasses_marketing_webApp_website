import { SectionHeading } from "@/components/home/SectionHeading";

const steps = [
  { step: "1", icon: "📅", title: "Book a demo class", body: "Pick a program and a time slot. It takes under a minute." },
  { step: "2", icon: "🎥", title: "Join the live class", body: "On the website or the app. Your child meets the teacher and the class." },
  { step: "3", icon: "🌟", title: "Learn & track progress", body: "Recordings, practice and a weekly report card keep you in the loop." },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-gradient-to-b from-orange-50/70 to-white px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
      <div className="mx-auto max-w-[1180px]">
        <SectionHeading eyebrow="How it works" title="Start in three simple steps" />
        <ol className="relative mt-14 grid gap-6 md:grid-cols-3">
          <span aria-hidden className="absolute left-[16%] right-[16%] top-9 hidden border-t-2 border-dashed border-orange-200 md:block" />
          {steps.map((s) => (
            <li key={s.step} className="relative text-center">
              <span className="relative mx-auto flex h-[72px] w-[72px] items-center justify-center rounded-3xl bg-white text-3xl shadow-[0_18px_40px_-20px_rgba(249,115,22,0.7)] ring-1 ring-orange-100">
                {s.icon}
                <span className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-orange-500 text-xs font-extrabold text-white ring-4 ring-white">
                  {s.step}
                </span>
              </span>
              <h3 className="mt-6 font-display text-xl font-extrabold text-slate-900">{s.title}</h3>
              <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-slate-600">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
