import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { brandName, products } from "@/lib/data";
import { Wordmark } from "@/components/Brand";
import { Toggle } from "@/components/Navbar";
import Studio from "@/components/Studio";
import "./studio.css";

const title = "Try-on Studio | " + brandName;
const description = "Try on a saree, panjabi or kurti. Create an avatar, change the weave and style your own look.";
export const metadata: Metadata = {
  title, description, alternates: { canonical: "/studio" },
  openGraph: { title, description, siteName: brandName, url: "/studio", images: ["/share.jpg"] },
  twitter: { card: "summary_large_image", title, description, images: ["/share.jpg"] },
};

export default async function StudioPage({ searchParams }: { searchParams: Promise<{ garment?: string }> }) {
  const { garment } = await searchParams;
  const selected = Math.max(0, products.findIndex(item => item.image === garment));
  return (
    <>
      <header className="studio-header">
        <Link href="/" aria-label={brandName + " home"}><Wordmark /></Link>
        <div className="flex items-center gap-3 sm:gap-7">
          <Link className="studio-link" href="/#collection"><ArrowLeft size={17}/> Collection</Link>
          <Toggle />
        </div>
      </header>
      <Studio selected={selected} live={process.env.TRYON_MODE === "live"} />
    </>
  );
}
