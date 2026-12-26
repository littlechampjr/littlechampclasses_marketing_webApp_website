"use client";

import { CloseOutlined, PlaySquareOutlined } from "@ant-design/icons";
import { Modal } from "antd";
import { TrackedVideo } from "@/components/video/TrackedVideo";
import { cn } from "@/lib/cn";

type Props = {
  open: boolean;
  title: string;
  videoUrl: string;
  onClose: () => void;
  /** Small label above the title. */
  eyebrow?: string;
  /** Set for Fun Zone videos, so the view is counted. */
  funVideoId?: string;
  /** Portrait clip (Quick Bites). */
  vertical?: boolean;
};

export function VideoPlayerModal({
  open,
  title,
  videoUrl,
  onClose,
  eyebrow = "Lecture",
  funVideoId,
  vertical = false,
}: Props) {
  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      title={null}
      closable={false}
      width={vertical ? 520 : 920}
      centered
      destroyOnHidden
      rootClassName={cn(
        "[&_.ant-modal-content]:overflow-hidden [&_.ant-modal-content]:rounded-[1.35rem]",
        "[&_.ant-modal-content]:border [&_.ant-modal-content]:border-orange-200/60",
        "[&_.ant-modal-content]:bg-card [&_.ant-modal-content]:p-0 [&_.ant-modal-content]:shadow-[0_24px_80px_-24px_rgba(0,0,0,0.35)]",
        "dark:[&_.ant-modal-content]:border-orange-900/40",
      )}
      classNames={{ body: "!p-0" }}
    >
      {open && videoUrl ? (
        <div className="flex flex-col">
          <header
            className={cn(
              "flex items-center gap-4 border-b border-orange-100/80 px-5 py-4 sm:px-6 sm:py-5",
              "bg-gradient-to-br from-orange-50 via-amber-50/50 to-card",
              "dark:border-orange-900/30 dark:from-orange-950/40 dark:via-card dark:to-card",
            )}
          >
            <div
              className={cn(
                "flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl",
                "bg-primary/12 text-primary ring-2 ring-primary/20",
              )}
            >
              <PlaySquareOutlined className="text-2xl" aria-hidden />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[0.65rem] font-bold uppercase tracking-[0.14em] text-primary/90">{eyebrow}</p>
              <h2 className="font-display text-lg font-extrabold leading-tight tracking-tight text-foreground line-clamp-2 sm:text-xl">
                {title}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close video"
              className={cn(
                "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-border-soft",
                "bg-card text-foreground shadow-sm transition",
                "hover:border-primary/35 hover:bg-surface-subtle hover:text-primary",
              )}
            >
              <CloseOutlined className="text-base" />
            </button>
          </header>
          <div className="bg-zinc-950 p-3 sm:p-4">
            <TrackedVideo
              key={videoUrl}
              videoUrl={videoUrl}
              title={title}
              funVideoId={funVideoId}
              vertical={vertical}
              autoPlay
            />
          </div>
        </div>
      ) : null}
    </Modal>
  );
}
