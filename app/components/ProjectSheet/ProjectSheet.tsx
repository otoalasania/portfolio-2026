"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import styles from "./ProjectSheet.module.css";

export const PROJECT_TITLE_ID = "project-detail-title";

const EASE = [0.16, 1, 0.3, 1] as const;

const SheetContext = createContext<{ close: () => void } | null>(null);

export function useSheet() {
  return useContext(SheetContext);
}

export function ProjectSheet({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const reduce = useReducedMotion();
  const { slug } = useParams<{ slug: string }>();
  const [open, setOpen] = useState(true);
  const panelRef = useRef<HTMLDivElement>(null);
  const openedSlug = useRef(slug);
  const [before] = useState(() =>
    typeof document === "undefined" ? { title: "" } : { title: document.title },
  );

  function close() {
    setOpen(false);
  }

  useEffect(() => {
    const opener = document.querySelector<HTMLElement>(`[data-project-card="${openedSlug.current}"]`);
    const behind = document.querySelector<HTMLElement>("[data-page-content]");
    const previousOverflow = document.body.style.overflow;
    panelRef.current?.focus({ preventScroll: true });
    behind?.setAttribute("inert", "");
    document.body.style.overflow = "hidden";

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      behind?.removeAttribute("inert");
      if (!behind?.isConnected) return;
      if (before.title) document.title = before.title;
      opener?.focus({ preventScroll: true });
    };
  }, [before]);

  useEffect(() => {
    panelRef.current?.scrollTo({ top: 0 });
    if (!panelRef.current?.contains(document.activeElement)) panelRef.current?.focus({ preventScroll: true });
  }, [slug]);

  const hidden = reduce ? { opacity: 0 } : { clipPath: "inset(0% 0% 0% 100%)" };
  const shown = reduce ? { opacity: 1 } : { clipPath: "inset(0% 0% 0% 0%)" };

  return (
    <SheetContext.Provider value={{ close }}>
      <AnimatePresence onExitComplete={() => router.back()}>
        {open && (
          <motion.div
            key="overlay"
            className={styles.overlay}
            data-lenis-prevent
            onClick={close}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          />
        )}
        {open && (
          <motion.div
            key="sheet"
            ref={panelRef}
            role="dialog"
            aria-labelledby={PROJECT_TITLE_ID}
            tabIndex={-1}
            className={styles.sheet}
            data-lenis-prevent
            data-project-panel
            initial={hidden}
            animate={shown}
            exit={{ ...hidden, transition: { duration: 0.4, ease: [0.7, 0, 0.84, 0] } }}
            transition={{ duration: 0.8, ease: EASE }}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </SheetContext.Provider>
  );
}
