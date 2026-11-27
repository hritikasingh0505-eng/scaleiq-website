# Deployment — GitHub + Vercel

## Why Vercel fits

The site is static (HTML, CSS, JavaScript and images). Vercel serves static sites from its global CDN, builds them from GitHub automatically, and gives every pull request its own preview URL — no server to run.

## Settings (already in `vercel.json`)

| Setting | Value |
| --- | --- |
| Framework preset | Other (none) |
| Install command | `npm install` (no dependencies to download) |
| Build command | `npm run build` (runs the checker, then builds `dist/`) |
| Output directory | `dist` |
| Node.js | 22.x (`.nvmrc`) |
| Production branch | `main` |
| Environment variables | none |

`vercel.json` also sets security headers (no MIME sniffing, no framing by other sites, strict referrer) and caching: the page itself always revalidates; CSS/JS are cached for a year (their URLs change with each build via `?v=<hash>`); images for a day.

## One-time setup

1. **GitHub** — create a private repository named `ScaleIQ-Apple-Redesign` and push this project to `main`.
2. **Vercel** — *Add New → Project → Import* the repository (Vercel picks up `vercel.json`). Or let Claude create the project through the Vercel connector.
3. **Deployment protection** — keep *Vercel Authentication* on for **preview** deployments so only your team can open preview links; production stays public.
4. **Domain** (optional) — *Project → Settings → Domains → Add* (e.g. `www.scaleiqglobal.com`), then add the DNS record Vercel shows.

## Everyday flow

| Event | What happens |
| --- | --- |
| Push to any branch / open a pull request | CI runs `npm run check` + `npm run build`; Vercel builds a **preview** and comments the link |
| Merge into `main` | Vercel builds and promotes it to **production** (the live site) |
| A build fails | The deployment is marked *Error*, the previous live version stays online, the GitHub check turns red, and Vercel notifies the project owner by email |

## Rolling back

Vercel → Project → Deployments → pick the last good deployment → **Promote to Production** (instant). Or revert the commit on GitHub and merge.

## Error reporting

* Build errors: the GitHub check and the Vercel deployment page show the exact message from `npm run check`/`build`.
* Notifications: Vercel → Account Settings → Notifications → enable *Deployment failures* (email).
* Runtime: the site has no server code, so there are no server errors; browser errors can be checked with the browser console.
