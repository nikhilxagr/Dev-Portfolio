# Portfolio Frontend (`frontend/`)

Client application for [nikhilxagr.vercel.app](https://nikhilxagr.vercel.app), built with **React 19**, **Vite 8**, **Tailwind CSS**, **Framer Motion**, and automated build-time SEO asset pre-rendering.

## Key Modules

- `src/pages/`: 25 routed pages including public portfolio views (`HomePage`, `AboutPage`, `SkillsPage`, `ProjectsPage`, `JourneyPage`, `BlogPage`, `ServicesPage`, `ContactPage`, `SupportPage`), user auth/receipt flows (`LoginPage`, `ProfilePage`, `ReceiptPortalPage`), AI studio (`AIPage`), and Admin CMS (`AdminLoginPage`, `AdminDashboardPage`).
- `src/utils/clientCache.js`: Stale-while-revalidate `localStorage` caching for public CMS collections (`5m` stale window) and Admin Console datasets (`2m` stale window + session token verification cache).
- `src/constants/seasonConfig.js` & `src/components/layout/SeasonalAmbience.jsx`: Indian IST timeline seasonal particles (Winter snow, Spring blossoms, Summer heat, Monsoon rain, Autumn drift) managed live from Admin Console.
- `scripts/`: Pre-build icon/favicon generator (`generate-favicons.js`), home-replica Open Graph preview generator (`generate-og-image.js`), sitemap & robots generator (`generate-seo-assets.js`), and post-build static per-route HTML emitter (`generate-route-html.js`).

## Environment

Copy `.env.example` to `.env`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

## Scripts

```powershell
npm run dev              # Start Vite dev server
npm run lint             # Run ESLint across workspace
npm run build            # Run prebuild assets (favicons, OG card, sitemap) + Vite build + route HTML
npm run preview          # Preview production dist/ bundle
npm run security:audit   # Run npm dependency security audit
```
