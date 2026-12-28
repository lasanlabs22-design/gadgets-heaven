"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { combos, rupees } from "@/lib/catalog";
import { CartButton } from "./Cart";

export const Logo = () => (
  <Link href="/" className="logo" aria-label="Gadgets Heaven home">
    <svg viewBox="0 0 28 28" width="26" height="26" aria-hidden="true"><circle cx="14" cy="14" r="11" fill="none" stroke="currentColor" strokeWidth="3.4" /></svg>
    Gadgets Heaven
  </Link>
);

export function SiteHeader() {
  const home = usePathname() === "/";
  const [scrolled, setScrolled] = useState(false);
  const menu = useRef<HTMLDialogElement>(null);
  // Clear over the opening photo, solid once other content passes underneath.
  useEffect(() => {
    const check = () => setScrolled(scrollY > (home ? innerHeight * 0.6 : 24));
    check();
    addEventListener("scroll", check, { passive: true });
    return () => removeEventListener("scroll", check);
  }, [home]);
  const close = () => menu.current?.close();
  return (
    <header className={scrolled ? "site-head solid" : "site-head"}>
      <div className="wrap">
        <Logo />
        <nav aria-label="Main">
          <Link href="/#ultra-4-pro">Ultra 4 Pro</Link><Link href="/#t10-ultra">T10 Ultra</Link><Link href="/#ordering">Ordering</Link><Link href="/#questions">Questions</Link>
          <CartButton />
          <button className="menu-btn" aria-label="Open menu" aria-haspopup="dialog" onClick={() => menu.current?.showModal()}><i /><i /></button>
        </nav>
      </div>
      <dialog ref={menu} className="menu" aria-label="Menu">
        <div className="menu-in">
          <button className="link" onClick={close}>Close</button>
          <ul>
            {combos.map((c) => <li key={c.slug}><Link href={`/combos/${c.slug}`} onClick={close}>{c.name}<span>{rupees(c.price)}</span></Link></li>)}
            <li><Link href="/#ultra-4-pro" onClick={close}>Try the straps</Link></li>
            <li><Link href="/#ordering" onClick={close}>Ordering</Link></li>
            <li><Link href="/#questions" onClick={close}>Questions</Link></li>
          </ul>
        </div>
      </dialog>
    </header>
  );
}
