import { HeroStage, type Slide } from "@/components/HeroStage";
import { StrapStudio } from "@/components/StrapStudio";
import { T10Chapter } from "@/components/T10Chapter";
import { getCombo } from "@/lib/catalog";
import { findImage } from "@/lib/images";

const questions = [
  ["Which phones do the watches work with?", "The Ultra 4 Pro works with Android phones and iPhones through its app. The QR code for the app is in the manual."],
  ["Do I get all seven straps?", "Yes. Every Ultra 4 Pro box has the watch, all seven straps, a charging cable and a manual."],
  ["How do I pay?", "You do not pay on this website. Once we have your order, we contact you to confirm it and arrange payment."],
  ["What if something arrives damaged?", "Message us on WhatsApp within 7 days with a photo or video. We will replace it or refund you."],
];

const ultra = getCombo("ultra-4-pro")!, t10 = getCombo("t10-ultra")!;
const product = (c: typeof ultra) => ({ name: c.name, price: c.price, href: `/combos/${c.slug}` });

// Photos of people in public/images/people lead the slideshow.
const people: (Omit<Slide, "src"> & { file: string })[] = [
  { file: "1", alt: "Runner checking the Ultra 4 Pro", line: "Orange for the run. Steel for the reception.", focus: [0.26, 0.5], shift: 0, spot: [0.331, 0.704], land: { width: 0.098, turn: [-0.06, 0.3, 0.2] }, ...product(ultra) },
  { file: "2", alt: "Friends comparing watch straps", line: "Seven straps in one box. Pick one for today.", focus: [0.08, 0.6], shift: 0, spot: [0.28, 0.72], ...product(ultra) },
  { file: "3", alt: "Commuter reading a message on the T10 Ultra", line: "Messages on your wrist, phone in your pocket.", focus: [0.13, 0.4], shift: 0, spot: [0.4, 0.61], ...product(t10) },
];
const products: Slide[] = [
  { src: "/images/products/ultra-4-pro-stage.webp", alt: "Ultra 4 Pro with its box and seven straps", line: "One smartwatch with seven straps, all in the box.", focus: [0.1, 0.8], shift: -0.07, spot: [0.24, 0.68], ...product(ultra) },
  { src: "/images/products/t10-ultra-stage.webp", alt: "T10 Ultra in its open box", line: "A big 2.09″ display on a bright orange strap.", focus: [0.42, 0.75], shift: -0.2, spot: [0.45, 0.6], ...product(t10) },
  { src: "/images/products/ultra-4-pro-straps.webp", alt: "Ultra 4 Pro surrounded by its seven straps", line: "Change the strap and it feels like a new watch.", focus: [0.52, 0.8], shift: -0.17, spot: [0.52, 0.6], ...product(ultra) },
];

export default function Home() {
  const lead = people.flatMap(({ file, ...s }) => { const src = findImage(`people/${file}`); return src ? [{ ...s, src }] : []; });
  return (
    <>
      <HeroStage slides={lead.length ? [...lead, products[0]] : products} />
      <StrapStudio />
      <T10Chapter />
      <section className="wrap section split" id="ordering">
        <h2>From cart to doorstep</h2>
        <ol className="steps">
          <li><h3>Pick your watch</h3><p>Add it to your cart and enter your delivery address.</p></li>
          <li><h3>Send it on WhatsApp</h3><p>Your order opens in WhatsApp, already written out. Just press Send.</p></li>
          <li><h3>We contact you</h3><p>We confirm your order, delivery and payment with you directly.</p></li>
        </ol>
      </section>
      <section className="wrap section split" id="questions">
        <h2>Before you order</h2>
        <div>{questions.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
      </section>
    </>
  );
}
