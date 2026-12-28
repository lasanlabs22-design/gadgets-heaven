import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { rupees } from "@/lib/catalog";
import { customerChatLink } from "@/lib/contact";
import { customerEmail, ownerEmail } from "@/lib/mail";
import { findByToken } from "@/lib/orders";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Your order", robots: { index: false }, referrer: "no-referrer" };

export default async function OrderPage({ params }: { params: Promise<{ token: string }> }) {
  const o = await findByToken((await params).token);
  if (!o) notFound();
  const c = o.customer;
  const paid = o.status === "paid";
  return (
    <div className="wrap page order">
      <div>
        <h1>{paid ? "Order confirmed" : "Waiting for payment"}</h1>
        <p className="lead">{paid
          ? `Thanks, ${c.name}. We have your payment and will start packing.`
          : "We have not received confirmation of your payment yet. If you have just paid, refresh this page in a minute. Please do not pay twice."}</p>
        {paid && c.email && (!o.receipt || o.receipt === "sent") && <p className="muted sent-to">Your confirmation email is going to {c.email}.</p>}
        <dl className="facts">
          <div><dt>Order number</dt><dd>{o.id}</dd></div>
          <div><dt>Delivering to</dt><dd>{c.name}, +91 {c.phone}<br />{c.address}{c.landmark && `, ${c.landmark}`}<br />{c.city}, {c.state} {c.pincode}</dd></div>
        </dl>
        <a className="btn" href={customerChatLink(o)} target="_blank" rel="noreferrer">Ask about this order on WhatsApp</a>
      </div>
      <aside className="summary" aria-label="Order summary">
        <h2>Your order</h2>
        <ul className="lines">{o.items.map((i) => (
          <li key={i.name + i.option}><div className="row"><strong>{i.name}</strong><span>{rupees(i.price * i.qty)}</span></div>
            <p className="muted">{i.contents}<br />{i.option && `${i.optionLabel}: ${i.option}. `}Quantity {i.qty}</p></li>
        ))}</ul>
        <p className="row total"><span>{paid ? "Paid" : "Total"}</span><span>{rupees(o.total)}</span></p>
      </aside>
      {o.mode === "mock" && o.alert === "preview" && (
        <section className="preview" aria-labelledby="pv">
          <h2 id="pv">Demo: the two emails</h2>
          <p className="muted">Email is not connected yet, so nothing was sent. Once it is, these go out automatically after each payment.</p>
          <div className="mails"><div><h3>To the store owner</h3><pre>{ownerEmail(o).text}</pre></div>{c.email && <div><h3>To the customer</h3><pre>{customerEmail(o).text}</pre></div>}</div>
        </section>
      )}
    </div>
  );
}
