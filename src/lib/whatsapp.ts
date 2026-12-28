import "server-only";
import { rupees } from "./catalog";
import { markPaid, setAlert, type Order } from "./orders";

export const storeNumber = (process.env.STORE_WHATSAPP_NUMBER || "910000000000").replace(/\D/g, "");

const itemText = (o: Order) => o.items.map((i) => `${i.qty} x ${i.name}${i.option && ` (${i.option})`}`);
const addressText = ({ customer: c }: Order) =>
  [c.address, c.landmark, c.city, `${c.state} ${c.pincode}`].filter(Boolean).join(", ");

export const alertText = (o: Order) =>
  [
    `*New order ${o.id}*`, "", ...itemText(o), `*Paid: ${rupees(o.total)}*`, "",
    o.customer.name, `+91 ${o.customer.phone}`, addressText(o),
  ].join("\n");

/** Prefilled chat from the customer to the store. */
export const customerChatLink = (o: Order) =>
  `https://wa.me/${storeNumber}?text=${encodeURIComponent(`Hi, I have a question about my order ${o.id}.`)}`;

async function sendAlert(o: Order): Promise<Order["alert"]> {
  const id = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  if (!id || !token) return "preview";
  // Messages a business starts must use an approved template, and
  // template variables cannot contain line breaks.
  const values = [o.id, o.customer.name, `+91 ${o.customer.phone}`, itemText(o).join("; "), rupees(o.total), addressText(o)];
  try {
    const res = await fetch(`https://graph.facebook.com/${process.env.WHATSAPP_API_VERSION || "v23.0"}/${id}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: storeNumber,
        type: "template",
        template: {
          name: process.env.WHATSAPP_TEMPLATE_NAME || "new_order_alert",
          language: { code: process.env.WHATSAPP_TEMPLATE_LANG || "en" },
          components: [{ type: "body", parameters: values.map((text) => ({ type: "text", text })) }],
        },
      }),
      signal: AbortSignal.timeout(8_000),
    });
    if (res.ok) return "sent";
    console.error(`WhatsApp alert failed for ${o.id}: ${res.status} ${await res.text()}`);
  } catch (e) {
    console.error(`WhatsApp alert failed for ${o.id}`, e);
  }
  return "failed";
}

/** Safe to call from both the browser callback and the webhook. */
export async function completeOrder(token: string, paymentId: string) {
  const order = await markPaid(token, paymentId);
  if (order) await setAlert(token, await sendAlert(order));
}
