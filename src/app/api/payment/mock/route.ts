import { findByToken } from "@/lib/orders";
import { paymentMode } from "@/lib/razorpay";
import { completeOrder } from "@/lib/whatsapp";

// Demo only. Refuses to run once Razorpay keys are set, or in production by default.
export async function POST(req: Request) {
  const token = (await req.json().catch(() => null))?.token;
  const order = paymentMode() === "mock" && typeof token === "string" ? await findByToken(token) : undefined;
  if (order?.mode !== "mock") return Response.json({ error: "Not available." }, { status: 404 });
  await completeOrder(order.token, "mock_" + order.id);
  return Response.json({ ok: true });
}
