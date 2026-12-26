/**
 * "Get the app" section. The phone screens are drawn in HTML so they always match the real app's
 * look (Fun Zone and the live class) without screenshots going stale.
 */
export function MobileAppBanner() {
  return (
    <section id="mobile-app" className="px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
      <div className="relative mx-auto grid max-w-[1180px] items-center gap-12 overflow-hidden rounded-[36px] bg-gradient-to-br from-indigo-950 via-slate-950 to-slate-900 px-6 py-14 sm:px-12 lg:grid-cols-2 lg:py-0">
        <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-orange-500/30 blur-3xl" />
        <div className="relative lg:py-16">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-orange-200 ring-1 ring-white/15">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-orange-400" aria-hidden />
            Coming soon on Google Play
          </span>
          <h2 className="mt-5 font-display text-[1.75rem] font-extrabold leading-tight text-white sm:text-[2rem]">
            Every class, in your pocket
          </h2>
          <p className="mt-4 max-w-lg text-base leading-relaxed text-slate-300 sm:text-lg">
            The Little Champ Junior app brings live classes, recordings, the Fun Zone and your
            child&apos;s report card to your phone — with a reminder before every class.
          </p>
          <ul className="mt-7 grid max-w-lg grid-cols-2 gap-3 text-sm font-semibold text-slate-200">
            {[
              ["🔔", "Class reminders"],
              ["🔥", "Learning streaks"],
              ["🏆", "Daily challenge"],
              ["📊", "Weekly report card"],
            ].map(([icon, t]) => (
              <li key={t} className="flex items-center gap-2.5 rounded-xl bg-white/[0.06] px-3.5 py-2.5 ring-1 ring-white/10">
                <span aria-hidden>{icon}</span>
                {t}
              </li>
            ))}
          </ul>
          <div className="mt-8 inline-flex items-center gap-3 rounded-xl bg-black px-4 py-2 text-white ring-1 ring-white/20" role="img" aria-label="Google Play — coming soon">
            <PlayStoreIcon className="h-7 w-7" />
            <span className="leading-tight">
              <span className="block text-[10px] uppercase tracking-wider text-white/70">Coming soon on</span>
              <span className="block font-display text-base font-bold">Google Play</span>
            </span>
          </div>
        </div>

        <div className="relative flex h-[440px] items-end justify-center gap-5 sm:h-[500px] lg:h-[560px]">
          <Phone className="translate-y-8 -rotate-6">
            <FunZoneScreen />
          </Phone>
          <Phone className="hidden rotate-3 sm:block">
            <LiveScreen />
          </Phone>
        </div>
      </div>
    </section>
  );
}

function Phone({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`relative h-[420px] w-[205px] shrink-0 rounded-[2.4rem] bg-slate-800 p-2 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.8)] ring-1 ring-white/10 sm:h-[470px] sm:w-[230px] ${className ?? ""}`}>
      <div className="absolute left-1/2 top-3.5 z-10 h-4 w-16 -translate-x-1/2 rounded-full bg-black" />
      <div className="h-full w-full overflow-hidden rounded-[2rem] bg-[#FFF9F3]">{children}</div>
    </div>
  );
}

function FunZoneScreen() {
  return (
    <div className="flex h-full flex-col px-3 pb-3 pt-9 text-slate-900">
      <p className="font-display text-base font-extrabold">Fun Zone</p>
      <p className="text-[9px] text-slate-500">Learn something new every day</p>
      <div className="mt-2.5 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 p-2.5 text-white">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/25 text-sm">🔥</span>
          <div>
            <p className="font-display text-sm font-extrabold leading-none">5-day streak</p>
            <p className="text-[8px] text-white/85">Keep it going today!</p>
          </div>
        </div>
        <div className="mt-2 flex justify-between">
          {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
            <span
              key={i}
              className={`flex h-4 w-4 items-center justify-center rounded-full text-[7px] font-bold ${i < 5 ? "bg-white text-orange-600" : "bg-white/25"}`}
            >
              {i < 5 ? "✓" : d}
            </span>
          ))}
        </div>
      </div>
      <p className="mt-3 text-[10px] font-extrabold">⚡ Daily Challenge</p>
      <div className="mt-1.5 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 p-2.5 text-white">
        <span className="rounded bg-sky-400/90 px-1.5 py-0.5 text-[7px] font-bold">Maths</span>
        <p className="mt-1 font-display text-sm font-extrabold">Number Ninja</p>
        <p className="text-[8px] text-white/75">5 questions · 5 min</p>
        <span className="mt-1.5 block rounded-lg bg-orange-500 py-1 text-center text-[9px] font-bold">Start challenge</span>
      </div>
      <p className="mt-3 text-[10px] font-extrabold">▶ Quick Bites</p>
      <div className="mt-1.5 grid grid-cols-3 gap-1.5">
        {[
          ["from-sky-400 to-blue-600", "🌧️", "Rain"],
          ["from-emerald-400 to-teal-600", "🌍", "Day & night"],
          ["from-violet-400 to-fuchsia-600", "🚀", "Rockets"],
        ].map(([g, e, t]) => (
          <div key={t}>
            <div className={`flex aspect-[3/4] items-center justify-center rounded-xl bg-gradient-to-br ${g} text-lg`}>{e}</div>
            <p className="mt-0.5 truncate text-[7px] font-semibold">{t}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function LiveScreen() {
  return (
    <div className="flex h-full flex-col bg-slate-950 pt-8 text-white">
      <div className="flex items-center justify-between px-3">
        <span className="rounded bg-red-500 px-1.5 py-0.5 text-[8px] font-extrabold">LIVE</span>
        <span className="text-[8px] text-slate-400">Science · 32 min</span>
      </div>
      <div className="relative mx-3 mt-2 flex aspect-[4/3] items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500/40 to-orange-500/30 text-5xl">
        👩‍🏫
        <span className="absolute bottom-1.5 left-1.5 rounded bg-black/50 px-1.5 py-0.5 text-[7px]">Teacher</span>
      </div>
      <div className="mx-3 mt-2 rounded-2xl bg-white p-2 text-slate-900">
        <p className="text-[7px] font-extrabold uppercase tracking-wider text-orange-600">Quick quiz</p>
        <p className="text-[9px] font-bold">Plants make food using…</p>
        <div className="mt-1 grid grid-cols-2 gap-1 text-[8px] font-bold">
          <span className="rounded bg-emerald-500 py-1 text-center text-white">Sunlight ✓</span>
          <span className="rounded bg-slate-100 py-1 text-center">Moonlight</span>
        </div>
      </div>
      <div className="mx-3 mt-2 space-y-1">
        <p className="rounded-xl bg-white/10 px-2 py-1 text-[8px]"><b className="text-sky-300">Riya:</b> Leaves are green because… 🌿</p>
        <p className="rounded-xl bg-orange-500/20 px-2 py-1 text-[8px]"><b className="text-orange-300">Teacher:</b> Chlorophyll! Well done 👏</p>
      </div>
      <div className="mt-auto flex justify-around border-t border-white/10 py-2.5 text-base">
        <span>🎤</span>
        <span className="rounded-full bg-amber-400 px-3 text-sm">✋</span>
        <span>💬</span>
      </div>
    </div>
  );
}

function PlayStoreIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 512 512" className={className} aria-hidden>
      <defs>
        <linearGradient id="gp-a" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#00C3FF" />
          <stop offset="100%" stopColor="#0073E0" />
        </linearGradient>
        <linearGradient id="gp-b" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#FFD200" />
          <stop offset="100%" stopColor="#FFB300" />
        </linearGradient>
        <linearGradient id="gp-c" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FF6A6A" />
          <stop offset="100%" stopColor="#E63950" />
        </linearGradient>
        <linearGradient id="gp-d" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#19D26C" />
          <stop offset="100%" stopColor="#00A859" />
        </linearGradient>
      </defs>
      <path d="M67 32c-7 4-11 12-11 22v404c0 10 4 18 11 22l232-224L67 32z" fill="url(#gp-a)" />
      <path d="M299 256l65-63L98 32c-7-4-15-4-22 0l223 224z" fill="url(#gp-d)" />
      <path d="M299 256l65 63-266 161c-7 4-15 4-22 0l223-224z" fill="url(#gp-c)" />
      <path d="M364 193l78 45c20 11 20 36 0 47l-78 45-65-63 65-74z" fill="url(#gp-b)" />
    </svg>
  );
}
