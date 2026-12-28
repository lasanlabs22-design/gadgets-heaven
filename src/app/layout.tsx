import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import Link from "next/link";
import { CartProvider } from "@/components/Cart";
import { Logo, SiteHeader } from "@/components/SiteHeader";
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

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={archivo.variable} data-scroll-behavior="smooth">
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <CartProvider>
          <SiteHeader />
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
