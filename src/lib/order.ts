import { getCombo, rupees } from "./catalog";
import type { CartItem, Customer } from "./validation";

/** The owner's WhatsApp number, with country code. Every order goes here. */
const OWNER = "918073839445";
export const ownerPhone = "+91 80738 39445";
export const chatLink = (text = "") => `https://wa.me/${OWNER}${text && `?text=${encodeURIComponent(text)}`}`;

/** A short number both sides can quote. It leaves out letters and digits that look alike. */
export const newOrderId = () =>
  "GH-" + Array.from(crypto.getRandomValues(new Uint8Array(6)), (n) => "23456789ABCDEFGHJKMNPQRSTUVWXYZ"[n % 31]).join("");

/** The WhatsApp message to the owner. Asterisks make text bold there. */
export function orderMessage(id: string, items: CartItem[], c: Customer) {
  const lines = items.map((i) => {
    const combo = getCombo(i.slug)!;
    return { text: `${i.qty} x ${combo.name}${i.option && ` (${i.option})`}`, amount: combo.price * i.qty };
  });
  return [
    `*New order ${id}*`, "",
    ...lines.map((l) => `${l.text}, ${rupees(l.amount)}`),
    `*Total: ${rupees(lines.reduce((n, l) => n + l.amount, 0))}*`, "",
    "*Customer*", c.name, `+91 ${c.phone}`, ...(c.email ? [c.email] : []), "",
    "*Deliver to*", c.address, ...(c.landmark ? [`Landmark: ${c.landmark}`] : []), `${c.city}, ${c.state} ${c.pincode}`,
  ].join("\n");
}
