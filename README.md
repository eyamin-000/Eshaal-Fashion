# Eshaal

A Bangladeshi fashion portfolio demo built with Next.js App Router, strict TypeScript, Tailwind CSS 3, next-themes, React Three Fiber, drei, GSAP ScrollTrigger, Lenis and Framer Motion.

## Install and run

Use Node.js 22 LTS and npm. From the folder containing package.json run

```sh
npm ci
cp .env.example .env.local
npm run dev -- -p 3100
```

Open [localhost on port 3100](http://localhost:3100). If that port is busy, change 3100 to another free port. On Windows you can use `npm.cmd` if PowerShell blocks npm.ps1.

In PowerShell use `Copy-Item .env.example .env.local` for the copy step. Skip that step if you already have a local configuration. Mock mode also works with no environment file.

## Interactive campaign

Drag a portrait or swipe horizontally to change looks. Drag back before release to cancel. The arrows also work with a keyboard. Manual navigation pauses the nine-second slideshow. Press Play to restart it. The plus on each garment opens its quick view, and **Try this look** opens that piece in the studio.

The portraits, lettering and silk share the same animation progress. Update the three looks in `lib/data.ts`. Each slide pairs an image filename with a product ID. See [ARTWORK.md](ARTWORK.md) for the courtyard and campaign artwork.

## Try-on Studio

Open [the studio](http://localhost:3100/studio) or choose a product and follow **Try in the studio**. The `garment` query parameter accepts a product image ID such as `nila`.

- **Avatar** loads the bundled glTF on demand. Drag or use the arrow keys to turn it. Select a garment, colour and pattern. Drag a garment or accessory onto the avatar, or tap its button. Adjust height, body type and skin tone, then use **Save look** to download a PNG locally. These stylized previews do not predict garment sizing. Rebuild the model with `node scripts/avatar.mjs` after editing the geometry. The GLB includes height and build morphs. Three.js adds the skin colour morph when it loads.
- **My Photo** accepts JPEG, PNG and WebP up to 10 MB. The browser resizes to a maximum edge of 1280 pixels and re-encodes as JPEG before upload. A user must check the consent box and submit. Delete clears the preview and results and aborts any pending browser request. It cannot recall an already submitted third-party request. Returning to Avatar drops the photo state.
- **Demo** is the default. `TRYON_MODE=mock` validates the upload in memory and returns three local sample photos for the garment after three seconds. It makes no fal.ai call. See [ARTWORK.md](ARTWORK.md) for image generation details.
- **Live** uses [fal.ai FASHN v1.6](https://fal.ai/models/fal-ai/fashn/tryon/v1.6/api). Set `TRYON_MODE=live` and `FAL_KEY` in the server's .env.local or deployment environment, then restart the server. Use an active fal.ai key with billing enabled. Keep the key out of the browser and source control. Live mode requests one billed output per fitting. The server sends the inputs inline, requests an inline result and sets `X-Fal-Store-IO: 0`. Review [fal's retention controls](https://fal.ai/docs/documentation/model-apis/media-expiration) before enabling this for customers.

### Endpoint

`POST /api/tryon` takes multipart form data with `photo` (up to 2 MiB compressed), `garment` (catalogue ID), `mode` (matching the server mode) and `consent=yes`. The response contains `mode` and an array of `images`, or `error` on failure. Uploads are bounded while streaming, decoded by Sharp, limited to 12 megapixels and re-encoded without original metadata. There is no application database or photo store. Responses use private, no-store caching.

The limiter allows six attempts per minute per trusted Vercel client IP per server process, or per process on self-hosted servers. Multiple instances do not share counts and restarts reset them. Use a shared gateway quota and provider spending limits before offering paid mode publicly. The server times out upstream calls after 50 seconds.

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
│   ├── api/tryon/route.ts
│   ├── studio/
│   │   ├── page.tsx
│   │   └── studio.css
│   ├── layout.tsx
│   ├── page.tsx
│   ├── globals.css
│   ├── hero.css
│   ├── collection.css
│   ├── editorial.css
│   ├── icon.svg
│   └── sitemap.ts
├── components/
│   ├── Avatar.tsx
│   ├── Brand.tsx
│   ├── Collection.tsx
│   ├── Controls.tsx
│   ├── Effects.tsx
│   ├── Hero.tsx
│   ├── Navbar.tsx
│   ├── PhotoFitting.tsx
│   ├── Providers.tsx
│   ├── Reviews.tsx
│   ├── Silk.tsx
│   ├── Studio.tsx
│   ├── Thread.tsx
│   └── useCampaign.ts
├── lib/
│   ├── data.ts
│   ├── motion.ts
│   └── studio.ts
├── scripts/avatar.mjs
├── public/
│   ├── atelier.glb
│   ├── jamdani.svg
│   ├── samples/                 3 WebP images per garment
│   ├── images/
│   │   ├── courtyard.webp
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
├── .env.example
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
