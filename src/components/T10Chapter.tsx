"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { getCombo, rupees } from "@/lib/catalog";
import { AddButton } from "./Cart";
import { usePin } from "./usePin";

export function T10Chapter() {
  const root = useRef<HTMLElement>(null);
  const combo = getCombo("t10-ultra")!;
  usePin(root, (p) => root.current?.style.setProperty("--p", p.toFixed(4)));
  return (
    <section ref={root} className="t10" id="t10-ultra">
      <div className="t10-pin">
        <div className="t10-photo"><Image src={combo.photos[1].src} alt={combo.photos[1].alt} fill sizes="(max-width: 860px) 100vw, 64vw" quality={92} /></div>
        <div className="wrap t10-copy">
          <p className="t10-size" aria-hidden="true">2.09″</p>
          <h2>{combo.name}</h2>
          <p className="lead">{combo.description}</p>
          <ul className="rules">{combo.highlights.slice(1).map((h) => <li key={h}>{h}</li>)}</ul>
          <div className="t10-buy"><p className="big-price">{rupees(combo.price)}</p><div className="btns"><AddButton slug={combo.slug} /><Link className="btn ghost" href={`/combos/${combo.slug}`}>Details</Link></div></div>
        </div>
      </div>
    </section>
  );
}
