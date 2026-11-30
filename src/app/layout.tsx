import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "TechVerdict — Know what's wrong before you buy", template: "%s | TechVerdict" },
  description: "Independent, evidence-linked technology product intelligence. Know what's wrong before you buy.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <SiteHeader />
        {children}
        <footer className="site-footer"><div><span className="footer-brand">TechVerdict</span><span>Know what’s wrong before you buy.</span></div><p>Research tools for more confident tech decisions.</p></footer>
      </body>
    </html>
  );
}
