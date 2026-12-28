import { sendOrderEmails } from "@/lib/mail";
import { findByRazorpayId, markPaid } from "@/lib/orders";
import { verifyWebhook } from "@/lib/razorpay";

// Confirms orders even when the customer closes the tab right after paying.
// An error reply makes Razorpay call again later, so a failed owner email gets more chances.
export async function POST(req: Request) {
  const raw = await req.text();
  if (!verifyWebhook(raw, req.headers.get("x-razorpay-signature") ?? "")) return new Response("Bad signature", { status: 400 });
  const event = JSON.parse(raw);
  if (event.event === "order.paid") {
    const payment = event.payload?.payment?.entity;
    const order = payment?.order_id ? await findByRazorpayId(payment.order_id) : undefined;
    const paid = order && await markPaid(order.token, payment.id);
    if (paid && !(await sendOrderEmails(paid, 1))) return new Response("Owner email failed", { status: 500 });
  }
  return new Response("ok");
}
