# Eshaal

A Bangladeshi fashion portfolio demo built with Next.js App Router, strict TypeScript, Tailwind CSS 3, next-themes, React Three Fiber, drei, GSAP ScrollTrigger, Lenis and Framer Motion.

## Install and run

Use Node.js 22 LTS and npm. From the folder containing package.json run

```sh
npm ci
npm run dev -- -p 3100
```

Open [localhost on port 3100](http://localhost:3100). If that port is busy, change 3100 to another free port. On Windows you can use `npm.cmd` if PowerShell blocks npm.ps1.

## Verify and preview a production build

Stop the development server first.

```sh
npm run lint
npm run typecheck
npm run build
npm start -- -p 3100
```

## Files

```text
Eshaal/
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   ├── globals.css
│   ├── hero.css
│   ├── collection.css
│   ├── editorial.css
│   ├── icon.svg
│   └── sitemap.ts
├── components/
│   ├── Brand.tsx
│   ├── Collection.tsx
│   ├── Controls.tsx
│   ├── Effects.tsx
│   ├── Hero.tsx
│   ├── Navbar.tsx
│   ├── Providers.tsx
│   ├── Reviews.tsx
│   └── Silk.tsx
├── lib/
│   ├── data.ts
│   └── motion.ts
├── public/
│   ├── images/
│   │   ├── detail.webp
│   │   ├── gul.webp
│   │   ├── kurti.webp
│   │   ├── loom.webp
│   │   ├── mehr.webp
│   │   ├── nila.webp
│   │   ├── panjabi.webp
│   │   ├── rumi.webp
│   │   ├── safir.webp
│   │   ├── saree.webp
│   │   ├── silk.webp
│   │   └── zayan.webp
│   └── share.jpg
├── .gitignore
├── AGENTS.md
├── ARTWORK.md
├── README.md
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── package-lock.json
├── postcss.config.mjs
├── tailwind.config.ts
└── tsconfig.json
```

Next generates next-env.d.ts and .next automatically. The lockfile pins the dependencies, including Manrope and Cormorant Garamond. Next bundles the Latin font subsets locally.

## Customise before launch

- Update `links` in `lib/data.ts` with the business WhatsApp number in international digits, Messenger page and Instagram handle. The current links are demo destinations. The order button opens WhatsApp with a draft. Customers send the message themselves.
- Edit the products, sizes, BDT prices, campaign slides, reviews and statistics in the same file. Story copy lives in `app/page.tsx`. The brand history, reviews and numbers are fictional.
- The campaign and catalogue use AI-generated editorial images. See [ARTWORK.md](ARTWORK.md) for the prompts and asset paths. Replace them with actual product photos before accepting orders.
- Adjust the CSS variables in `app/globals.css` to change either theme. Day mode uses a deeper gold for text to preserve contrast. The theme starts from the operating system preference and saves manual selections locally.
- The interactive cloth loads on supported screens at least 960 CSS pixels wide. Small screens, reduced motion, low device capacity, data saver and unavailable WebGL use the static silk image and gradients. The product rail pins only on sufficiently tall, wide screens with fine pointers. Touch and reduced-motion visitors can navigate with native scrolling and arrows.

## Deploy on Vercel

1. Push this project, including package-lock.json and public, to your Git provider.
2. In Vercel choose **Add New → Project**, import the repository and select the directory containing package.json. Use the Next.js preset and Node.js 22.
3. Set `NEXT_PUBLIC_SITE_URL` to the full public origin, including https, for canonical links, Open Graph and the sitemap. Without it the site uses Vercel’s production URL when available, then http://localhost:3000 for local builds.
4. Select **Deploy**. Open the resulting URL and check the social preview, /sitemap.xml and a WhatsApp draft. Redeploy after changing the domain or build-time environment variables.

For a CLI deployment from this folder run

```sh
npx vercel
npx vercel --prod
```

## Browser checks

Review light and dark mode at 360, 390, 768, 1024, 1440 and 1920 CSS pixels. Reload after changing themes. Check the hero arrows, desktop pin, mobile rail, menu, Tab and Escape in dialogs, size-specific order URLs, reviews and footer. Repeat with reduced motion enabled. Run Lighthouse against a production build for meaningful results.
