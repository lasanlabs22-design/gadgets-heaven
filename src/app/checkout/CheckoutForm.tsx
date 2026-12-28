"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { CartLines, useCart } from "@/components/Cart";
import { rupees } from "@/lib/catalog";
import { customerSchema, STATES } from "@/lib/validation";

type Started = { token: string; id: string; total: number; mode: "razorpay" | "mock"; keyId?: string; razorpayOrderId?: string };
type RazorpayResult = { razorpay_payment_id: string; razorpay_signature: string };
type RazorpayInstance = { open(): void; on(event: string, fn: () => void): void };
declare global { interface Window { Razorpay?: new (options: object) => RazorpayInstance } }

const loadRazorpay = () => new Promise<void>((resolve, reject) => {
  if (window.Razorpay) return resolve();
  const s = document.createElement("script");
  s.src = "https://checkout.razorpay.com/v1/checkout.js";
  s.onload = () => resolve();
  s.onerror = () => { s.remove(); reject(new Error("The payment window could not load. Check your connection and try again.")); };
  document.head.append(s);
});

async function post(url: string, data: object) {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(json.error ?? "Something went wrong. Please try again."), { fields: json.fields });
  return json;
}

const fields = [
  { name: "name", label: "Full name", autoComplete: "name" },
  { name: "phone", label: "Mobile number", autoComplete: "tel", type: "tel", hint: "The courier will call this number." },
  { name: "email", label: "Email", autoComplete: "email", type: "email", hint: "We send your order confirmation here." },
  { name: "address", label: "House number, building and street", autoComplete: "street-address", wide: true },
  { name: "landmark", label: "Landmark (optional)", wide: true },
  { name: "pincode", label: "PIN code", autoComplete: "postal-code", inputMode: "numeric" as const },
  { name: "city", label: "City or town", autoComplete: "address-level2" },
];

export function CheckoutForm() {
  const cart = useCart();
  const router = useRouter();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [demo, setDemo] = useState<Started | null>(null);
  const demoDialog = useRef<HTMLDialogElement>(null);

  const finish = (token: string) => { setDone(true); cart.clear(); router.push(`/order/${token}`); };
  const stop = (text: string) => { setBusy(false); setMessage(text); };
  const showErrors = (found: Record<string, string>) => {
    setErrors(found);
    const first = [...fields.map((f) => f.name), "state"].find((n) => found[n]);
    if (first) document.getElementById(first)?.focus();
  };

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    setMessage("");
    const customer = Object.fromEntries(new FormData(e.currentTarget));
    const parsed = customerSchema.safeParse(customer);
    if (!parsed.success) {
      const found: Record<string, string> = {};
      for (const i of parsed.error.issues) found[String(i.path[0])] ??= i.message;
      return showErrors(found);
    }
    setErrors({});
    setBusy(true);
    try {
      const order: Started = await post("/api/checkout", { items: cart.items, customer });
      if (order.mode === "mock") {
        setDemo(order);
        demoDialog.current?.showModal();
        return;
      }
      await loadRazorpay();
      const rzp = new window.Razorpay!({
        key: order.keyId, order_id: order.razorpayOrderId, amount: order.total * 100, currency: "INR",
        name: "Gadgets Heaven", description: `Order ${order.id}`, theme: { color: "#d94e00" },
        prefill: { name: parsed.data.name, contact: "+91" + parsed.data.phone, email: parsed.data.email },
        handler: async (r: RazorpayResult) => {
          // If this call fails, the webhook still confirms the order, so show the order page either way.
          await post("/api/payment/verify", { token: order.token, paymentId: r.razorpay_payment_id, signature: r.razorpay_signature }).catch(() => {});
          finish(order.token);
        },
        modal: { ondismiss: () => stop("Payment was not completed. Your cart is saved, so you can try again.") },
      });
      rzp.open();
    } catch (err) {
      const f = (err as { fields?: Record<string, string> }).fields;
      if (f) showErrors(f);
      stop((err as Error).message);
    }
  }

  async function payDemo() {
    try {
      await post("/api/payment/mock", { token: demo!.token });
      demoDialog.current?.close();
      finish(demo!.token);
    } catch (err) {
      demoDialog.current?.close();
      stop((err as Error).message);
    }
  }

  if (!cart.ready || done) return <p className="muted" role="status">{done ? "Opening your order…" : "Loading your cart…"}</p>;
  if (!cart.items.length) return <div className="empty"><p>Your cart is empty.</p><Link className="btn" href="/">See the watches</Link></div>;

  const err = (name: string) => errors[name] && <span className="err" id={`${name}-err`}>{errors[name]}</span>;
  return (
    <div className="checkout">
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
        {message && <p className="notice" role="alert">{message}</p>}
        <button className="btn wide" disabled={busy}>{busy ? "Opening payment…" : `Pay ${rupees(cart.total)}`}</button>
        <p className="muted">By paying, you agree to our <Link href="/policies/terms">terms of sale</Link> and <Link href="/policies/refunds">refund policy</Link>.</p>
      </form>

      <aside className="summary" aria-label="Order summary">
        <h2>Your order</h2>
        <CartLines />
        <p className="row"><span>Delivery</span><span>Free</span></p>
        <p className="row total"><span>Total</span><span>{rupees(cart.total)}</span></p>
        <button className="link" type="button" onClick={cart.open}>Edit cart</button>
      </aside>

      <dialog ref={demoDialog} className="modal" aria-labelledby="demo-title" onCancel={() => stop("Payment was not completed. Your cart is saved, so you can try again.")}>
        <h2 id="demo-title">Demo payment</h2>
        <p>Razorpay is not connected yet, so no money will move. Once the API keys are added, the real Razorpay window opens here.</p>
        <button className="btn wide" onClick={payDemo}>Simulate paying {demo && rupees(demo.total)}</button>
        <button className="link" onClick={() => { demoDialog.current?.close(); stop("Payment was not completed. Your cart is saved, so you can try again."); }}>Cancel payment</button>
      </dialog>
    </div>
  );
}
