import { ownerPhone } from "./order";

// DRAFT copy.
// The client must confirm every commitment here before launch.
export const policies = [
  { slug: "contact", title: "Contact us", body: [
    `For help with an order, call or WhatsApp us on ${ownerPhone} and include your order number, which starts with GH.`,
    "Business name and registered address will be added here before launch.",
  ] },
  { slug: "shipping", title: "Shipping", body: [
    "Delivery is free on every combo, to all serviceable PIN codes in India.",
    "We contact you to confirm every order, then pack it within 2 working days. Delivery usually takes 3 to 7 working days after that, depending on your location.",
    "If we cannot deliver to your PIN code, we will tell you and refund anything you have paid.",
  ] },
  { slug: "refunds", title: "Returns and refunds", body: [
    "If something arrives damaged, faulty or incorrect, message us within 7 days of delivery with your order number and a photo or video of the problem.",
    "We will arrange a replacement or a refund. Refunds usually take 5 to 7 working days after approval.",
    "To cancel an order, message us before it is dispatched. We will refund anything you have paid.",
  ] },
  { slug: "privacy", title: "Privacy", body: [
    "We ask for your name, phone number and delivery address and, if you give it, your email. We use them to contact you about your order and deliver it.",
    "This website does not store your details. They reach us in the WhatsApp message you send, so WhatsApp’s own privacy policy applies too.",
    "The visit counter at the foot of the site keeps only a total. It stores nothing about you, and notes today’s date in your browser so you are counted once a day.",
    "We share your delivery details only with the courier who brings your order.",
    "To see, correct or delete your details, contact us.",
  ] },
  { slug: "terms", title: "Terms of sale", body: [
    "Prices are in Indian rupees and include applicable taxes. Your order is confirmed once we have contacted you and agreed delivery and payment.",
    "If an item is out of stock, we will tell you when we contact you.",
    "Product pictures are for illustration. Colour and finish can vary slightly.",
  ] },
];
