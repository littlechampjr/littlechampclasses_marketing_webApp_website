import type { Metadata } from "next";
import { Reddit_Sans } from "next/font/google";
import "./globals.css";
import { site } from "@/lib/site-config";
import { Providers } from "@/providers/Providers";

/** One family for text and headings. Up to 700 only: bolder classes render at 700, which keeps headings crisp. */
const redditSans = Reddit_Sans({
  variable: "--font-reddit-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: `${site.name} | Classes 1–8 • IIT mentors`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  metadataBase: new URL(`https://${site.domain}`),
  // The card image comes from opengraph-image.tsx.
  openGraph: { type: "website", siteName: site.name, locale: "en_IN" },
  twitter: { card: "summary_large_image" },
};

const organization = {
  "@context": "https://schema.org",
  "@type": "EducationalOrganization",
  name: site.name,
  description: site.description,
  url: `https://${site.domain}`,
  logo: `https://${site.domain}/logo-wide.png`,
  email: site.contactEmail,
  telephone: `+91${site.counsellorPhoneNational10}`,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${redditSans.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      {/* suppressHydrationWarning: browser extensions (e.g. ColorZilla) may inject attributes like cz-shortcut-listen on <body> before React hydrates. */}
      <body className="flex min-h-full flex-col" suppressHydrationWarning>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organization) }} />
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
