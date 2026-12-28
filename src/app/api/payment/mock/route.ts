import { sendOrderEmails } from "@/lib/mail";
import { findByToken, markPaid } from "@/lib/orders";
import { paymentMode } from "@/lib/razorpay";

// Demo only. Refuses to run once Razorpay keys are set, or in production by default.
export async function POST(req: Request) {
  const token = (await req.json().catch(() => null))?.token;
  const order = paymentMode() === "mock" && typeof token === "string" ? await findByToken(token) : undefined;
  if (order?.mode !== "mock") return Response.json({ error: "Not available." }, { status: 404 });
  const paid = await markPaid(order.token, "mock_" + order.id);
  if (paid) await sendOrderEmails(paid);
  return Response.json({ ok: true });
}
