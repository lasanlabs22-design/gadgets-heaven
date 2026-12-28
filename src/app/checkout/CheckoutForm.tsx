"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CartLines, useCart } from "@/components/Cart";
import { rupees } from "@/lib/catalog";
import { chatLink, newOrderId, orderMessage, ownerPhone } from "@/lib/order";
import { customerSchema, STATES } from "@/lib/validation";

const fields = [
  { name: "name", label: "Full name", autoComplete: "name" },
  { name: "phone", label: "Mobile number", autoComplete: "tel", type: "tel", hint: "We will contact you on this number." },
  { name: "email", label: "Email (optional)", autoComplete: "email", type: "email" },
  { name: "address", label: "House number, building and street", autoComplete: "street-address", wide: true },
  { name: "landmark", label: "Landmark (optional)", wide: true },
  { name: "pincode", label: "PIN code", autoComplete: "postal-code", inputMode: "numeric" as const },
  { name: "city", label: "City or town", autoComplete: "address-level2" },
];

export function CheckoutForm() {
  const cart = useCart();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [step, setStep] = useState<"form" | "send" | "done">("form");
  const [copied, setCopied] = useState(false);
  const id = useRef("");
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (step === "form") return;
    heading.current?.focus({ preventScroll: true });
    scrollTo({ top: 0, behavior: "instant" });
  }, [step]);

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const parsed = customerSchema.safeParse(Object.fromEntries(new FormData(e.currentTarget)));
    if (!parsed.success) {
      const found: Record<string, string> = {};
      for (const i of parsed.error.issues) found[String(i.path[0])] ??= i.message;
      setErrors(found);
      const first = [...fields.map((f) => f.name), "state"].find((n) => found[n]);
      if (first) document.getElementById(first)?.focus();
      return;
    }
    setErrors({});
    setCopied(false);
    id.current ||= newOrderId();
    const text = orderMessage(id.current, cart.items, parsed.data);
    setMessage(text);
    setStep("send");
    // Some in-app browsers block new tabs, so fall back to this one.
    const tab = window.open(chatLink(text), "_blank");
    if (tab) tab.opener = null;
    else location.href = chatLink(text);
  }

  if (step === "done") return (
    <div className="after">
      <h2 ref={heading} tabIndex={-1}>Thank you. We will contact you soon.</h2>
      <p className="lead">We will confirm your order, delivery and payment with you directly. Your order number is <b>{id.current}</b>.</p>
      <Link className="btn" href="/">Back to the watches</Link>
    </div>
  );
  if (!cart.ready) return <p className="muted" role="status">Loading your cart…</p>;
  if (!cart.items.length) return <div className="empty"><p>Your cart is empty.</p><Link className="btn" href="/">See the watches</Link></div>;

  const err = (name: string) => errors[name] && <span className="err" id={`${name}-err`}>{errors[name]}</span>;
  return (
    <>
      {step === "send" && (
        <div className="after">
          <h2 ref={heading} tabIndex={-1}>Now press Send in WhatsApp</h2>
          <p className="lead">Your order is written out in a chat with us. It reaches us only after you press Send there.</p>
          <div className="btns">
            <a className="btn" href={chatLink(message)} target="_blank" rel="noreferrer">Open WhatsApp again</a>
            <button className="btn ghost" onClick={() => { setStep("done"); cart.clear(); }}>I have sent it</button>
          </div>
          <button className="link" onClick={() => setStep("form")}>Change my details</button>
          <pre>{message.replaceAll("*", "")}</pre>
          <p className="muted">No WhatsApp? Call us on <a href={`tel:${ownerPhone.replaceAll(" ", "")}`}>{ownerPhone}</a> or copy your order and send it as a text message.</p>
          <button className="link" onClick={() => navigator.clipboard.writeText(message.replaceAll("*", "")).then(() => setCopied(true), () => {})}><span aria-live="polite">{copied ? "Copied" : "Copy my order"}</span></button>
        </div>
      )}
      {/* Kept on the page while hidden, so going back keeps what was typed. */}
      <div className="checkout" hidden={step !== "form"}>
        <form onSubmit={submit} noValidate>
          <h2>Delivery details</h2>
          <div className="form-grid">
            {fields.map(({ name, label, hint, wide, ...input }) => (
              <div key={name} className={wide ? "field wide-f" : "field"}>
                <label htmlFor={name}>{label}</label>
                <input id={name} name={name} {...input} aria-invalid={!!errors[name]} aria-describedby={errors[name] ? `${name}-err` : hint ? `${name}-hint` : undefined} />
                {err(name) || (hint && <span className="muted" id={`${name}-hint`}>{hint}</span>)}
              </div>
            ))}
            <div className="field wide-f">
              <label htmlFor="state">State</label>
              <select id="state" name="state" defaultValue="" autoComplete="address-level1" aria-invalid={!!errors.state} aria-describedby={errors.state ? "state-err" : undefined}>
                <option value="" disabled>Choose a state</option>
                {STATES.map((s) => <option key={s}>{s}</option>)}
              </select>
              {err("state")}
            </div>
          </div>
          <button className="btn wide">Send order on WhatsApp</button>
          <p className="muted">Nothing to pay now. We will contact you to confirm your order and payment. By ordering, you agree to our <Link href="/policies/terms">terms of sale</Link> and <Link href="/policies/refunds">refund policy</Link>.</p>
        </form>

        <aside className="summary" aria-label="Order summary">
          <h2>Your order</h2>
          <CartLines />
          <p className="row"><span>Delivery</span><span>Free</span></p>
          <p className="row total"><span>Total</span><span>{rupees(cart.total)}</span></p>
          <button className="link" type="button" onClick={cart.open}>Edit cart</button>
        </aside>
      </div>
    </>
  );
}
