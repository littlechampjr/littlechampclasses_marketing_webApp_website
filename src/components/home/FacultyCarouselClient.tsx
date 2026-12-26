"use client";

import { useRef, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import type { Swiper as SwiperClass } from "swiper";
import "swiper/css";
import "swiper/css/navigation";
import type { PublicTeacher } from "@/lib/api/teachers";
import { FacultyModal } from "./FacultyModal";

type Props = {
  teachers: PublicTeacher[];
};

export function FacultyCarouselClient({ teachers }: Props) {
  const [open, setOpen] = useState<PublicTeacher | null>(null);
  const swiperRef = useRef<SwiperClass | null>(null);
  const [isBeginning, setIsBeginning] = useState(true);
  const [isEnd, setIsEnd] = useState(false);

  if (teachers.length === 0) return null;

  return (
    <>
      <div className="relative">
        <Swiper
          modules={[Navigation]}
          spaceBetween={20}
          slidesPerView={1}
          breakpoints={{
            640: { slidesPerView: 2 },
            900: { slidesPerView: 3 },
            1200: { slidesPerView: 4 },
          }}
          onSwiper={(s) => {
            swiperRef.current = s;
            setIsBeginning(s.isBeginning);
            setIsEnd(s.isEnd);
          }}
          onSlideChange={(s) => {
            setIsBeginning(s.isBeginning);
            setIsEnd(s.isEnd);
          }}
          className="!pb-2"
        >
          {teachers.map((t, i) => (
            <SwiperSlide key={t.id} className="!h-auto">
              <FacultyCard teacher={t} index={i} onOpen={() => setOpen(t)} />
            </SwiperSlide>
          ))}
        </Swiper>

        <div className="mt-8 flex items-center justify-center gap-3">
          <button
            type="button"
            aria-label="Previous"
            onClick={() => swiperRef.current?.slidePrev()}
            disabled={isBeginning}
            className="grid h-11 w-11 place-items-center rounded-full border border-slate-200 bg-white text-slate-800 shadow-sm transition hover:border-orange-300 hover:text-orange-600 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Arrow direction="left" />
          </button>
          <button
            type="button"
            aria-label="Next"
            onClick={() => swiperRef.current?.slideNext()}
            disabled={isEnd}
            className="grid h-11 w-11 place-items-center rounded-full border border-slate-200 bg-white text-slate-800 shadow-sm transition hover:border-orange-300 hover:text-orange-600 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Arrow direction="right" />
          </button>
        </div>
      </div>

      <FacultyModal teacher={open} onClose={() => setOpen(null)} />
    </>
  );
}

const CARD_TONES = [
  "from-orange-200 via-amber-100 to-orange-50",
  "from-sky-200 via-cyan-100 to-sky-50",
  "from-violet-200 via-fuchsia-100 to-violet-50",
  "from-emerald-200 via-lime-100 to-emerald-50",
];

function FacultyCard({
  teacher,
  onOpen,
  index = 0,
}: {
  teacher: PublicTeacher;
  onOpen: () => void;
  index?: number;
}) {
  const canKnowMore = Boolean(teacher.modalTagline || teacher.highlights.length > 0);
  const initials = teacher.name
    .split(/\s+/)
    .map((w) => w.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();
  return (
    <div className="group flex h-full flex-col overflow-hidden rounded-[28px] border border-slate-200/80 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-[0_30px_60px_-30px_rgba(15,23,42,0.45)]">
      <div className={`relative flex h-64 items-end justify-center overflow-hidden bg-gradient-to-b ${CARD_TONES[index % CARD_TONES.length]}`}>
        {teacher.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={teacher.imageUrl}
            alt={teacher.name}
            className="h-[94%] w-auto object-contain object-bottom transition duration-500 group-hover:scale-[1.03]"
            loading="lazy"
          />
        ) : (
          <span className="mb-10 flex h-28 w-28 items-center justify-center rounded-full bg-white/80 font-display text-4xl font-extrabold text-slate-700 shadow-inner">
            {initials}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-1 font-display text-lg font-extrabold text-slate-950" title={teacher.name}>
          {teacher.name}
        </h3>
        {teacher.bioLine ? (
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-600" title={teacher.bioLine}>
            {teacher.bioLine}
          </p>
        ) : null}
        {canKnowMore ? (
          <button
            type="button"
            onClick={onOpen}
            className="mt-auto inline-flex items-center gap-1 self-start pt-4 text-sm font-bold text-orange-600 hover:text-orange-700"
          >
            Know more <span aria-hidden>→</span>
          </button>
        ) : null}
      </div>
    </div>
  );
}

function Arrow({ direction }: { direction: "left" | "right" }) {
  const d =
    direction === "left"
      ? "M15 18l-6-6 6-6"
      : "M9 6l6 6-6 6";
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}
