"use client";
import { useEffect, type RefObject } from "react";

/** Reports how far a tall section has scrolled past its pinned child, from 0 to 1. */
export function usePin(ref: RefObject<HTMLElement | null>, onChange: (p: number) => void) {
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = ref.current;
      if (!el) return;
      const p = -el.getBoundingClientRect().top / Math.max(1, el.offsetHeight - innerHeight);
      onChange(Math.min(1, Math.max(0, p)));
    };
    const queue = () => { frame ||= requestAnimationFrame(update); };
    update();
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    return () => { cancelAnimationFrame(frame); removeEventListener("scroll", queue); removeEventListener("resize", queue); };
    // onChange only sets state or a CSS variable, so the first one stays valid
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref]);
}
