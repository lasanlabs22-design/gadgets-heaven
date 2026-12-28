# Gadgets Heaven

Smartwatch storefront for gadgetsheaven.online. One Next.js app: pages, API routes, Razorpay checkout and order emails through Resend.

## Run it

```
npm install
npm run dev
```

Open http://localhost:3000. With no keys set, checkout uses a simulated payment and shows a preview of both emails.

## Where things are

- Products, prices and draft products: `src/lib/catalog.ts`
- Hero slideshow: `src/app/page.tsx`, lens engine in `src/components/stage.ts`, 3D watch in `src/components/watch3d.ts`. Each slide names the `spot` where its watch sits
- Strap colours and moods: `src/components/StrapStudio.tsx`
- Policy pages: `src/lib/policies.ts`
- Images: `docs/IMAGE-PROMPTS.md`
- Pictures for shared links: `public/images/share/<product slug>.jpg`, 1200 x 630. Every live product needs one
- Orders: `src/lib/orders.ts`, saved in `data/orders.json`

## Connect Razorpay

1. Copy `.env.example` to `.env.local`. Add the test key ID and secret, then restart.
2. Once hosted, add a webhook in Razorpay for `https://gadgetsheaven.online/api/payment/webhook` with the `order.paid` event, and set the same secret in `RAZORPAY_WEBHOOK_SECRET`. This confirms orders when a customer closes the tab after paying.

## Connect order emails

1. Create a Resend account and an API key. Put it in `.env.local` as `RESEND_API_KEY`.
2. Add gadgetsheaven.online under Domains in Resend, then add the DNS records it shows at the domain provider and wait until it says Verified.
3. Set `MAIL_FROM` to an address on that domain, and `ORDER_EMAIL` to the owner's inbox. Separate several inboxes with commas.
4. Restart and place an order. Without Razorpay keys the email arrives marked `[TEST]`.

The owner gets one email per paid order, and the customer gets a receipt. Replies to the receipt go to `ORDER_EMAIL`, so customers can see that address. A failed email is tried three times. If the owner's email still fails, the Razorpay webhook returns an error, so Razorpay calls again later. The results are saved on the order as `alert` (owner) and `receipt` (customer).

`STORE_WHATSAPP_NUMBER` is only used for the customer's "Ask about this order" link.

## Before launch

- Move orders from the JSON file to a hosted database. **The file does not work on serverless hosts such as Vercel.**
- Replace the draft policies and business details, and confirm free delivery with the client.
- Add rate limiting to `/api/checkout`.
- Make one full test payment with Razorpay test keys.
