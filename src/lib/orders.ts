import "server-only";
import { randomBytes } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { getCombo } from "./catalog";
import type { CartItem, Customer } from "./validation";

// POC storage: a JSON file. It works on one long-running server only.
// Before launch, reimplement these functions on a hosted database.

export type MailStatus = "sent" | "preview" | "failed";

export type Order = {
  id: string; // shown to people
  token: string; // unguessable, used in the order page URL
  createdAt: string;
  status: "pending" | "paid";
  items: { name: string; contents: string; optionLabel: string; option: string; qty: number; price: number }[];
  total: number; // rupees
  customer: Customer;
  mode: "razorpay" | "mock";
  razorpayOrderId?: string;
  paymentId?: string;
  paidAt?: string;
  alert?: MailStatus; // email to the owner
  receipt?: MailStatus; // email to the customer
};

const FILE = path.join(process.cwd(), "data", "orders.json");
// Kept on globalThis because each route can be bundled separately.
const shared = globalThis as unknown as { __orderQueue?: Promise<unknown> };

async function load(): Promise<Order[]> {
  try {
    return JSON.parse(await readFile(FILE, "utf8"));
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw e;
  }
}

/** Runs one read-modify-write at a time so concurrent requests cannot lose orders. */
function mutate<T>(fn: (orders: Order[]) => T): Promise<T> {
  const run = (shared.__orderQueue ?? Promise.resolve()).catch(() => {}).then(async () => {
    const orders = await load();
    const result = fn(orders);
    await mkdir(path.dirname(FILE), { recursive: true });
    await writeFile(FILE + ".tmp", JSON.stringify(orders, null, 2));
    await rename(FILE + ".tmp", FILE);
    return result;
  });
  shared.__orderQueue = run;
  return run;
}

export function buildOrder(items: CartItem[], customer: Customer, mode: Order["mode"]): Order {
  const lines = items.map((i) => {
    const c = getCombo(i.slug)!;
    return {
      name: c.name, contents: c.box.join(", "),
      optionLabel: c.option?.label ?? "", option: i.option, qty: i.qty, price: c.price,
    };
  });
  return {
    id: "GH-" + randomBytes(4).toString("hex").toUpperCase(),
    token: randomBytes(18).toString("base64url"),
    createdAt: new Date().toISOString(),
    status: "pending",
    items: lines,
    total: lines.reduce((n, l) => n + l.price * l.qty, 0),
    customer,
    mode,
  };
}

export const saveOrder = (order: Order) => mutate((all) => void all.push(order));
export const findByToken = async (token: string) => (await load()).find((o) => o.token === token);
export const findByRazorpayId = async (id: string) => (await load()).find((o) => o.razorpayOrderId === id);

/** Safe to call twice, from the browser callback and the webhook. The first payment is kept. */
export const markPaid = (token: string, paymentId: string) =>
  mutate((all) => {
    const o = all.find((x) => x.token === token);
    if (!o) return null;
    if (o.status !== "paid") {
      o.status = "paid";
      o.paymentId = paymentId;
      o.paidAt = new Date().toISOString();
    }
    return structuredClone(o);
  });

export const setMail = (token: string, kind: "alert" | "receipt", status: MailStatus) =>
  mutate((all) => {
    const o = all.find((x) => x.token === token);
    if (o && o[kind] !== "sent") o[kind] = status;
  });
