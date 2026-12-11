# Kitsune Talent: deploy package for https://kitsune-talents.vercel.app

```
kitsune-talent-project/
  deploy/      <- everything the website serves (index.html is at its root)
  originals/   <- your original logo and font (NOT deployed, keep for editing)
  README.md
```

## 1. Deploy on Vercel
1. Put the contents of `deploy/` at the root of your GitHub repo (or set Vercel's **Root Directory** to `deploy`).
2. Vercel project settings: Framework Preset = **Other**, Build Command = empty, Output Directory = empty.
3. Push. Vercel serves `index.html`, the assets and applies the security headers in `vercel.json`.
4. Open https://kitsune-talents.vercel.app/google3510a5436b4f08f0.html. It must show exactly:
   `google-site-verification: google3510a5436b4f08f0.html`

## 2. Get found on Google
1. **Search Console** > your property > **Verify** (the verification file is already in `deploy/`; keep it there forever).
2. **Sitemaps** > add `sitemap.xml` > Submit.
3. **URL Inspection** > paste `https://kitsune-talents.vercel.app/` > **Request indexing**.
4. Bing: Bing Webmaster Tools > *Import from Google Search Console*.
5. Indexing usually takes days to a few weeks. Search your brand name first ("Kitsune Talent"); generic searches like "jobs" take real content and time.

## 3. What SEO is already done
- `index,follow` robots meta (the old build had `noindex`, which would have kept you out of Google).
- Title (48 chars), meta description (151 chars), canonical URL, Open Graph and Twitter cards with a 1200x630 share image.
- Schema.org JSON-LD: Organization, WebSite, WebPage.
- Real crawlable text on the page (About, For job seekers, For HR teams), one `h1`, descriptive alt text, `lang="en"`.
- Fast: page is ~72 KB (logo and font are cached files, not inline), font preloaded, `font-display: swap`, long-cache headers on `/assets/`.
- Favicon set, Apple touch icon, web manifest, branded 404 page (set to `noindex`).
- Visitors arriving from a search engine skip the login panel and go straight to the site (Google penalises full-screen pop-ups over content).


## 3b. "Discovered - currently not indexed" fix (Dec 2026)
That status means Google knows the URL (from the sitemap) but has not crawled it yet. It is common for new sites with one thin, JavaScript-only page. Changes made:
- 6 new static pages with their own title, description and canonical: `/about`, `/for-job-seekers`, `/for-hr-teams`, `/faq`, `/privacy`, `/terms` (files `about.html` etc., styled by `seo.css`, routed by `rewrites` in `vercel.json`).
- Real `<a href>` links between all pages (header, footer, home page intro, noscript). Before, navigation was JS buttons that crawlers cannot follow.
- Crawlable text inside the empty `<main id="app">` on the home page.
- `sitemap.xml` now lists all 7 URLs; the Google verification file is untouched.
- Footer on every page now links to https://github.com/I-M-Lucky/I-M-Lucky, which is also in the Organization `sameAs` data.
- Static pages must not use a `<nav>` element inside `index.html`'s footer: the app's CSS styles every `<nav>` as the top bar.

## 4. robots.txt: left out on purpose
You asked earlier that `/robots.txt` not be exposed. Search engines crawl a site fine without one, and the sitemap is submitted in Search Console. If you ever want it, create `deploy/robots.txt` containing only:
```
User-agent: *
Allow: /

Sitemap: https://kitsune-talents.vercel.app/sitemap.xml
```
It reveals nothing because the site has no hidden server paths.

## 5. IMPORTANT: what works on this deployment today
The Claude-hosted preview gets its database, sign-in, AI, file uploads and downloads from Claude's platform. Vercel does not provide those. So on this domain right now:
- **Works:** the page, design, guest browsing, SEO, headers. Pages show empty states ("No open roles yet").
- **Does not work yet:** Member/HR/Admin sign-in, posts, likes, comments, chat, connections, JD generator, dashboard. The page detects this and shows "Accounts are opening soon" instead of breaking.
- To switch these on you need the production backend discussed earlier (Supabase for data and login, a Vercel serverless function for the AI key). Until then, avoid promoting features that visitors cannot use yet.

## 6. Next steps that move rankings most
1. Real content: publish actual job listings and posts. Search engines rank useful content, not an empty shell.
2. After the backend exists: one real URL per job with `JobPosting` structured data (needed for Google Jobs). A single-page app with hash routes cannot be indexed per job.
3. A custom domain (e.g. kitsunetalent.com). `*.vercel.app` subdomains rank, but a custom domain is easier to build authority on.
4. Backlinks: link to it from your portfolio, LinkedIn and social profiles.

## 7. If you change the domain
Domain history: kitsune-talent.vercel.app → kitsune-talents.vercel.app. Search and replace `kitsune-talent.vercel.app` in: `index.html` (canonical, og:url, og:image, twitter:image, JSON-LD), `sitemap.xml`, `robots.txt`, and the other .html pages. Re-add the site in Search Console, and add the new domain under Firebase > Authentication > Settings > Authorized domains.

## 8. Security headers (vercel.json)
HSTS, nosniff, frame denial, referrer policy, permissions policy and a Content-Security-Policy. When you add Supabase or an API, extend `connect-src` in the CSP (e.g. `connect-src 'self' https://YOUR-PROJECT.supabase.co`) or the browser will block the requests.

## 9. Notes
- The font is "Space Marine" (freeware, see `deploy/assets/fonts/SM-license-readme.txt`). Keep that file with it.
- jsPDF loads from cdnjs. For stricter security, download it into `assets/` and change the script tag and CSP.
- Brand name "Kitsune Talent" is a placeholder; change it everywhere if your real name differs.
