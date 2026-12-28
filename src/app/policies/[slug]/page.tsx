import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { chatLink } from "@/lib/order";
import { policies } from "@/lib/policies";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => policies.map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return { title: policies.find((p) => p.slug === slug)?.title };
}
export default async function Policy({ params }: Props) {
  const { slug } = await params;
  const policy = policies.find((p) => p.slug === slug);
  if (!policy) notFound();
  return <article className="wrap page prose"><h1>{policy.title}</h1>{policy.body.map((t) => <p key={t}>{t}</p>)}
    {slug === "contact" && <a className="btn" href={chatLink()} target="_blank" rel="noreferrer">Chat on WhatsApp</a>}</article>;
}
