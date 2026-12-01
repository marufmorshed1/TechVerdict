import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist-sans" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });

export const metadata: Metadata = {
  title: { default: "TechVerdict — Know what's wrong before you buy", template: "%s | TechVerdict" },
  description: "Independent, evidence-linked technology product intelligence. Know what's wrong before you buy.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="dark">
      <body className={`${geist.variable} ${geistMono.variable}`}>
        <SiteHeader />
        {children}
        <footer className="site-footer"><div><span className="footer-brand">TechVerdict</span><span>Evidence-first product intelligence.</span></div><p>Know what’s wrong before you buy.</p></footer>
      </body>
    </html>
  );
}
