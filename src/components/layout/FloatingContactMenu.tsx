"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, LazyMotion, MotionConfig, domAnimation, m } from "motion/react";
import { Icon, type IconName } from "@/components/ui/Icon";
import { cx } from "@/components/ui/cx";

export type ContactItem = { id: "zalo" | "phone" | "messenger" | "tiktok"; href: string; label: string; external: boolean };

const STYLE: Record<ContactItem["id"], { icon: IconName; className: string }> = {
  zalo: { icon: "zalo", className: "bg-[#0068ff] text-white" },
  phone: { icon: "phone", className: "bg-accent text-white" },
  messenger: { icon: "messenger", className: "bg-[#0866ff] text-white" },
  tiktok: { icon: "tiktok", className: "bg-ink text-white" },
};

/** One floating button that opens a short list of contact channels. */
export function FloatingContactMenu({
  items,
  openLabel,
  closeLabel,
}: {
  items: ContactItem[];
  openLabel: string;
  closeLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onPointer = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation} strict>
        <div
          ref={rootRef}
          className="fixed right-[max(1rem,env(safe-area-inset-right))] bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex flex-col items-end gap-3"
        >
          <AnimatePresence>
            {open && (
              <m.ul
                id={listId}
                initial={{ opacity: 0, y: 12, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.98 }}
                transition={{ duration: 0.2, ease: [0.25, 1, 0.5, 1] }}
                className="flex origin-bottom-right flex-col items-end gap-2.5"
              >
                {items.map((item) => (
                  <li key={item.id}>
                    <a
                      href={item.href}
                      onClick={() => setOpen(false)}
                      {...(item.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className="group flex min-h-12 items-center gap-3 rounded-full bg-card py-1.5 pr-1.5 pl-4 text-small font-semibold text-ink shadow-lift transition-transform hover:-translate-x-0.5"
                    >
                      {item.label}
                      <span className={cx("flex h-10 w-10 items-center justify-center rounded-full", STYLE[item.id].className)}>
                        <Icon name={STYLE[item.id].icon} size={item.id === "zalo" ? 24 : 18} />
                      </span>
                    </a>
                  </li>
                ))}
              </m.ul>
            )}
          </AnimatePresence>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls={listId}
            aria-label={open ? closeLabel : openLabel}
            className="relative flex h-14 w-14 items-center justify-center rounded-full bg-accent text-white shadow-float transition-[background-color,transform] duration-200 hover:bg-accent-strong active:scale-95"
          >
            {!open && (
              <span
                aria-hidden="true"
                className="absolute inset-0 rounded-full bg-accent motion-safe:animate-pulse-ring"
              />
            )}
            <m.span
              key={open ? "close" : "chat"}
              initial={{ rotate: -45, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              transition={{ duration: 0.18 }}
              className="relative flex"
            >
              <Icon name={open ? "close" : "chat"} size={24} strokeWidth={2.1} />
            </m.span>
          </button>
        </div>
      </LazyMotion>
    </MotionConfig>
  );
}
