import type { Metadata } from "next";
import localFont from "next/font/local";
import { brandName, siteUrl } from "@/lib/data";
import { Providers } from "@/components/Providers";
import "lenis/dist/lenis.css";
import "./globals.css";

const display = localFont({
  src: [
    { path: "../node_modules/@fontsource-variable/cormorant-garamond/files/cormorant-garamond-latin-wght-normal.woff2", weight: "300 700", style: "normal" },
    { path: "../node_modules/@fontsource-variable/cormorant-garamond/files/cormorant-garamond-latin-wght-italic.woff2", weight: "300 700", style: "italic" },
  ],
  variable: "--display",
});
const body = localFont({
  src: "../node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2",
  weight: "200 800",
  variable: "--body",
});

const title = `${brandName} — Bangladeshi Couture`;
const description = `Discover ${brandName}’s collection of sarees, panjabis and kurtis, crafted in Bangladesh with handwoven fabrics and intricate embroidery.`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title, description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website", title, description, url: "/", siteName: brandName, locale: "en_BD",
    images: [{ url: "/share.jpg", width: 1200, height: 630, alt: `${brandName}’s saree, panjabi and kurti collection` }],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/share.jpg"] },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={display.variable + " " + body.variable}>
      <body className="font-sans antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
