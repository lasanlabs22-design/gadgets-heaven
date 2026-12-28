import { HeroStage, type Slide } from "@/components/HeroStage";
import { StrapStudio } from "@/components/StrapStudio";
import { T10Chapter } from "@/components/T10Chapter";
import { getCombo } from "@/lib/catalog";
import { findImage } from "@/lib/images";

const ultra = getCombo("ultra-4-pro")!, t10 = getCombo("t10-ultra")!;
const product = (c: typeof ultra) => ({ name: c.name, price: c.price, href: `/combos/${c.slug}` });

// Photos of people in public/images/people lead the slideshow.
const people: (Omit<Slide, "src"> & { file: string })[] = [
  { file: "1", alt: "Runner checking the Ultra 4 Pro", line: "Orange for the run. Steel for the reception.", focus: [0.26, 0.5], shift: 0, ...product(ultra) },
  { file: "2", alt: "Friends comparing watch straps", line: "Seven straps in one box. Pick one for today.", focus: [0.08, 0.6], shift: 0, ...product(ultra) },
  { file: "3", alt: "Commuter reading a message on the T10 Ultra", line: "Messages on your wrist, phone in your pocket.", focus: [0.13, 0.4], shift: 0, ...product(t10) },
];
const products: Slide[] = [
  { src: "/images/products/ultra-4-pro-stage.webp", alt: "Ultra 4 Pro with its box and seven straps", line: "One smartwatch with seven straps, all in the box.", focus: [0.1, 0.8], shift: -0.07, ...product(ultra) },
  { src: "/images/products/t10-ultra-stage.webp", alt: "T10 Ultra in its open box", line: "A big 2.09″ display on a bright orange strap.", focus: [0.42, 0.75], shift: -0.2, ...product(t10) },
  { src: "/images/products/ultra-4-pro-straps.webp", alt: "Ultra 4 Pro surrounded by its seven straps", line: "Change the strap and it feels like a new watch.", focus: [0.52, 0.8], shift: -0.17, ...product(ultra) },
];

export default function Home() {
  const lead = people.flatMap(({ file, ...s }) => { const src = findImage(`people/${file}`); return src ? [{ ...s, src }] : []; });
  return (
    <>
      <HeroStage slides={lead.length ? [...lead, products[0]] : products} />
      <StrapStudio />
      <T10Chapter />
    </>
  );
}
