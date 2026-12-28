"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { getCombo, rupees } from "@/lib/catalog";
import { AddButton } from "./Cart";
import { usePin } from "./usePin";

const straps = [
  { id: "orange-ocean", word: "Orange", name: "Orange ribbed", when: "for the trail", bg: "#2b0f03", glow: "#a33c06", ink: "#fff", dot: "#ff6a14" },
  { id: "black-ocean", word: "Black", name: "Black ribbed", when: "for the gym", bg: "#f25c05", glow: "#ff8a35", ink: "#120700", dot: "#17171a" },
  { id: "starlight-ocean", word: "Cream", name: "Cream ribbed", when: "for Sunday brunch", bg: "#3d2c1e", glow: "#8a6a4a", ink: "#fff", dot: "#e6dccb" },
  { id: "blue-sport", word: "Blue", name: "Blue sport", when: "for the weekend", bg: "#8fbbe0", glow: "#d3e8f8", ink: "#06182b", dot: "#234e7a" },
  { id: "pink-sport", word: "Pink", name: "Pink sport", when: "for the evening out", bg: "#5a1626", glow: "#a8425a", ink: "#fff", dot: "#efc2b8" },
  { id: "black-sport", word: "Classic", name: "Black sport", when: "for the office", bg: "#a9adb6", glow: "#eceef2", ink: "#0d0e11", dot: "#2a2a2d" },
  { id: "steel-link", word: "Steel", name: "Steel link", when: "for the wedding", bg: "#0b0d12", glow: "#39424f", ink: "#fff", dot: "#aeb3ba" },
];

export function StrapStudio() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const combo = getCombo("ultra-4-pro")!;
  usePin(root, (p) => setActive(Math.min(straps.length - 1, Math.floor(p * straps.length))));

  const show = (i: number) => {
    const el = root.current!;
    scrollTo({ top: el.offsetTop + ((i + 0.5) / straps.length) * (el.offsetHeight - innerHeight), behavior: "smooth" });
  };
  const s = straps[active];
  return (
    <section ref={root} className="studio" id="ultra-4-pro" style={{ "--bg": s.bg, "--glow": s.glow, "--ink": s.ink } as React.CSSProperties}>
      <div className="studio-pin">
        <div className="studio-word" aria-hidden="true">{straps.map((x, i) => <span key={x.id} className={i === active ? "on" : i < active ? "past" : ""}>{x.word}</span>)}</div>
        <div className="studio-watch" aria-hidden="true">
          {straps.map((x, i) => (
            <div key={x.id} className={i === active ? "strap on" : "strap"}>
              <i style={{ backgroundImage: `url(/images/straps/${x.id}.webp)` }} /><i style={{ backgroundImage: `url(/images/straps/${x.id}.webp)` }} />
            </div>
          ))}
          <div className="head" />
        </div>
        <div className="wrap studio-copy">
          <div>
            <h2>Seven straps. One&nbsp;watch.</h2>
            <p className="studio-now" aria-live="polite"><b>{s.name}</b> {s.when}</p>
          </div>
          <div className="studio-buy">
            <p className="big-price">{rupees(combo.price)}</p>
            <p>{combo.name} with all seven straps, a charging cable and a manual.</p>
            <div className="btns"><AddButton slug={combo.slug} /><Link className="btn ghost" href={`/combos/${combo.slug}`}>Details</Link></div>
          </div>
          <div className="swatches" role="group" aria-label="Choose a strap to preview">
            {straps.map((x, i) => <button key={x.id} aria-label={x.name} aria-pressed={i === active} onClick={() => show(i)} style={{ "--dot": x.dot } as React.CSSProperties} />)}
          </div>
        </div>
      </div>
    </section>
  );
}
