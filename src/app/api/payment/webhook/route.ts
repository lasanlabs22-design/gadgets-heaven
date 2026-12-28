import { findByRazorpayId } from "@/lib/orders";
import { verifyWebhook } from "@/lib/razorpay";
import { completeOrder } from "@/lib/whatsapp";

// Confirms orders even when the customer closes the tab right after paying.
export async function POST(req: Request) {
  const raw = await req.text();
  if (!verifyWebhook(raw, req.headers.get("x-razorpay-signature") ?? "")) return new Response("Bad signature", { status: 400 });
  const event = JSON.parse(raw);
  if (event.event === "order.paid") {
    const payment = event.payload?.payment?.entity;
    const order = payment?.order_id ? await findByRazorpayId(payment.order_id) : undefined;
    if (order) await completeOrder(order.token, payment.id);
  }
  return new Response("ok");
}
