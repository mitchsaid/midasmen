# Midas Men: promotional site

A single static page: `index.html`, one stylesheet, one script and pre-optimised assets. It has no build step or dependencies, and every path is relative. **Everything that goes online is in the `site/` folder**: upload or deploy that folder as-is. This README stays out of it, so it isn't published.

```
site/
  index.html            the page, including all metadata and structured data
  css/site.css          all styles (16 KB)
  js/site.js            all behaviour, loaded with defer (5 KB, no libraries)
  assets/fonts/         self-hosted WOFF2 fonts, Latin subset (67 KB in total)
  assets/img/           responsive images in AVIF, WebP and JPEG, plus the social card
  assets/video/         hero background loop (WebM + MP4) and its poster frame
  assets/icons/         favicon, Apple touch icon, manifest icons
  manifest.json, robots.txt, sitemap.xml
```

## Preview copy on GitHub Pages

Every change to `main` is published automatically to **https://mitchsaid.github.io/midasmen/** (by `.github/workflows/pages.yml`). This is a preview for checking changes, not the real site. It doesn't affect the Wix upload, which still uses only the `site` folder. Once midasmen.com is live, switch it off under Settings → Pages, or delete the workflow file.

## Hosting on Wix (Wix Headless)

midasmen.com is already on Wix, so the simplest route is to replace the Wix editor site with this one. The domain, plan and Wix visitor stats stay as they are, and DNS doesn't change.

1. Zip the `site` folder (or drag the folder itself) and upload it at wix.com/headless/drop, signed in to the Wix account that owns midasmen.com. The whole site is under 3 MB; Wix's limit is 20 MB, and every file type used here is on Wix's accepted list.
2. Check the preview on the temporary Wix address.
3. Connect the upload to the existing midasmen.com site/domain, following Wix's prompts ("Move an existing Wix site to a Wix-hosted frontend" in Wix's docs).
4. In the Wix dashboard, review **SEO settings**. Wix adds its dashboard SEO tags, favicon, analytics and cookie banner to uploaded sites. Either match the dashboard SEO title and description to the page or clear them, so they don't override the tags in `index.html`. Turn off the current "hide from search engines" (noindex) setting when you're ready to launch.

Wix Headless isn't yet available on every account. If the upload option doesn't appear, use a static host instead (below). On Wix, the "Server settings" section below is handled by Wix and can be skipped.

## Before launch: please confirm

1. **Domain.** Canonical, Open Graph, sitemap and structured-data URLs all use `https://www.midasmen.com/`. If the site lives elsewhere, find and replace that string in `site/index.html`, `site/robots.txt` and `site/sitemap.xml`.
2. **Structured data facts** (the `application/ld+json` block in `site/index.html`):
   - `uploadDate` for the YouTube teaser is set to `2026-11-22`. Check it against YouTube Studio.
   - `datePublished` is `2027-03`. Replace it with the exact on-sale date once announced, and add the same date as `<meta property="book:release_date" content="2027-03-DD">`.
   - Add the **publisher**, **number of pages** and **price** once confirmed (`publisher`, `numberOfPages`, and `price` plus `priceCurrency` on each `Offer`). Google's rich results prefer offers with prices.
   - The author's `sameAs` lists only Ballast. Add his other official profiles (Wikipedia, X/Instagram, Daily Maverick author page) if wanted.
3. **Retailer links** appear twice: in the pre-order buttons and in the JSON-LD `offers`. Keep both in sync. The Audible link goes to audible.com; regional stores (UK, Canada, South Africa) could be added the same way.
4. **Footage and photo rights.** The story images, hero loop and teaser poster come from news and archive footage used in the teaser, and the miner image still shows a VICE News watermark. Web use needs clearance, or these should be replaced with licensed stills.
5. **Image quality.** The archive crowd, Bush podium, pit-blast and hero-loop footage were taken from a 360p copy of the teaser. They're darkened and dot-screened, so it isn't obvious, but higher-resolution sources would noticeably sharpen them. See "Replacing images" below.
6. **Social handle.** If there's an X/Twitter account, add `<meta name="twitter:site" content="@handle">`.

After deploying, check with:
- Google Rich Results Test and validator.schema.org (structured data)
- Facebook Sharing Debugger and LinkedIn Post Inspector (share card)
- PageSpeed Insights (live performance)

## Server settings (static hosts other than Wix)

Deploy the `site` folder (on Netlify or Cloudflare, set the publish/output directory to `site`). These are the only performance items the page can't handle itself:

- **Compression:** enable Brotli or gzip for `html`, `css`, `js`, `svg`, `json` and `xml`. Images, video and fonts are already compressed.
- **Caching:** `assets/`, `css/` and `js/` can be cached long-term (`Cache-Control: public, max-age=31536000, immutable`) **if** a changed file gets a new name or query string (e.g. `site.css?v=2`). Serve `index.html` with `Cache-Control: no-cache`. Without file renaming, use something shorter, like a day.
- **Video:** the host must support HTTP range requests (`Accept-Ranges: bytes`). Almost all static hosts and CDNs do by default. Safari on iPhone won't play video without them. (The Claude preview link needed a workaround for this; it isn't needed on a normal host.)
- **MIME types:** make sure `.avif` → `image/avif`, `.webp` → `image/webp`, `.woff2` → `font/woff2` and `.webm` → `video/webm`. Modern hosts already do this; older Apache or IIS setups may not.
- **HTTPS** with HTTP/2 or HTTP/3.

Netlify/Cloudflare example (save as `site/_headers`; not for Wix, which rejects unknown file types):

```
/index.html
  Cache-Control: no-cache
/assets/*
  Cache-Control: public, max-age=31536000, immutable
/css/*
  Cache-Control: public, max-age=86400
/js/*
  Cache-Control: public, max-age=86400
```

## What's been optimised

Measured with Lighthouse 12 on a local server (so before compression and caching):

| | Performance | Accessibility | Best practices | SEO | LCP | CLS |
|---|---|---|---|---|---|---|
| Mobile | 98 | 100 | 100 | 100 | 2.3 s | 0 |
| Desktop | 100 | 100 | 100 | 100 | 0.5 s | 0.003 |

A first visit downloads about 0.5 MB in total, including the background loop, which is fetched only after the page has loaded. The earlier preview build was about 6 MB, mostly the self-hosted teaser.

- **Teaser on YouTube, loaded on demand.** The teaser shows a poster frame and play button. YouTube's player (around 1 MB of script, plus cookies) loads only when a visitor clicks, from the privacy-enhanced `youtube-nocookie.com` domain. Connections are warmed when the pointer hovers. Without JavaScript, the button is a plain link to the video on YouTube.
- **Hero loop:** 11.7 s, greyscale, 640×360, with the darkening baked in: 281 KB WebM or 323 KB MP4. It starts downloading only after the page's `load` event, and isn't downloaded at all for visitors with reduced motion or data saver on (they see the poster frame).
- **Images:** AVIF with WebP and JPEG fallbacks, several widths each, and `sizes` set so phones and desktops get what they display. All below-the-fold images use `loading="lazy"`. The cover (the largest element on first load) has `fetchpriority="high"`. Every image has `width`/`height`, so nothing shifts while loading.
- **No runtime image filters.** The darkening, contrast and desaturation previously done with CSS `filter` are baked into the image and video files, so the browser does no filter work on full-screen layers while you scroll.
- **Fonts** are self-hosted (no Google Fonts requests), cut down to the weights used and the Latin character set, and served as WOFF2 with `font-display: swap`. The two fonts seen first (Besley for the title, Oswald for headings) are preloaded.
- **Scripts:** one small deferred file with no libraries. Scroll handling is passive and batched per animation frame.

## Behaviour and accessibility

- Works without JavaScript: all text is visible, and the teaser opens on YouTube. Animations hide content only when the script is running (an `html.js` class).
- Respects `prefers-reduced-motion`: no animations, film grain, light leaks or background video.
- Includes a skip link, a labelled main navigation, one `h1` with an orderly `h2` per section, visible keyboard focus, text alternatives for meaningful images, and decorative layers hidden from screen readers. Links that open a new tab say so to screen readers.
- On iPhone, Low Power Mode blocks background video until the visitor touches the page. The script retries on first touch; until then the poster frame shows.

## Editing

- **Text** is all in `site/index.html`. If you change the book description, also update the `<meta name="description">`, the Open Graph and Twitter descriptions, and the JSON-LD.
- **The story section's timing** (when each headline appears and fades) is in `site/js/site.js`, in the `sync` function. The height of each step is set by `.beat` in `site/css/site.css`.
- **Replacing images:** keep the file-name pattern (`name-WIDTH.avif/.webp/.jpg`) and update the `srcset` widths in `site/index.html`. Story images have this treatment baked in: brightness 70%, contrast 112%, saturation 90%. Apply the same to replacements so they match. The pit-blast background uses 35% desaturation, 45% brightness, 110% contrast and a 1px blur.
- **The social card** (`site/assets/img/social-card.jpg`, 1200×630) is a flat image. Regenerate it if the title, date or cover changes.

## Not included

- **Analytics:** none is installed. If one is added, a cookieless option (Plausible, Fathom, Cloudflare Web Analytics) keeps the page free of consent banners. As built, the page makes no third-party requests at all until the teaser is played.
- **Newsletter or email capture:** not part of this design.
