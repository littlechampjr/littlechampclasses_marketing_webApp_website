"use client";

import { useBookDemoFlow } from "@/providers/BookDemoFlowProvider";

export function ContactBookDemoButton() {
  const { openPicker } = useBookDemoFlow();
  return (
    <button
      type="button"
      onClick={() => openPicker()}
      className="mt-5 inline-flex h-12 items-center justify-center rounded-full bg-orange-500 px-6 text-sm font-bold text-white shadow-sm hover:bg-orange-600"
    >
      Book a demo class
    </button>
  );
}
