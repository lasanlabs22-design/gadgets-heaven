import { buildOrder, saveOrder } from "@/lib/orders";
import { createRazorpayOrder, paymentMode } from "@/lib/razorpay";
import { checkoutSchema } from "@/lib/validation";

export async function POST(req: Request) {
  const parsed = checkoutSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const i of parsed.error.issues) if (i.path[0] === "customer") fields[String(i.path[1])] ??= i.message;
    const error = Object.keys(fields).length ? "Check the highlighted fields." : "Something in your cart has changed. Remove it and add it again.";
    return Response.json({ error, fields }, { status: 400 });
  }

  const mode = paymentMode();
  if (!mode) return Response.json({ error: "Online payment is not available right now. Please try again later." }, { status: 503 });

  const order = buildOrder(parsed.data.items, parsed.data.customer, mode);
  try {
    if (mode === "razorpay") order.razorpayOrderId = await createRazorpayOrder(order.total, order.id);
    await saveOrder(order);
  } catch (e) {
    console.error(e);
    return Response.json({ error: "We could not start the payment. You have not been charged. Please try again." }, { status: 502 });
  }
  return Response.json({
    token: order.token, id: order.id, total: order.total, mode,
    keyId: mode === "razorpay" ? process.env.RAZORPAY_KEY_ID : undefined,
    razorpayOrderId: order.razorpayOrderId,
  });
}
