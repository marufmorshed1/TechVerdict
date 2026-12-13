import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist-sans" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });

export const metadata: Metadata = {
  title: { default: "TechVerdict — Know what's wrong before you buy", template: "%s | TechVerdict" },
  description: "Independent, evidence-linked technology product intelligence. Know what's wrong before you buy.",
  metadataBase: process.env.NEXT_PUBLIC_SITE_URL ? new URL(process.env.NEXT_PUBLIC_SITE_URL) : undefined,
  openGraph: {
    type: "website",
    locale: "en_AU",
    siteName: "TechVerdict",
    title: "TechVerdict — Know what's wrong before you buy",
    description: "Compare laptops and PC parts with source-linked specifications and independent review findings.",
    images: [{
      url: "https://raw.githubusercontent.com/marufmorshed1/TechVerdict/main/public/opengraph-image.png",
      width: 1200,
      height: 630,
      alt: "TechVerdict product intelligence for laptops and PC components",
    }],
  },
  twitter: {
    card: "summary_large_image",
    title: "TechVerdict — Know what's wrong before you buy",
    description: "Compare laptops and PC parts with source-linked specifications and independent review findings.",
    images: ["https://raw.githubusercontent.com/marufmorshed1/TechVerdict/main/public/opengraph-image.png"],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="dark">
      <body className={`${geist.variable} ${geistMono.variable}`}>
        <SiteHeader />
        {children}
        <footer className="site-footer" id="about">
          <div className="site-footer-inner">
            <div className="footer-main">
              <section className="footer-about" aria-labelledby="footer-about-heading">
                <p className="section-kicker">ABOUT TECHVERDICT</p>
                <h2 id="footer-about-heading">Make clearer technology choices with evidence you can trace.</h2>
                <p>TechVerdict brings product specifications and independent review findings into one place. It keeps manufacturer data, reviewer opinions, and community experience distinct, with source links close to each claim. The goal is to make trade-offs easier to understand and comparisons more useful.</p>
              </section>
              <section className="footer-roadmap" aria-labelledby="footer-roadmap-heading">
                <p className="section-kicker">WHAT’S NEXT</p>
                <h3 id="footer-roadmap-heading">A thoughtful path forward</h3>
                <ol>
                  <li><span>01</span><span>Expand model-level catalogue coverage with checked specifications and clearer product photos.</span></li>
                  <li><span>02</span><span>Publish source-linked pros and cons after permitted processing and editorial review.</span></li>
                  <li><span>03</span><span>Build richer variant comparisons, useful filters, and maintained price and availability context.</span></li>
                </ol>
              </section>
            </div>
            <div className="footer-bottom"><div><span className="footer-brand">TechVerdict</span><span>Evidence-first product intelligence.</span></div><p>Know what’s wrong before you buy. · 2026</p></div>
          </div>
        </footer>
      </body>
    </html>
  );
}
