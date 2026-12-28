"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { combos, rupees } from "@/lib/catalog";
import { chatLink, ownerPhone } from "@/lib/order";
import { CartButton } from "./Cart";

export const Logo = ({ onClick }: { onClick?: () => void }) => (
  <Link href="/" className="logo" aria-label="Gadgets Heaven home" onClick={onClick}>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src="/logo.svg" alt="" width={726} height={358} />
  </Link>
);

// Dark photos with room for text on the left. Other products use their first photo.
const pictures: Record<string, string> = { "ultra-4-pro": "/images/products/ultra-4-pro-dark.webp", "t10-ultra": "/images/products/t10-ultra-stage.webp" };

export function SiteHeader() {
  const home = usePathname() === "/";
  const [scrolled, setScrolled] = useState(false);
  const [warm, setWarm] = useState(false);
  const menu = useRef<HTMLDialogElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const timer = useRef(0);
  // Clear over the opening photo, solid once other content passes underneath.
  useEffect(() => {
    const check = () => setScrolled(scrollY > (home ? innerHeight * 0.6 : 24));
    check();
    addEventListener("scroll", check, { passive: true });
    return () => removeEventListener("scroll", check);
  }, [home]);
  // On phones, fetch the menu photos once the page has settled, so the menu opens with them in place.
  useEffect(() => {
    if (!matchMedia("(max-width: 760px)").matches) return;
    const t = setTimeout(() => setWarm(true), 3500);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);

  const open = () => {
    clearTimeout(timer.current);
    menu.current?.classList.remove("closing");
    if (!menu.current?.open) menu.current?.showModal();
    closeBtn.current?.focus();
  };
  const shut = () => { clearTimeout(timer.current); menu.current?.classList.remove("closing"); menu.current?.close(); };
  const close = () => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return shut();
    menu.current?.classList.add("closing");
    clearTimeout(timer.current);
    timer.current = window.setTimeout(shut, 380); // matches the closing animation in globals.css
  };

  return (
    <header className={scrolled ? "site-head solid" : "site-head"}>
      <div className="wrap">
        <Logo />
        <nav aria-label="Main">
          <Link href="/#ultra-4-pro">Ultra 4 Pro</Link><Link href="/#t10-ultra">T10 Ultra</Link><Link href="/#ordering">Ordering</Link><Link href="/#questions">Questions</Link>
          <CartButton />
          <button className="menu-btn" aria-label="Open menu" aria-haspopup="dialog" onClick={open}><i /><i /></button>
        </nav>
      </div>
      <dialog ref={menu} className="menu" aria-label="Menu" onCancel={(e) => { e.preventDefault(); close(); }}>
        <div className="menu-in">
          <div className="wrap menu-top"><Logo onClick={shut} /><button ref={closeBtn} className="menu-btn menu-x" aria-label="Close menu" onClick={close}><i /><i /></button></div>
          <ul className="menu-watches">
            {combos.map((c) => (
              <li key={c.slug}><Link href={`/combos/${c.slug}`} onClick={shut}>
                <Image src={pictures[c.slug] ?? c.photos[0].src} alt="" fill sizes="(max-width: 760px) 100vw, 1px" loading={warm ? "eager" : "lazy"} />
                <b>{c.name}</b><span>{rupees(c.price)}</span>
              </Link></li>
            ))}
          </ul>
          <ul className="wrap menu-links">
            <li><Link href="/#ultra-4-pro" onClick={shut}>Try the straps</Link></li>
            <li><Link href="/#ordering" onClick={shut}>Ordering</Link></li>
            <li><Link href="/#questions" onClick={shut}>Questions</Link></li>
          </ul>
          <a className="wrap menu-chat" href={chatLink()} target="_blank" rel="noreferrer">Chat on WhatsApp<span>{ownerPhone}</span></a>
        </div>
      </dialog>
    </header>
  );
}
