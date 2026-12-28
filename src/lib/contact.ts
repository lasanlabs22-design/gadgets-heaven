import "server-only";
import type { Order } from "./orders";

const storeNumber = (process.env.STORE_WHATSAPP_NUMBER || "910000000000").replace(/\D/g, "");

/** Prefilled chat from the customer to the store, for help with an order. */
export const customerChatLink = (o: Order) =>
  `https://wa.me/${storeNumber}?text=${encodeURIComponent(`Hi, I have a question about my order ${o.id}.`)}`;
