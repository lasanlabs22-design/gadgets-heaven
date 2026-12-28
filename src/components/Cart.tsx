"use client";
import Link from "next/link";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { getCombo, MAX_QTY, rupees, validOption } from "@/lib/catalog";
import type { CartItem } from "@/lib/validation";

const KEY = "gh-cart";
type Cart = {
  items: CartItem[]; ready: boolean; count: number; total: number;
  add: (slug: string, option: string) => void;
  setQty: (slug: string, option: string, qty: number) => void;
  clear: () => void; open: () => void;
};
const Ctx = createContext<Cart | null>(null);
export const useCart = () => useContext(Ctx)!;

function readCart(): CartItem[] {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "[]") as CartItem[];
    return saved.filter((i) => { const c = getCombo(i.slug); return c && validOption(c, i.option); }).filter((i) => i.qty >= 1 && i.qty <= MAX_QTY);
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    setItems(readCart());
    setReady(true);
    const sync = (e: StorageEvent) => { if (e.key === KEY) setItems(readCart()); };
    addEventListener("storage", sync);
    return () => removeEventListener("storage", sync);
  }, []);
  useEffect(() => {
    if (ready) try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* storage blocked: cart lasts for this visit */ }
  }, [items, ready]);

  const same = (i: CartItem, slug: string, option: string) => i.slug === slug && i.option === option;
  const cart: Cart = {
    items, ready,
    count: items.reduce((n, i) => n + i.qty, 0),
    total: items.reduce((n, i) => n + i.qty * getCombo(i.slug)!.price, 0),
    add: (slug, option) => setItems((all) => all.some((i) => same(i, slug, option))
      ? all.map((i) => (same(i, slug, option) ? { ...i, qty: Math.min(MAX_QTY, i.qty + 1) } : i))
      : [...all, { slug, option, qty: 1 }]),
    setQty: (slug, option, qty) => setItems((all) => qty < 1
      ? all.filter((i) => !same(i, slug, option))
      : all.map((i) => (same(i, slug, option) ? { ...i, qty: Math.min(MAX_QTY, qty) } : i))),
    clear: () => setItems([]),
    open: () => dialog.current?.showModal(),
  };
  const close = () => dialog.current?.close();

  return (
    <Ctx value={cart}>
      {children}
      <dialog ref={dialog} className="drawer" aria-labelledby="cart-title" onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
        <div className="drawer-in">
          <div className="drawer-head"><h2 id="cart-title">Your cart</h2><button className="link" onClick={close}>Close</button></div>
          {items.length === 0 ? (
            <div className="empty"><p>Your cart is empty.</p><Link className="btn" href="/" onClick={close}>See the watches</Link></div>
          ) : (
            <>
              <CartLines editable />
              <div className="drawer-foot">
                <p className="row total"><span>Total</span><span>{rupees(cart.total)}</span></p>
                <Link className="btn wide" href="/checkout" onClick={close}>Checkout</Link>
              </div>
            </>
          )}
        </div>
      </dialog>
    </Ctx>
  );
}

export function CartLines({ editable }: { editable?: boolean }) {
  const { items, setQty } = useCart();
  return (
    <ul className="lines">
      {items.map((i) => {
        const c = getCombo(i.slug)!;
        return (
          <li key={i.slug + i.option}>
            <div className="row"><strong>{c.name}</strong><span>{rupees(c.price * i.qty)}</span></div>
            <p className="muted">{c.option ? `${c.option.label}: ${i.option}` : c.tagline}{!editable && `, quantity ${i.qty}`}</p>
            {editable && (
              <div className="row">
                <div className="qty">
                  <button aria-label={`Remove one ${c.name}`} onClick={() => setQty(i.slug, i.option, i.qty - 1)}>−</button>
                  <span aria-live="polite">{i.qty}</span>
                  <button aria-label={`Add one more ${c.name}`} disabled={i.qty >= MAX_QTY} onClick={() => setQty(i.slug, i.option, i.qty + 1)}>+</button>
                </div>
                <button className="link" onClick={() => setQty(i.slug, i.option, 0)}>Remove<span className="sr"> {c.name}</span></button>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function CartButton() {
  const { count, open } = useCart();
  return <button className="cart-btn" onClick={open}>Cart{count > 0 && <span className="badge">{count}</span>}</button>;
}

export function BuyBox({ slug }: { slug: string }) {
  const combo = getCombo(slug)!;
  const [option, setOption] = useState("");
  const [error, setError] = useState(false);
  const { add, open, ready } = useCart();
  return (
    <form className="buy" id="buy" onSubmit={(e) => {
      e.preventDefault();
      if (!validOption(combo, option)) return setError(true);
      add(slug, option);
      open();
    }}>
      {combo.option && <fieldset aria-describedby={error ? "opt-err" : undefined}>
        <legend>{combo.option.label}</legend>
        <div className="chips">
          {combo.option.values.map((v) => (
            <label key={v}><input type="radio" name="option" value={v} checked={option === v} onChange={() => { setOption(v); setError(false); }} /><span>{v}</span></label>
          ))}
        </div>
        {error && <p className="err" id="opt-err" role="alert">Choose an option so we pack the right one.</p>}
      </fieldset>}
      <button className="btn wide" disabled={!ready}>Add to cart, {rupees(combo.price)}</button>
    </form>
  );
}

/** Phones only: keeps the price and button in reach while the main button is off screen. */
export function BuyBar({ slug }: { slug: string }) {
  const combo = getCombo(slug)!;
  const [show, setShow] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setShow(!e.isIntersecting));
    const form = document.querySelector(".buy");
    if (form) io.observe(form);
    return () => io.disconnect();
  }, []);
  return (
    <div className="buy-bar" hidden={!show}>
      <p><b>{combo.name}</b><span>{rupees(combo.price)}</span></p>
      {combo.option ? <a className="btn" href="#buy">Choose</a> : <AddButton slug={slug} />}
    </div>
  );
}

/** One-tap add, for products with nothing to choose. */
export function AddButton({ slug }: { slug: string }) {
  const { add, open, ready } = useCart();
  return <button className="btn" disabled={!ready} onClick={() => { add(slug, ""); open(); }}>Add to cart<span className="sr">: {getCombo(slug)!.name}</span></button>;
}
