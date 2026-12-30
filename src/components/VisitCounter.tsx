"use client";
import { useEffect, useRef, useState } from "react";

const KEY = "gh-visit";
const LAP = [..."01234567890123456789"];

/** Counts each browser once a day, however many pages it opens. */
async function countVisit(): Promise<number> {
  const today = new Date().toDateString();
  let isNew = false;
  try { isNew = localStorage.getItem(KEY) !== today; } catch { /* storage is blocked: show the total without counting */ }
  const res = await fetch("/api/visits", { method: isNew ? "POST" : "GET" });
  if (!res.ok) throw new Error("No visit count");
  if (isNew) try { localStorage.setItem(KEY, today); } catch { /* counted again next time */ }
  return (await res.json()).count;
}
let visit: Promise<number> | undefined; // one request per page load

/** An odometer that rolls to the total when the footer comes into view. Hidden if the total is not available. */
export function VisitCounter() {
  const root = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    let dead = false;
    (visit ??= countVisit()).then((n) => !dead && setCount(n), () => !dead && setFailed(true));
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.6 });
    io.observe(root.current!);
    return () => { dead = true; io.disconnect(); };
  }, []);

  if (failed) return null;
  const digits = [...String(count ?? 0).padStart(5, "0")];
  return (
    <div ref={root} className={`visits${count !== null && seen ? " on" : ""}`}>
      <p>Visits so far{count !== null && <span className="sr">: {count.toLocaleString("en-IN")}</span>}</p>
      <div className="odometer" aria-hidden="true">
        {digits.map((d, i) => (
          <span key={digits.length - i}><i style={{ "--d": 10 + Number(d), "--i": digits.length - i } as React.CSSProperties}>{LAP.map((n, j) => <b key={j}>{n}</b>)}</i></span>
        ))}
      </div>
    </div>
  );
}
