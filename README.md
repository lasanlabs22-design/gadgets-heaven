# Gadgets Heaven

Smartwatch storefront for gadgetsheaven.online. A Next.js site with no backend: orders open in WhatsApp as a ready-written message to the owner.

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
- Logo: `public/logo.svg` for dark backgrounds, `src/app/icon.svg` for the browser tab

## How an order works

1. The customer fills in the checkout page and presses "Send order on WhatsApp".
2. WhatsApp opens a chat with the owner, with the items, total, phone number and address filled in.
3. The customer presses Send, and the owner contacts them to confirm and arrange payment.

Nothing is stored on the site. Customers can edit the message before they send it, so check the total against the price list.

Online payment (Razorpay) and order emails (Resend) were built and then taken out. The last version with both is commit `8f18bd1`.

## Before launch

- Replace the draft policies and business details, and confirm free delivery with the client.
