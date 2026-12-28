import { after } from "next/server";
import { z } from "zod";
import { sendOrderEmails } from "@/lib/mail";
import { findByToken, markPaid } from "@/lib/orders";
import { verifyPayment } from "@/lib/razorpay";

const body = z.object({ token: z.string(), paymentId: z.string(), signature: z.string() });

export async function POST(req: Request) {
  const p = body.safeParse(await req.json().catch(() => null));
  const order = p.success ? await findByToken(p.data.token) : undefined;
  if (!p.success || !order?.razorpayOrderId || !verifyPayment(order.razorpayOrderId, p.data.paymentId, p.data.signature))
    return Response.json({ error: "Payment could not be verified." }, { status: 400 });
  const paid = await markPaid(order.token, p.data.paymentId);
  // The customer does not wait for the emails. If the owner email fails, the webhook tries again.
  if (paid) after(() => sendOrderEmails(paid));
  return Response.json({ ok: true });
}
