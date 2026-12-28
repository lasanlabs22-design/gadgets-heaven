import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

const keyId = process.env.RAZORPAY_KEY_ID;
const keySecret = process.env.RAZORPAY_KEY_SECRET;

/** null means payments are not configured, and checkout must refuse the order. */
export function paymentMode(): "razorpay" | "mock" | null {
  if (keyId && keySecret) return "razorpay";
  if (process.env.NODE_ENV !== "production" || process.env.ALLOW_MOCK_PAYMENTS === "true") return "mock";
  return null;
}

export async function createRazorpayOrder(totalRupees: number, receipt: string): Promise<string> {
  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Basic " + Buffer.from(`${keyId}:${keySecret}`).toString("base64"),
    },
    body: JSON.stringify({ amount: totalRupees * 100, currency: "INR", receipt, payment_capture: 1 }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new Error(`Razorpay order failed: ${res.status} ${await res.text()}`);
  return (await res.json()).id;
}

function matches(payload: string, secret: string | undefined, signature: string) {
  if (!secret) return false;
  const expected = Buffer.from(createHmac("sha256", secret).update(payload).digest("hex"));
  const given = Buffer.from(signature);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

export const verifyPayment = (orderId: string, paymentId: string, signature: string) =>
  matches(`${orderId}|${paymentId}`, keySecret, signature);
export const verifyWebhook = (rawBody: string, signature: string) =>
  matches(rawBody, process.env.RAZORPAY_WEBHOOK_SECRET, signature);
