# Putting the website live

The live site, **https://scaleiqglobal.ogesone.com**, runs on the company server and is published by the tech team.
Merging into `main` does **not** change the live site by itself.

## Steps

1. Merge the approved work into `main`.
2. On GitHub, open `main` and choose **Code → Download ZIP**.
3. Send the ZIP to the tech team, with the notes below.

## Notes for the tech team

* The site is static: HTML, CSS, JavaScript and images. There is no server code or database.
* Run `npm run build` (Node.js 18 or newer, nothing to install). Publish the **contents of `dist/`**.
* **Replace the whole site folder**; don't copy over the old one. Files are moved and removed between versions.
* `dist/` adds a version code to every CSS and JavaScript link, so visitors get the new files straight away.
  Never publish `src/` directly: the page files, sitemap and robots.txt exist only in `dist/`.
* The site must sit at the root of the domain. Every page is a folder with an `index.html`, so `/services` should lead to `/services/`.
* Show `/404.html`, with status 404, for an address that does not exist.
* `dist/build-info.json` shows which version is live and when it was built.

### Recommended server headers

| Files | Cache-Control |
| --- | --- |
| `/` and every `index.html` | `public, max-age=0, must-revalidate` |
| `/styles/*`, `/scripts/*` (only when publishing `dist/`) | `public, max-age=31536000, immutable` |
| `/img/*` | `public, max-age=86400, stale-while-revalidate=604800` |

For every file: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: SAMEORIGIN`,
`Permissions-Policy: camera=(), microphone=(), geolocation=()`.

## Going back to the previous version

Publish the previous ZIP again, or undo the change in GitHub (**Revert** on the pull request) and publish the new ZIP.

## Moving to a new web address

Change `url` in `src/scripts/data/site.js`. The build writes it into every page, the sitemap and robots.txt.

### scaleiqglobal.com: addresses of the earlier website

Send these with a permanent redirect (301). The other earlier addresses are the same in the new site.

| Earlier address | New address |
| --- | --- |
| `/about/model` | `/about/overview/` |
| `/serve/gcc-in-india` | `/serve/gccs/` |
| `/serve/utilities`, `/serve/renewables&utilities` | `/serve/renewables/` |
| `/services/enterprise-eng`, `/digital/app-dev` | `/services/application-development-management/` |
| `/product-eng` | `/services/product-eng/` |
| `/prof-services` | `/services/professional-services/` |
| `/case-studies` | `/resources/case-studies/` |
| `/join` | `/about/join-us/` |

Send every address on `scaleiqglobal.ogesone.com` to the same address on `scaleiqglobal.com`, then submit
`https://scaleiqglobal.com/sitemap.xml` in Google Search Console.
