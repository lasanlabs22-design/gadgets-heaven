// DRAFT copy. Razorpay asks for these pages before activating a live account.
// The client must confirm every commitment here before launch.
export const policies = [
  { slug: "contact", title: "Contact us", body: [
    "For help with an order, message us on WhatsApp and include your order number, which starts with GH.",
    "Business name, registered address, phone number and support email will be added here before launch.",
  ] },
  { slug: "shipping", title: "Shipping", body: [
    "Delivery is free on every combo, to all serviceable PIN codes in India.",
    "Orders are packed within 2 working days. Delivery usually takes 3 to 7 working days after that, depending on your location.",
    "If we cannot deliver to your PIN code, we will contact you and refund the full amount.",
  ] },
  { slug: "refunds", title: "Returns and refunds", body: [
    "If something arrives damaged, faulty or incorrect, message us within 7 days of delivery with your order number and a photo or video of the problem.",
    "We will arrange a replacement or a refund. Refunds go back to your original payment method, usually within 5 to 7 working days of approval.",
    "To cancel an order, message us before it is dispatched and we will refund it in full.",
  ] },
  { slug: "privacy", title: "Privacy", body: [
    "We collect your name, phone number, delivery address and, if you give it, your email. We use them to deliver your order and to help you with it.",
    "Payments are handled by Razorpay. We never see or store your card, UPI or bank details.",
    "We share your delivery details only with the services needed to complete your order, such as couriers, our payment provider and the email service that sends us your order.",
    "To see, correct or delete your details, contact us.",
  ] },
  { slug: "terms", title: "Terms of sale", body: [
    "Prices are in Indian rupees and include applicable taxes. Your order is confirmed once payment succeeds.",
    "If an item is out of stock after you have paid, we will offer a replacement or a full refund.",
    "Product pictures are for illustration. Colour and finish can vary slightly.",
  ] },
];
