import "server-only";
import { rupees } from "./catalog";
import { setAlert, type Order } from "./orders";

const itemText = (o: Order) => o.items.map((i) => `${i.qty} x ${i.name}${i.option && ` (${i.option})`}`);
const addressLines = ({ customer: c }: Order) => [c.name, c.address, c.landmark, `${c.city}, ${c.state} ${c.pincode}`].filter(Boolean);
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** The new order email to the store owner. */
export function orderEmail(o: Order) {
  const test = o.mode === "mock", c = o.customer;
  const note = test ? "TEST ORDER. No money was paid, so do not ship it." : "";
  const row = (name: string, value: string) =>
    `<tr><td style="padding:12px 16px 12px 0;color:#666;vertical-align:top;white-space:nowrap">${name}</td><td style="padding:12px 0">${value}</td></tr>`;
  return {
    subject: `${test ? "[TEST] " : ""}New order ${o.id}, ${rupees(o.total)}`,
    text: [
      ...(note ? [note, ""] : []), `New order ${o.id}`, "", ...itemText(o), `Paid: ${rupees(o.total)}`, "",
      "Deliver to:", ...addressLines(o), "", `Phone: +91 ${c.phone}`, ...(c.email ? [`Email: ${c.email}`] : []), ...(o.paymentId ? [`Payment: ${o.paymentId}`] : []),
    ].join("\n"),
    html: `<div style="font:16px/1.5 Arial,sans-serif;color:#111;background:#fff;max-width:560px;margin:0 auto;padding:24px">
${note && `<p style="margin:0 0 16px;padding:12px 16px;background:#ffe9dc;color:#111">${note}</p>`}
<p style="margin:0;color:#666">New order ${esc(o.id)}</p>
<h1 style="margin:4px 0 16px;font-size:28px;line-height:1.2">${rupees(o.total)} ${test ? "test payment" : "paid"}</h1>
<table style="width:100%;border-collapse:collapse;border-top:3px solid #ff6a14">
${row("Pack", itemText(o).map((x) => `<b>${esc(x)}</b>`).join("<br>"))}
${row("Deliver to", addressLines(o).map(esc).join("<br>"))}
${row("Phone", `<a style="color:#b43c00" href="tel:+91${esc(c.phone)}">+91 ${esc(c.phone)}</a>`)}
${c.email ? row("Email", `<a style="color:#b43c00" href="mailto:${esc(c.email)}">${esc(c.email)}</a>`) : ""}
${o.paymentId ? row("Payment", esc(o.paymentId)) : ""}
</table></div>`,
  };
}

async function send(o: Order, tries: number): Promise<"sent" | "preview" | "failed"> {
  const key = process.env.RESEND_API_KEY, from = process.env.MAIL_FROM, to = process.env.ORDER_EMAIL;
  if (!key || !from || !to) {
    if (o.mode === "mock") return "preview";
    console.error(`Order ${o.id} is paid but email is not set up. Fill in RESEND_API_KEY, MAIL_FROM and ORDER_EMAIL.`);
    return "failed";
  }
  for (let n = 1; n <= tries; n++) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        // With the same key, Resend sends the email once however often we ask in 24 hours.
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}`, "Idempotency-Key": `new-order/${o.id}` },
        body: JSON.stringify({ from, to: to.split(",").map((x) => x.trim()).filter(Boolean), ...orderEmail(o) }),
        signal: AbortSignal.timeout(4_000),
      });
      if (res.ok) return "sent";
      console.error(`Order email failed for ${o.id}, try ${n}: ${res.status} ${await res.text()}`);
      if (res.status < 500 && res.status !== 429 && res.status !== 409) break; // wrong key or address: trying again now cannot help
    } catch (e) {
      console.error(`Order email failed for ${o.id}, try ${n}`, e);
    }
    if (n < tries) await new Promise((r) => setTimeout(r, n * 1500));
  }
  return "failed";
}

/** Emails the owner unless that already happened. Returns false if the email still has to go out. */
export async function alertOwner(o: Order, tries = 3) {
  if (o.alert === "sent") return true;
  const alert = await send(o, tries);
  await setAlert(o.token, alert);
  return alert !== "failed";
}
