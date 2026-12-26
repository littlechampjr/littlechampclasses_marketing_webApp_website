import { SectionHeading } from "@/components/home/SectionHeading";

const items = [
  {
    title: "Mentors from IIT & NIT",
    body: "Teachers who explain with pictures, stories and real objects, so ideas stick — not rote learning.",
    icon: "🎓",
    tone: "from-orange-100 to-amber-50",
  },
  {
    title: "Small batches, real attention",
    body: "Children raise a hand, come on stage and answer live quizzes. Nobody sits silently at the back.",
    icon: "🙋",
    tone: "from-sky-100 to-cyan-50",
  },
  {
    title: "Progress parents can see",
    body: "A weekly report card with attendance, quiz accuracy and learning time — plus a daily learning streak.",
    icon: "📈",
    tone: "from-emerald-100 to-lime-50",
  },
  {
    title: "Learning beyond class",
    body: "Recordings, notes, practice tests and a Fun Zone with science videos and a new challenge every day.",
    icon: "🚀",
    tone: "from-violet-100 to-fuchsia-50",
  },
];

export function Features() {
  return (
    <section id="why-us" className="px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
      <div className="mx-auto max-w-[1180px]">
        <SectionHeading
          eyebrow="Why parents choose us"
          title={
            <>
              Built for how children <span className="text-orange-500">actually learn</span>
            </>
          }
          text="Short, lively live classes with lots of talking, doing and celebrating — and everything a parent needs to follow along."
        />
        <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <li
              key={item.title}
              className="group rounded-[26px] border border-slate-200/80 bg-white p-6 transition duration-300 hover:-translate-y-1 hover:shadow-[0_28px_60px_-30px_rgba(15,23,42,0.4)]"
            >
              <div className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br text-[1.7rem] ${item.tone}`} aria-hidden>
                {item.icon}
              </div>
              <h3 className="mt-5 font-display text-lg font-extrabold text-slate-900">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
