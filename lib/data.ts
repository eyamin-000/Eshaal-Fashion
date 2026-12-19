export const brandName = "Eshaal";
const socialHandle = brandName.toLowerCase() + ".dhaka.demo";

export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL
    : "http://localhost:3000");

export const links = {
  instagram: `https://www.instagram.com/${socialHandle}/`,
  messenger: `https://m.me/${socialHandle}`,
  whatsapp: "https://wa.me/8801000000000",
};

export function whatsapp(message: string) {
  return links.whatsapp + "?text=" + encodeURIComponent(message);
}

export const menu = [
  ["Home", "home"], ["Collection", "collection"], ["Our Story", "story"], ["Reviews", "reviews"],
] as const;

const apparel = ["S", "M", "L", "XL", "XXL"];
const drape = ["Free size"];

export const products = [
  {
    name: "Mehr Saree", price: 12500, sizes: drape, image: "mehr",
    alt: "Champagne silk saree with a floral zari border",
    description: "Champagne silk with a wide antique gold zari border. Four rows of woven flowers trace the pallu. Includes a matching unstitched blouse piece.",
  },
  {
    name: "Zayan Panjabi", price: 4850, sizes: apparel, image: "zayan",
    alt: "Black panjabi with gold embroidery along the stand collar",
    description: "A straight-cut black silk blend with a slim band collar. Fine gold embroidery frames the button placket and cuffs.",
  },
  {
    name: "Gul Kurti", price: 3650, sizes: apparel, image: "gul",
    alt: "Ruby red kurti with fine gold motifs and a sheer dupatta",
    description: "A ruby red kurti with scattered floral embroidery, a soft cotton lining and a matching sheer dupatta.",
  },
  {
    name: "Nila Saree", price: 14800, sizes: drape, image: "nila",
    alt: "Deep teal saree with gold woven accents",
    description: "A light teal drape with intricate gold Jamdani motifs. The fine cotton and silk weave softens with wear. Includes a blouse piece.",
  },
  {
    name: "Safir Panjabi", price: 4250, sizes: apparel, image: "safir",
    alt: "Ivory cotton panjabi with tonal embroidery",
    description: "Tonal stitching on soft ivory cotton, with a relaxed shoulder, side slits and concealed pockets. Made for long celebrations.",
  },
  {
    name: "Rumi Kurti", price: 3250, sizes: apparel, image: "rumi",
    alt: "Dusty rose kurti with embroidered neckline and long sleeves",
    description: "Dusty rose cotton in an easy silhouette. Delicate threadwork follows the neckline and the edges of the sleeves.",
  },
];

export type Product = (typeof products)[number];

export function price(amount: number) {
  return "৳" + amount.toLocaleString("en-US");
}

export const slides = [
  { image: "saree", product: "mehr", title: "Woven in", emphasis: "Heritage.", alt: "A gold brocade saree flowing from a model’s shoulder" },
  { image: "panjabi", product: "zayan", title: "Tailored in", emphasis: "Tradition.", alt: "A black panjabi with a gold embroidered collar" },
  { image: "kurti", product: "gul", title: "Draped in", emphasis: "Grace.", alt: "A ruby kurti and dupatta with gold threadwork" },
];

export const keywords = ["Panjabi", "Saree", "Kurti", "Handwoven", "Made in Bangladesh"];

export const statistics = [
  { value: 12, label: "Years of craft", suffix: "" },
  { value: 48, label: "Local artisans", suffix: "" },
  { value: 8500, label: "Happy customers", suffix: "+" },
  { value: 64, label: "Districts reached", suffix: "" },
];

export const reviews = [
  { name: "Anisah Khatun", city: "Dhaka", product: "Mehr Saree", quote: "I wore Mehr to my sister’s wedding. The gold caught the light every time I moved, and the silk felt weightless all evening." },
  { name: "Eyamin Khan", city: "Sylhet", product: "Zayan Panjabi", quote: "The little gold stitches on the collar sold me. The team helped me choose a size over WhatsApp and the shoulders fit perfectly." },
  { name: "Oporna Khan", city: "Chattogram", product: "Rumi Kurti", quote: "I bought it for Eid, but it’s become my favourite piece to wear to work. Even after so many washes the embroidery looks beautiful." },
];
