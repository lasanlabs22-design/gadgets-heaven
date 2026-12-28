# Gadgets Heaven

Smartwatch storefront for gadgetsheaven.online. One Next.js app: pages, API routes, Razorpay checkout and WhatsApp order alerts.

## Run it

```
npm install
npm run dev
```

Open http://localhost:3000. With no keys set, checkout uses a simulated payment and shows a preview of the WhatsApp alert.

## Where things are

- Products, prices and draft products: `src/lib/catalog.ts`
- Hero slideshow: `src/app/page.tsx`, lens engine in `src/components/stage.ts`, 3D watch in `src/components/watch3d.ts`. Each slide names the `spot` where its watch sits
- Strap colours and moods: `src/components/StrapStudio.tsx`
- Policy pages: `src/lib/policies.ts`
- Images: `docs/IMAGE-PROMPTS.md`
- Orders: `src/lib/orders.ts`, saved in `data/orders.json`

## Connect Razorpay

1. Copy `.env.example` to `.env.local`. Add the test key ID and secret, then restart.
2. Once hosted, add a webhook in Razorpay for `https://gadgetsheaven.online/api/payment/webhook` with the `order.paid` event, and set the same secret in `RAZORPAY_WEBHOOK_SECRET`. This confirms orders when a customer closes the tab after paying.

## Connect WhatsApp

Set `STORE_WHATSAPP_NUMBER`. For automatic alerts, set up the WhatsApp Cloud API in a Meta developer account, using a sender number different from the owner's. Create a Utility template called `new_order_alert` and wait for approval:

```
New paid order {{1}}
Customer: {{2}}, {{3}}
Items: {{4}}
Total: {{5}}
Deliver to: {{6}}
Please pack this order.
```

Then fill in the `WHATSAPP_` values. Failed alerts are logged and marked `"alert": "failed"` on the order. They are not retried.

## Before launch

- Move orders from the JSON file to a hosted database. **The file does not work on serverless hosts such as Vercel.**
- Replace the draft policies and business details, and confirm free delivery with the client.
- Add rate limiting to `/api/checkout`.
- Make one full test payment with Razorpay test keys.
