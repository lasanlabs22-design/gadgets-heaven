import { z } from "zod";
import { findByToken } from "@/lib/orders";
import { verifyPayment } from "@/lib/razorpay";
import { completeOrder } from "@/lib/whatsapp";

const body = z.object({ token: z.string(), paymentId: z.string(), signature: z.string() });

export async function POST(req: Request) {
  const p = body.safeParse(await req.json().catch(() => null));
  const order = p.success ? await findByToken(p.data.token) : undefined;
  if (!p.success || !order?.razorpayOrderId || !verifyPayment(order.razorpayOrderId, p.data.paymentId, p.data.signature))
    return Response.json({ error: "Payment could not be verified." }, { status: 400 });
  await completeOrder(order.token, p.data.paymentId);
  return Response.json({ ok: true });
}
