# Gadgets Heaven

Smartwatch storefront for gadgetsheaven.online. A Next.js site: orders open in WhatsApp as a ready-written message to the owner. The only thing kept on a server is the visit total.

## Run it

```
npm install
npm run dev
```

Open http://localhost:3000.

## Where things are

- Products, prices and draft products: `src/lib/catalog.ts`
- Hero slideshow: `src/app/page.tsx`, lens engine in `src/components/stage.ts`, 3D watch in `src/components/watch3d.ts`. Each slide names the `spot` where its watch sits
- Strap colours and moods: `src/components/StrapStudio.tsx`
- Policy pages: `src/lib/policies.ts`
- Images: `docs/IMAGE-PROMPTS.md`
- Pictures for shared links: `public/images/share/<product slug>.jpg`, 1200 x 630. Every live product needs one
- Order message and the owner's number: `src/lib/order.ts`
- Visit counter in the footer: `src/components/VisitCounter.tsx`, total in `src/lib/visits.ts`
- Logo: `public/logo.svg` for dark backgrounds, `src/app/icon.svg` for the browser tab

## How an order works

1. The customer fills in the checkout page and presses "Send order on WhatsApp".
2. WhatsApp opens a chat with the owner, with the items, total, phone number and address filled in.
3. The customer presses Send, and the owner contacts them to confirm and arrange payment.

No order details are stored on the site. Customers can edit the message before they send it, so check the total against the price list.

Online payment (Razorpay) and order emails (Resend) were built and then taken out. The last version with both is commit `8f18bd1`.

## Visit counter

Each browser counts once a day. The total is stored in Upstash Redis:

1. In the Vercel project, open Storage, create an Upstash Redis database on the free plan and connect it to the project.
2. Redeploy. Vercel adds `KV_REST_API_URL` and `KV_REST_API_TOKEN` by itself.

Until then the counter stays hidden on the live site. On a laptop it counts in memory and starts again with the server.

## Before launch

- Replace the draft policies and business details, and confirm free delivery with the client.
