"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { rupees } from "@/lib/catalog";
import type { Stage } from "./stage";

export type Slide = {
  src: string; alt: string; name: string; line: string; price: number; href: string;
  /** Point of interest, 0 to 1, kept in view when the photo is cropped. */
  focus: [number, number];
  /** Moves the photo left on wide screens to leave room for the text. */
  shift: number;
  /** Centre of the watch in the photo. The lens opens from here. */
  spot: [number, number];
  /** Lets the 3D watch land on the one in the photo: width as a share of the photo, turn in radians. */
  land?: { width: number; turn: [number, number, number] };
};

const HOLD = 6500;

export function HeroStage({ slides }: { slides: Slide[] }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const root = useRef<HTMLElement>(null);
  const stage = useRef<Stage | null>(null);
  const [mode, setMode] = useState<"boot" | "intro" | "live" | "static">("boot");
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    let dead = false;
    let skip = () => {};
    const seen = (() => { try { return sessionStorage.getItem("gh-intro") === "1"; } catch { return false; } })();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setMode("static"); return; }
    // On a slow connection the plain photo wins, so nobody waits for the 3D engine.
    let late = false;
    const patience = setTimeout(() => { late = true; if (!dead) setMode("static"); }, 6000);
    import("./stage").then((m) => dead || late ? null : m.createStage(canvas.current!, slides, () => !dead && setMode("live"))).then((s) => {
      clearTimeout(patience);
      if (!s) return;
      if (dead || late) return s.destroy();
      stage.current = s;
      setMode("intro");
      s.start(seen);
      try { sessionStorage.setItem("gh-intro", "1"); } catch { /* the intro simply plays again */ }
      skip = () => s.skip();
      for (const e of ["pointerdown", "wheel", "keydown", "touchmove"]) addEventListener(e, skip, { once: true, passive: true });
    }).catch(() => { clearTimeout(patience); if (!dead) setMode("static"); });
    const io = new IntersectionObserver(([e]) => { setVisible(e.isIntersecting); stage.current?.run(e.isIntersecting); });
    io.observe(root.current!);
    return () => {
      dead = true;
      clearTimeout(patience);
      io.disconnect();
      for (const e of ["pointerdown", "wheel", "keydown", "touchmove"]) removeEventListener(e, skip);
      stage.current?.destroy();
      stage.current = null;
    };
  }, [slides]);

  const go = (i: number) => { setActive(i); stage.current?.go(i); };
  useEffect(() => {
    if (mode !== "live" || paused || !visible) return;
    const t = setTimeout(() => go((active + 1) % slides.length), HOLD);
    return () => clearTimeout(t);
  }, [mode, active, paused, visible, slides.length]);

  // Swipe sideways to change the photo. Vertical swipes still scroll the page.
  const touch = useRef(0);
  const swipe = (x: number) => {
    const d = x - touch.current;
    if (Math.abs(d) > 45 && (mode === "live" || mode === "static")) go((active + (d < 0 ? 1 : slides.length - 1)) % slides.length);
  };

  const s = slides[active];
  return (
    <section ref={root} className={`stage is-${mode}`} aria-label="Featured watches"
      onTouchStart={(e) => { touch.current = e.touches[0].clientX; }} onTouchEnd={(e) => swipe(e.changedTouches[0].clientX)}>
      {mode === "boot" && <div className="stage-boot" aria-hidden="true" />}
      <canvas ref={canvas} aria-hidden="true" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {mode === "static" && <img className="stage-still" src={s.src} alt="" style={{ objectPosition: `${s.focus[0] * 100}% ${s.focus[1] * 100}%` }} />}
      <div className="stage-scrim" />
      <div className="wrap stage-copy">
        <h1>Unbox something heavenly.</h1>
        <div key={active} className="stage-slide">
          <p>{s.line}</p>
          <Link className="btn" href={s.href}>{s.name}, {rupees(s.price)}</Link>
        </div>
        <div className="stage-nav">
          {slides.map((x, i) => (
            <button key={x.src} onClick={() => go(i)} aria-label={`Show photo ${i + 1}: ${x.alt}`} aria-current={i === active}>
              <i style={i === active && mode === "live" && !paused ? { animation: `fill ${HOLD}ms linear` } : undefined} />
            </button>
          ))}
          {mode === "live" && <button className="stage-pause" onClick={() => setPaused(!paused)}>{paused ? "Play" : "Pause"}</button>}
        </div>
      </div>
    </section>
  );
}
