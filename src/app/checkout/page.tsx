import type { Metadata } from "next";
import { CheckoutForm } from "./CheckoutForm";
export const metadata: Metadata = { title: "Checkout", robots: { index: false } };
export default function Page() {
  return <div className="wrap page"><h1>Checkout</h1><CheckoutForm /></div>;
}
