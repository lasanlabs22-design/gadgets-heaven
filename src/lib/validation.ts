import { z } from "zod";
import { getCombo, MAX_QTY, validOption } from "./catalog";

export const STATES = [
  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chandigarh",
  "Chhattisgarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa", "Gujarat", "Haryana",
  "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka", "Kerala", "Ladakh", "Lakshadweep",
  "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Puducherry",
  "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand",
  "West Bengal",
] as const;

const line = (min: number, max: number, message: string) =>
  z.string().transform((s) => s.replace(/\s+/g, " ").trim()).pipe(z.string().min(min, message).max(max, `Keep this under ${max} characters`));

export const customerSchema = z.object({
  name: line(2, 80, "Enter your full name"),
  phone: z.string()
    .transform((s) => s.replace(/[\s-]/g, "").replace(/^(\+91|91(?=\d{10}$)|0)/, ""))
    .pipe(z.string().regex(/^[6-9]\d{9}$/, "Enter a 10-digit Indian mobile number")),
  email: z.string().trim().pipe(z.email("Enter a valid email for your order confirmation")),
  address: line(8, 200, "Enter your house number, building and street"),
  landmark: line(0, 100, ""),
  city: line(2, 60, "Enter your city or town"),
  state: z.enum(STATES, "Choose your state"),
  pincode: z.string().trim().regex(/^[1-9]\d{5}$/, "Enter a 6-digit PIN code"),
});
export type Customer = z.infer<typeof customerSchema>;

export const itemSchema = z
  .object({ slug: z.string(), option: z.string(), qty: z.number().int().min(1).max(MAX_QTY) })
  .refine((i) => { const c = getCombo(i.slug); return !!c && validOption(c, i.option); }, "This item is no longer available");
export type CartItem = z.infer<typeof itemSchema>;

export const checkoutSchema = z.object({
  items: z.array(itemSchema).min(1, "Your cart is empty").max(20),
  customer: customerSchema,
});
