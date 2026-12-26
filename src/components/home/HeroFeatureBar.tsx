const items = [
  { icon: "🎥", title: "Live interactive classes", subtitle: "Raise hand, speak, answer live quizzes", tone: "bg-orange-50" },
  { icon: "💬", title: "Doubt support", subtitle: "Ask a doubt any time, get a clear answer", tone: "bg-sky-50" },
  { icon: "📊", title: "Weekly report card", subtitle: "Attendance, quiz accuracy & learning time", tone: "bg-emerald-50" },
  { icon: "🎬", title: "Every class recorded", subtitle: "Recordings and notes for revision", tone: "bg-violet-50" },
];

export function HeroFeatureBar() {
  return (
    <div className="relative z-10 mx-auto max-w-[1180px] px-4 sm:px-6 lg:px-8">
      <ul className="grid gap-3 rounded-[28px] border border-slate-200/70 bg-white p-3 shadow-[0_24px_60px_-30px_rgba(15,23,42,0.35)] sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => (
          <li key={item.title} className="flex items-center gap-3.5 rounded-2xl p-3.5">
            <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-2xl ${item.tone}`} aria-hidden>
              {item.icon}
            </span>
            <div>
              <p className="font-display text-[0.98rem] font-extrabold text-slate-900">{item.title}</p>
              <p className="mt-0.5 text-[0.8rem] leading-snug text-slate-500">{item.subtitle}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
