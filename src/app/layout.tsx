import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import Link from "next/link";
import { CartButton, CartProvider } from "@/components/Cart";
import { policies } from "@/lib/policies";
import "./globals.css";

// The width axis gives the wide headlines and the normal body text from one file.
const archivo = Archivo({ subsets: ["latin", "latin-ext"], axes: ["wdth"], variable: "--font-archivo" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: { default: "Gadgets Heaven: smartwatches and strap combos", template: "%s | Gadgets Heaven" },
  description: "The Ultra 4 Pro smartwatch with seven straps for ₹1,299, and the T10 Ultra with a 2.09″ display for ₹599. Delivered across India.",
  openGraph: { siteName: "Gadgets Heaven", type: "website", locale: "en_IN" },
};
export const viewport: Viewport = { themeColor: "#08090b", colorScheme: "dark" };

const Logo = () => (
  <Link href="/" className="logo" aria-label="Gadgets Heaven home">
    <svg viewBox="0 0 28 28" width="26" height="26" aria-hidden="true"><circle cx="14" cy="14" r="11" fill="none" stroke="currentColor" strokeWidth="3.4" /></svg>
    Gadgets Heaven
  </Link>
);

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={archivo.variable} data-scroll-behavior="smooth">
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <CartProvider>
          <header className="site-head"><div className="wrap">
            <Logo />
            <nav aria-label="Main"><Link href="/#ultra-4-pro">Ultra 4 Pro</Link><Link href="/#t10-ultra">T10 Ultra</Link><Link href="/#ordering" className="hide-s">Ordering</Link><Link href="/#questions" className="hide-s">Questions</Link><CartButton /></nav>
          </div></header>
          <main id="main">{children}</main>
          <footer className="site-foot"><div className="wrap">
            <div><Logo /><p>Smartwatches and combos, delivered across India.</p></div>
            <nav aria-label="Policies">{policies.map((p) => <Link key={p.slug} href={`/policies/${p.slug}`}>{p.title}</Link>)}</nav>
          </div></footer>
        </CartProvider>
      </body>
    </html>
  );
}
