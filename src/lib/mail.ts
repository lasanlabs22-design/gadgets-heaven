import "server-only";
import { rupees } from "./catalog";
import { setMail, type MailStatus, type Order } from "./orders";

type Mail = { subject: string; text: string; html: string };

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
const itemText = (o: Order) => o.items.map((i) => `${i.qty} x ${i.name}${i.option && ` (${i.option})`}`);
const addressLines = ({ customer: c }: Order) => [c.name, c.address, c.landmark, `${c.city}, ${c.state} ${c.pincode}`].filter(Boolean);
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const link = (href: string, label: string) => `<a style="color:#b43c00" href="${esc(href)}">${esc(label)}</a>`;

// Email apps ignore stylesheets, so the styles sit on each element.
function layout({ note, small, title, rows, end = "" }: { note: string; small: string; title: string; rows: [string, string][]; end?: string }) {
  const cells = rows.map(([name, value]) =>
    `<tr><td style="padding:12px 16px 12px 0;color:#666;vertical-align:top;white-space:nowrap">${name}</td><td style="padding:12px 0">${value}</td></tr>`);
  return `<div style="font:16px/1.5 Arial,sans-serif;color:#111;background:#fff;max-width:560px;margin:0 auto;padding:24px">
${note && `<p style="margin:0 0 16px;padding:12px 16px;background:#ffe9dc;color:#111">${note}</p>`}
<p style="margin:0;color:#666">${small}</p>
<h1 style="margin:4px 0 16px;font-size:28px;line-height:1.2">${title}</h1>
<table style="width:100%;border-collapse:collapse;border-top:3px solid #ff6a14">${cells.join("")}</table>${end}</div>`;
}

/** To the store owner: what to pack and where to send it. */
export function ownerEmail(o: Order): Mail {
  const test = o.mode === "mock", c = o.customer;
  const note = test ? "TEST ORDER. No money was paid, so do not ship it." : "";
  const rows: [string, string][] = [
    ["Pack", itemText(o).map((x) => `<b>${esc(x)}</b>`).join("<br>")],
    ["Deliver to", addressLines(o).map(esc).join("<br>")],
    ["Phone", link(`tel:+91${c.phone}`, `+91 ${c.phone}`)],
  ];
  if (c.email) rows.push(["Email", link(`mailto:${c.email}`, c.email)]);
  if (o.paymentId) rows.push(["Payment", esc(o.paymentId)]);
  return {
    subject: `${test ? "[TEST] " : ""}New order ${o.id}, ${rupees(o.total)}`,
    text: [
      ...(note ? [note, ""] : []), `New order ${o.id}`, "", ...itemText(o), `Paid: ${rupees(o.total)}`, "",
      "Deliver to:", ...addressLines(o), "", `Phone: +91 ${c.phone}`, ...(c.email ? [`Email: ${c.email}`] : []), ...(o.paymentId ? [`Payment: ${o.paymentId}`] : []),
    ].join("\n"),
    html: layout({ note, small: `New order ${esc(o.id)}`, title: `${rupees(o.total)} ${test ? "test payment" : "paid"}`, rows }),
  };
}

/** To the customer: their receipt. */
export function customerEmail(o: Order): Mail {
  const test = o.mode === "mock", url = `${siteUrl}/order/${o.token}`;
  const note = test ? "TEST ORDER. No money was paid and nothing will be delivered." : "";
  const lines = o.items.map((i) => `${i.qty} x ${i.name}${i.option && ` (${i.option})`}, ${rupees(i.price * i.qty)}`);
  const thanks = "We have your payment and will start packing.", help = "Questions? Reply to this email.";
  return {
    subject: `${test ? "[TEST] " : ""}Your Gadgets Heaven order ${o.id}`,
    text: [
      ...(note ? [note, ""] : []), `Thanks, ${o.customer.name}. ${thanks}`, "", `Order ${o.id}`, ...lines, `Paid: ${rupees(o.total)}`, "",
      "Delivering to:", ...addressLines(o), "", `See your order: ${url}`, help,
    ].join("\n"),
    html: layout({
      note, small: `Gadgets Heaven order ${esc(o.id)}`, title: `Thanks, ${esc(o.customer.name)}`,
      rows: [["Items", lines.map(esc).join("<br>")], ["Paid", `<b>${rupees(o.total)}</b>`], ["Delivering to", addressLines(o).map(esc).join("<br>")]],
      end: `<p style="margin:16px 0">${thanks}</p>
<p style="margin:0 0 20px"><a style="display:inline-block;padding:14px 24px;background:#ff6a14;color:#140700;font-weight:bold;text-decoration:none" href="${esc(url)}">See your order</a></p>
<p style="margin:0;color:#666">${help}</p>`,
    }),
  };
}

async function send(o: Order, kind: "alert" | "receipt", tries: number): Promise<MailStatus> {
  const key = process.env.RESEND_API_KEY, from = process.env.MAIL_FROM;
  const owner = (process.env.ORDER_EMAIL ?? "").split(",").map((x) => x.trim()).filter(Boolean);
  if (!key || !from || !owner.length) {
    if (o.mode === "mock") return "preview";
    console.error(`Order ${o.id} is paid but email is not set up. Fill in RESEND_API_KEY, MAIL_FROM and ORDER_EMAIL.`);
    return "failed";
  }
  const mail = kind === "alert" ? { to: owner, ...ownerEmail(o) } : { to: [o.customer.email], reply_to: owner, ...customerEmail(o) };
  for (let n = 1; n <= tries; n++) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        // With the same key, Resend sends the email once however often we ask in 24 hours.
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}`, "Idempotency-Key": `${kind}/${o.id}` },
        body: JSON.stringify({ from, ...mail }),
        signal: AbortSignal.timeout(4_000),
      });
      if (res.ok) return "sent";
      console.error(`Email (${kind}) failed for ${o.id}, try ${n}: ${res.status} ${await res.text()}`);
      if (res.status < 500 && res.status !== 429 && res.status !== 409) break; // wrong key or address: trying again now cannot help
    } catch (e) {
      console.error(`Email (${kind}) failed for ${o.id}, try ${n}`, e);
    }
    if (n < tries) await new Promise((r) => setTimeout(r, n * 1500));
  }
  return "failed";
}

/**
 * Emails the owner and the customer, skipping whatever was already sent.
 * Returns false only if the owner still has to hear about the order: a customer
 * who mistyped their address must not make Razorpay repeat its webhook all day.
 */
export async function sendOrderEmails(o: Order, tries = 3) {
  const one = async (kind: "alert" | "receipt") => {
    if (o[kind] === "sent" || (kind === "receipt" && !o.customer.email)) return true;
    const status = await send(o, kind, tries);
    await setMail(o.token, kind, status);
    return status !== "failed";
  };
  return (await Promise.all([one("alert"), one("receipt")]))[0];
}
