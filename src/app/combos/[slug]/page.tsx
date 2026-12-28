import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BuyBar, BuyBox } from "@/components/Cart";
import { combos, getCombo, rupees } from "@/lib/catalog";
import { shareImage } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => combos.map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = getCombo((await params).slug);
  return c ? { title: c.name, description: `${c.description} ${rupees(c.price)}.`, openGraph: { siteName: "Gadgets Heaven", type: "website", locale: "en_IN", images: [shareImage(c.slug, c.photos[0].alt)] } } : {};
}

export default async function ComboPage({ params }: Props) {
  const c = getCombo((await params).slug);
  if (!c) notFound();
  const other = combos.find((x) => x !== c);
  return (
    <div className="wrap page product">
      <div className="gallery" role="region" aria-label="Product photos" tabIndex={0}>
        {c.photos.map((p, i) => (
          <figure key={p.src} className={p.src.includes("-real") ? "real" : undefined}>
            <Image src={p.src} alt={p.alt} width={1536} height={p.src.includes("-real") ? 2048 : 1024} priority={i === 0} quality={92} sizes="(max-width: 860px) 90vw, 60vw" />
            {p.src.includes("-real") && <figcaption>The actual box, unedited.</figcaption>}
          </figure>
        ))}
      </div>
      <div className="buy-panel">
        <h1>{c.name}</h1>
        <p className="lead">{c.description}</p>
        <p className="big-price">{rupees(c.price)}</p>
        <p className="muted">Special offer while stock lasts. Free delivery.</p>
        <BuyBox slug={c.slug} />
        <h2>Highlights</h2>
        <ul className="rules">{c.highlights.map((h) => <li key={h}>{h}</li>)}</ul>
        <h2>In the box</h2>
        <ul className="rules">{c.box.map((b) => <li key={b}>{b}</li>)}</ul>
        {other && <Link className="link" href={`/combos/${other.slug}`}>See the {other.name}, {rupees(other.price)}</Link>}
      </div>
      <BuyBar slug={c.slug} />
    </div>
  );
}
