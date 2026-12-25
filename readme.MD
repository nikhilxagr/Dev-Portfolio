# Nikhil Agrahari — Full-Stack Developer & SOC Analyst Portfolio

<div align="center">

**Production full-stack portfolio application engineered with React 19, Vite 8, Tailwind CSS, Express 5, MongoDB/Mongoose 9, Google Gemini + xAI Grok RAG AI, Cloudflare Workers AI Image Studio, Cashfree & PayPal Payments, and Automated SEO Pre-Rendering.**

[Live Portfolio](https://nikhilxagr.vercel.app) · [GitHub](https://github.com/nikhilxagr) · [PayPal Support](https://paypal.me/nikhilxagr) · [Contact](mailto:nikhilagrahari.main@gmail.com)

</div>

---

## Table of Contents

1. [Overview & Key Capabilities](#overview--key-capabilities)
2. [Recent Architecture & UI Updates](#recent-architecture--ui-updates)
3. [Complete Technology Stack & Skills Matrix](#complete-technology-stack--skills-matrix)
4. [System Architecture Diagram](#system-architecture-diagram)
5. [Core Module Workflows](#core-module-workflows)
   - [Client Routing, SWR Cache & Service Worker Workflow](#1-client-routing-swr-cache--service-worker-workflow)
   - [Nikhil AI Assistant, RAG & Image Studio Workflow](#2-nikhil-ai-assistant-rag--image-studio-workflow)
   - [Payments, Webhooks & PDF Receipt Portal Workflow](#3-payments-webhooks--pdf-receipt-portal-workflow)
   - [Auth, Admin CMS & Live Coding Telemetry Workflow](#4-auth-admin-cms--live-coding-telemetry-workflow)
   - [SEO Meta Rendering, Sitemap & 410 Gone Workflow](#5-seo-meta-rendering-sitemap--410-gone-workflow)
6. [Frontend Routes & SEO Status](#frontend-routes--seo-status)
7. [Backend REST API Reference](#backend-rest-api-reference)
8. [Repository Structure](#repository-structure)
9. [Environment Configuration & Local Setup](#environment-configuration--local-setup)

---

## Overview & Key Capabilities

This monorepo powers `nikhilxagr.vercel.app` with an editorial ink-on-paper light theme and dark-surface aesthetic, uniting **25 React application routes**, a custom **Express 5 REST API**, an **SSE-streaming AI assistant** backed by live portfolio context, **dual INR + USD payment flows**, and a full **Admin CMS**:

- **Editorial Portfolio & Case Studies:** Home hero, About chapter timeline, interactive Skills showcase (`ESSENTIAL_STACK_MATRIX` on Home and full `CORE_STACK_MATRIX` on `/skills`), 18 detailed Projects with interactive monochrome branching architecture diagrams (`ProjectWorkflowDiagram`), Journey milestones gallery, System Design / Engineering Blogs, Services catalog, Contact brief form, and Support page.
- **Zero-Flash SWR Navigation & Offline Resilience:** Core public pages load eagerly alongside persistent `localStorage` stale-while-revalidate caching (`clientCache.js`), chunk-retry wrappers (`lazyWithRetry.js`), idle route/API pre-warming (`prefetchRoute.js`), and Service Worker caching (`sw.js` `nikhil-portfolio-v7`).
- **Dual-Provider Streaming AI & 6-Model Image Studio:** Contextual AI drawer (`AIChatPanel`) and standalone `/ai` workspace using static markdown knowledge + live MongoDB CMS extraction (`liveContext.service.js`), optional xAI Grok context extraction, Gemini 2.5 Flash token streaming, voice transcription, persistent `AiChatSession` storage, and 6 Cloudflare Workers AI image models governed by MongoDB daily quotas (`AiImageUsage`).
- **Commerce & Contribution Pipeline:** Fixed-price service booking on `/services` (4 catalog offerings) and flexible support on `/support` via Cashfree PG v3 (INR) + PayPal.Me USD direct links, complete with idempotency keys, HMAC webhook verification (`PaymentWebhookEvent`), PDFKit receipt downloads (`pdfkit`), optional Resend/SMTP receipt delivery, and a 6-digit email OTP receipt portal (`/receipts`).
- **Security Hardening & SEO Pipeline:** Layered Helmet CSP headers, strict CORS + regex origin checks, NoSQL key stripping, XSS sanitization (`xss`), HTTP Parameter Pollution protection (`hpp`), segmented rate limiters, static pre-rendered route HTML (`scripts/generate-route-html.js`), dynamic sitemap generation (`api/sitemap.js`), and HTTP `410 Gone` de-indexing for retired experiment routes (`api/meta-render.js`).

---

## Recent Architecture & UI Updates

- **Unified Editorial Layout & Navbar:** Standardized page container widths (`max-w-6xl px-4 sm:px-6 lg:px-10`) aligned cleanly with footer columns across all inner pages, detail views, mobile drawer (`MobileNavOverlay`), and command-palette search (`Find [Ctrl K]`).
- **Monochrome Branching Project Workflows:** Replaced flat card layouts on `ProjectDetailsPage` with `Project Header -> Interactive Monochrome Branching Architecture Diagram (ProjectWorkflowDiagram + projectWorkflows.js) -> Live Preview & Case Study`.
- **Curated Skills Matrix with Hover Project Previews:** Updated Home `SkillsSection` (`ESSENTIAL_STACK_MATRIX`: 5 groups / 18 essential skills) and `/skills` (`CORE_STACK_MATRIX`: 7 groups including **Next.js**, **Redis**, **PostgreSQL**, **Supabase**, **TypeScript**, **OWASP Top 10**, **Burp Suite**, and **Gemini API**) with GPU-accelerated preview popovers (`skillProjects.js`).
- **Zero-Placeholder Accessible Forms:** Removed sample/dummy `placeholder` text across Contact, Services, Support, Login/SignIn, Profile, Receipt Portal, Newsletter, Comment, Search, and Admin CMS inputs while keeping explicit `<label>` and `aria-label` associations intact.
- **Single Consolidated Resume & Repo Updates:** Consolidated resume delivery to `/images/resume/Nikhil_Agrahari_Resume.pdf` (with permanent `301` redirects from legacy `/WebDev_Resume.pdf` and `/CyberSecurity_Resume.pdf`), added PayPal USD contribution support alongside Cashfree INR, replaced `fast-feast` with `snapurl`, and updated contact email references to `nikhilagrahari.main@gmail.com`.
- **SEO & Cache Stability:** Removed legacy `/experiments*`, `/security`, `/terminal`, `/cyber-tools`, `/dsa-lab`, `/methodology`, and `/projects/fast-feast` pages in favor of explicit `410 Gone` Vercel responses (`api/meta-render.js`), upgraded `sw.js` to `nikhil-portfolio-v7`, and fixed `scrollLock.js` ref-counted cleanup on lightbox close.

---

## Complete Technology Stack & Skills Matrix

### Application Dependencies

| Layer | Technologies & Versions (from `package.json`) |
| --- | --- |
| **Frontend Core** | React `^19.2.4`, React DOM `^19.2.4`, Vite `^8.0.1`, React Router DOM `^7.13.2`, Tailwind CSS `^3.4.17` |
| **UI, Motion & Docs** | Framer Motion `^12.38.0`, Lenis `^1.3.25`, Lucide React `^1.7.0`, React Icons `^5.6.0`, React Markdown `^10.1.0`, Remark GFM `^4.0.1`, Rehype Sanitize `^6.0.0`, React Syntax Highlighter `^16.1.1` |
| **Client Networking & SEO** | Axios `^1.14.0`, React Helmet Async `^3.0.0`, Clsx `^2.1.1`, `@vercel/analytics ^2.0.1`, Sharp `^0.34.5` |
| **Backend Runtime & DB** | Node.js (ESM), Express `^5.2.1`, MongoDB, Mongoose `^9.3.3`, Dotenv `^17.3.1`, Compression `^1.8.1`, Morgan `^1.10.1` |
| **AI & Media Generation** | `@google/generative-ai ^0.24.1` (Gemini 2.5 Flash & Embeddings), xAI Grok API (optional extraction), Cloudflare Workers AI (`flux-1-schnell`, `flux-2-klein-4b`, `flux-2-dev`, `flux-2-klein-9b`, `leonardo-phoenix`, `leonardo-lucid`, Whisper fallback) |
| **Payments, PDF & Mail** | Cashfree PG API v3 + Webhook Signatures, PayPal.Me USD, PDFKit `^0.18.0`, Resend `^6.10.0`, Nodemailer `^10.1.2` |
| **Security & Validation** | Helmet `^8.1.0`, CORS `^2.8.6`, JWT (`jsonwebtoken ^9.0.3`), `bcryptjs ^3.0.3`, Express Rate Limit `^8.3.2`, Express Validator `^7.3.1`, Express Mongo Sanitize `^2.2.0`, HPP `^0.2.3`, XSS `^1.0.15` |

### Portfolio Skills Matrix (`siteData.js`)

| Domain | Primary Stack (`CORE_STACK_MATRIX`) | Secondary Tools & Practices |
| --- | --- | --- |
| **Languages** | JavaScript, Python, TypeScript, SQL | Java, C, C#, PHP |
| **Frontend** | React.js, Next.js, Tailwind CSS, HTML5 & CSS3, Framer Motion, Redux Toolkit | React Router, TanStack Query, Dexie.js, Responsive UI |
| **Backend** | Node.js, Express.js, REST APIs, JWT & OAuth, Socket.IO, Cashfree & Razorpay | Zod, Nodemailer, Twilio, FFmpeg |
| **Databases** | MongoDB, Mongoose, Redis, PostgreSQL, Supabase | MySQL, IndexedDB |
| **Security** | OWASP Top 10, Burp Suite, Nmap, Argon2 & AES-256 | Kali Linux, Wireshark, SQLMap, Helmet & Rate Limit |
| **AI & LLM** | Gemini API, LLM Workflows, Prompt Engineering | OCR Pipelines, Semantic Search |
| **Cloud & Tools** | Vercel, Render, Cloudinary | Docker, Git & GitHub, Linux, Postman, Netlify, VS Code |

---

## System Architecture Diagram

```mermaid
flowchart TB
  subgraph Client["Frontend Layer (Vercel · React 19 + Vite 8)"]
    UI["React 19 Pages (25 Routes) & Editorial UI"]
    SWR["Persistent localStorage Cache (clientCache.js)"]
    SW["Service Worker (sw.js · nikhil-portfolio-v7)"]
    Idle["Idle Prefetcher (prefetchRoute.js & lazyWithRetry.js)"]
    UI --> SWR
    UI --> Idle
    UI <--> SW
  end

  subgraph Edge["Vercel Edge & SEO Layer (vercel.json)"]
    Meta["api/meta-render.js (OG Tags & 410 Gone)"]
    Sitemap["api/sitemap.js (Dynamic XML Sitemap)"]
    StaticHTML["dist/*.html (Build-Time Route HTML)"]
  end

  subgraph Server["Backend API (Render · Express 5)"]
    SecMW["Security Middleware Pipeline (Helmet, CORS, Rate Limit, NoSQL, XSS, HPP)"]
    Routes["REST Route Groups (/api/*)"]
    Controllers["Domain Controllers & DB-less Fallback"]
    SecMW --> Routes --> Controllers
  end

  subgraph Data["Persistence & External Integrations"]
    Mongo[("MongoDB Atlas (13 Mongoose Models)")]
    AI["Gemini 2.5 Flash + xAI Grok + Cloudflare AI"]
    Pay["Cashfree PG v3 (INR) + PayPal.Me (USD)"]
    OAuth["Google OAuth 2.0 + Admin JWT"]
    Mail["Resend / SMTP (Nodemailer) + PDFKit"]
    Stats["GitHub & LeetCode Live Stats (4h TTL + IST Reset)"]
  end

  Client --> Edge
  UI -->|"HTTPS + Bearer JWT"| SecMW
  Controllers --> Mongo
  Controllers --> AI
  Controllers --> Pay
  Controllers --> OAuth
  Controllers --> Mail
  Controllers --> Stats
```

---

## Core Module Workflows

### 1. Client Routing, SWR Cache & Service Worker Workflow

```mermaid
flowchart LR
  Build["vite build (oxc + Rolldown Vendor Chunks)"] --> SeoGen["generate-seo-assets.js (sitemap.xml & robots.txt)"]
  SeoGen --> HtmlGen["generate-route-html.js (Per-route dist/*.html)"]
  HtmlGen --> Visit["User Opens Route"]

  Visit --> EagerOrLazy{"Core Route or Lazy Route?"}
  EagerOrLazy -->|"10 Core Pages"| Immediate["Immediate Render (Zero Suspense Flash)"]
  EagerOrLazy -->|"15 Secondary/Admin Pages"| LazyRetry["lazyWithRetry (Auto Chunk Recovery)"]

  Immediate --> ReadSWR["clientCache.readCache (localStorage)"]
  LazyRetry --> ReadSWR
  ReadSWR -->|"Cached Hit"| InstantPaint["Instant UI Paint + Background Revalidate"]
  ReadSWR -->|"Cold Miss"| FetchAPI["Axios Fetch -> writeCache -> Paint"]
  InstantPaint --> IdleWarm["prefetchAllRoutesIdle (Warms Lazy Modules & CMS Data)"]
```

- **Eager Core Pages (No Suspense Flash on Refresh):** `HomePage`, `AboutPage`, `SkillsPage`, `ProjectsPage`, `JourneyPage`, `BlogPage`, `ServicesPage`, `ContactPage`, `ProjectDetailsPage`, and `NotFoundPage`.
- **Vite Code Splitting (`vite.config.js`):** Isolates `vendor-react`, `vendor-motion`, and application chunks with `oxc` minification and CSS minification.

### 2. Nikhil AI Assistant, RAG & Image Studio Workflow

```mermaid
sequenceDiagram
  actor User
  participant Drawer as "AIChatPanel / AIPage"
  participant API as "aiRoutes (/api/ai)"
  participant Ctx as "Knowledge + liveContext + RAG"
  participant Grok as "grok.provider (Optional)"
  participant Gemini as "gemini.provider (SSE Stream)"
  participant CF as "cloudflareImage.service"
  participant DB as "MongoDB (AiChatSession / AiImageUsage)"

  User->>Drawer: "Ask question / Record audio / Enter image prompt"
  alt Chat Question
    Drawer->>API: "POST /api/ai/chat (aiChatLimiter)"
    API->>Ctx: "Load markdown topics + live MongoDB CMS docs"
    opt GROK_API_KEY configured
      API->>Grok: "Extract focused factual context"
      Grok-->>API: "Extracted context"
    end
    API->>Gemini: "buildRagPrompt + streamChat (SSE tokens)"
    Gemini-->>Drawer: "Stream token chunks -> done: true"
    opt Authenticated user
      Drawer->>API: "Sync /api/ai/sessions"
      API->>DB: "Persist AiChatSession"
    end
  else Voice Input
    Drawer->>API: "POST /api/ai/transcribe"
    API-->>Drawer: "Gemini Audio -> Cloudflare Whisper fallback text"
  else Image Generation Mode
    Drawer->>API: "POST /api/ai/generate-image (model allowlist + mutex)"
    API->>DB: "Check AiImageUsage quota (2 guest / 10 auth daily)"
    API->>CF: "Run selected FLUX / Leonardo Workers AI model"
    CF-->>API: "Image dataUrl + durationMs"
    API->>DB: "recordSuccess (increment daily count)"
    API-->>Drawer: "Render generated image + updated quota"
  end
```

- **Supported Cloudflare Workers AI Image Models (`imageModelRegistry.js`):**
  1. `flux-1-schnell` (Fast — 4 steps)
  2. `flux-2-klein-4b` (Balanced — 20 steps)
  3. `flux-2-dev` (Default High Detail — 25 steps)
  4. `flux-2-klein-9b` (Advanced — 25 steps)
  5. `leonardo-phoenix` (Artistic)
  6. `leonardo-lucid` (Creative)

### 3. Payments, Webhooks & PDF Receipt Portal Workflow

```mermaid
flowchart TD
  Start["User visits /services or /support"] --> PayPath{"INR via Cashfree or USD via PayPal?"}

  PayPath -->|"USD International"| PayPal["Direct PayPal.Me Link (paypal.me/nikhilxagr)"]

  PayPath -->|"INR (Services or Support)"| CreateOrder["POST /api/payments/create-order or /create-support-order"]
  CreateOrder --> Validate["Validate serviceSlug/amountInr, phone & idempotencyKey"]
  Validate --> CFOrder["Cashfree PG v3 Order Session + Pending PaymentTransaction"]
  CFOrder --> Checkout["Cashfree Drop-in / Redirect SDK"]

  Checkout -->|"Browser Return"| Verify["POST /api/payments/verify (/payment/success)"]
  Checkout -->|"Server Callback"| Webhook["POST /api/payments/webhook (Signature Verified + PaymentWebhookEvent Dedup)"]

  Verify --> Finalize["Mark Paid + Sign Download Token + Optional Resend/SMTP Receipt Email"]
  Webhook --> Finalize

  Finalize --> Portal["/receipts Receipt Portal"]
  Portal --> OTPReq["POST /api/payments/receipts/request-access (6-Digit OTP)"]
  OTPReq --> OTPVerify["POST /api/payments/receipts/verify-access -> Portal Token"]
  OTPVerify --> PDF["GET /api/payments/receipts/:receiptNumber/download (PDFKit Receipt)"]
```

### 4. Auth, Admin CMS & Live Coding Telemetry Workflow

```mermaid
flowchart LR
  subgraph VisitorAuth["Visitor Auth (/login & /auth/callback)"]
    GoogleOAuth["Google OAuth 2.0 & Credential Login"] --> UserJWT["User JWT + User MongoDB Doc"]
    EmailPass["Register / Login (bcryptjs)"] --> UserJWT
    UserJWT --> UserFeatures["/profile, Likes, Comments, AI Sessions, Support INR"]
  end

  subgraph AdminCMS["Admin Console (/admin/login -> /admin)"]
    AdminCreds["Admin Login (POST /api/auth/login)"] --> AdminJWT["Admin JWT + adminAuthMiddleware"]
    AdminJWT --> Tabs["Manage Projects, Blogs, Journey, SiteContent, Contacts, Users, Payments & Analytics"]
  end

  subgraph Telemetry["Live Stats (codingStats.service.js)"]
    StatsReq["GET /api/coding-stats"] --> CacheCheck{"In-Memory 4h TTL & IST Date Match?"}
    CacheCheck -->|"Valid"| ReturnStats["Return Cached GitHub + LeetCode Stats"]
    CacheCheck -->|"Expired/Cold"| LiveFetch["Query GitHub GraphQL/REST & LeetCode API (Fallback Ready)"]
    LiveFetch --> ReturnStats
  end
```

### 5. SEO Meta Rendering, Sitemap & 410 Gone Workflow

```mermaid
flowchart TD
  Req["Incoming Crawler / Browser Request on Vercel"] --> RouteMatch{"vercel.json Rewrite Match?"}
  RouteMatch -->|"/sitemap.xml"| SitemapFn["api/sitemap.js -> Live Dynamic XML Sitemap"]
  RouteMatch -->|"/experiments*, /security, /terminal, /cyber-tools, /dsa-lab, /methodology, /projects/fast-feast"| GoneFn["api/meta-render.js?type=gone -> HTTP 410 Gone"]
  RouteMatch -->|"/blog/:slug or /projects/:slug"| MetaFn["api/meta-render.js -> Inject Dynamic Title, Canonical, OG Tags & JSON-LD into dist/index.html"]
  RouteMatch -->|"Standard SPA Route"| DistFallback["Serve pre-rendered dist/*.html or index.html"]
```

---

## Frontend Routes & SEO Status

All **25 page views** in `frontend/src/pages/` mapped in `frontend/src/App.jsx`:

| Route Path | Page Component | Indexing / Access | Notes |
| --- | --- | --- | --- |
| `/` | `HomePage` | Indexable | Editorial hero, Essential skills with hover projects, Featured work, GitHub heatmap, Journey, Blogs, Contact |
| `/about` | `AboutPage` | Indexable | Bio, education, current chapter timeline, SOC + full-stack focus |
| `/skills` | `SkillsPage` | Indexable | Complete 7-category stack matrix, engineering tracks, security tooling |
| `/projects` | `ProjectsPage` | Indexable | Filterable catalog of 18 built projects |
| `/projects/:slug` | `ProjectDetailsPage` | Indexable | Dynamic OG/meta, monochrome branching `ProjectWorkflowDiagram`, previews, links |
| `/journey` | `JourneyPage` | Indexable | Filterable certifications, hackathons, workshops, image lightbox gallery |
| `/blog` | `BlogPage` | Indexable | System design articles & engineering notes |
| `/blog/:slug` | `BlogDetailsPage` | Indexable | System design interactive views + likes & comments (`ArticleInteraction`) |
| `/services` | `ServicesPage` | Indexable | 4 fixed-price packages + Cashfree INR & PayPal USD checkout |
| `/contact` | `ContactPage` | Indexable | Project inquiry form persisted in MongoDB + optional email alerts |
| `/support` | `SupportPage` | Indexable | Public card/preset showcase, Cashfree INR (Google sign-in) & PayPal.Me USD |
| `/refund-policy` | `RefundPolicyPage` | Indexable | Policy details for service bookings & support contributions |
| `/privacy-policy` | `PrivacyPolicyPage` | Indexable | Data collection, OAuth & cookie/storage transparency |
| `/terms-and-conditions` | `TermsPage` | Indexable | Service scope & usage terms |
| `/cancellation-policy` | `CancellationPolicyPage` | Indexable | Order & consultation cancellation terms |
| `/delivery-policy` | `DeliveryPolicyPage` | Indexable | Digital delivery & handoff timelines |
| `/login` | `LoginPage` | `noindex` | Google OAuth + Email/Password sign-in & registration |
| `/auth/callback` | `AuthCallbackPage` | `noindex` | Google OAuth callback handler |
| `/profile` | `ProfilePage` | `noindex` | Authenticated account details, likes, comments & payment activity |
| `/receipts` | `ReceiptPortalPage` | `noindex` | Authenticated history or 6-digit email OTP verification + PDF download |
| `/payment/success` | `PaymentSuccessPage` | `noindex` | Payment verification confirmation & instant PDF receipt action |
| `/ai` | `AIPage` | `noindex` | Standalone full-screen Nikhil AI chat & Cloudflare image studio |
| `/admin/login` | `AdminLoginPage` | `noindex` | Admin console authentication |
| `/admin` | `AdminDashboardPage` | Protected | JWT-guarded Admin CMS & analytics dashboard |
| `*` | `NotFoundPage` | `404` | Unknown client path handler |

**Permanent `301` Legacy Redirects (`App.jsx` & `vercel.json`):** `/home` → `/`, `/chat` → `/ai`, `/activity` → `/profile`, `/signin` → `/login`, `/system-design` → `/blog`, `/system-design/:id` → `/blog/:id`, `/payment-success` → `/payment/success`, `/receipt-portal` → `/receipts`, `/admin/dashboard` → `/admin`, `/WebDev_Resume.pdf` → `/images/resume/Nikhil_Agrahari_Resume.pdf`, `/images/resume/WebDev_Resume.pdf` → `/images/resume/Nikhil_Agrahari_Resume.pdf`, `/images/resume/CyberSecurity_Resume.pdf` → `/images/resume/Nikhil_Agrahari_Resume.pdf`.

**Explicit HTTP `410 Gone` Routes (`vercel.json`):** `/experiments`, `/experiments/*`, `/security`, `/terminal`, `/cyber-tools`, `/dsa-lab`, `/methodology`, and `/projects/fast-feast`.

---

## Backend REST API Reference

Mounted under `/api` in `backend/src/app.js` (with graceful DB-less read fallback when `ALLOW_START_WITHOUT_DB=true` for public read/AI routes):

| Mount Path | Endpoints & Auth | Purpose |
| --- | --- | --- |
| `/api/auth` | `POST /login` (rate-limited), `GET /verify` (Admin JWT) | Admin login & session verification |
| `/api/user-auth` | `GET /google`, `GET /google/callback`, `POST /google/credential`, `POST /register`, `POST /login`, `GET /me`, `PUT /me`, `GET /activity` | Visitor Google OAuth 2.0, local registration/login & activity |
| `/api/projects` | `GET /`, `GET /:slug`, `POST /`, `PUT /:id`, `DELETE /:id` (Admin writes) | Portfolio project catalog CRUD & slug lookup |
| `/api/blogs` | `GET /`, `GET /:slug`, `POST /`, `PUT /:id`, `DELETE /:id` (Admin writes) | Engineering blogs & system design articles |
| `/api/articles` | `GET /:articleId/interactions`, `POST /:articleId/like`, `POST /:articleId/comments`, `DELETE /:articleId/comments/:commentId` | Visitor article likes & authenticated discussion threads |
| `/api/journey` | `GET /`, `POST /`, `PUT /:id`, `DELETE /:id` (Admin writes) | Hackathons, certifications, coursework & milestones |
| `/api/site-content` | `GET /`, `PUT /` (Admin JWT) | Dynamic site profile, banner, resume link & copy CMS |
| `/api/contact` | `POST /` (validated + rate-limited) | Contact inquiry submission |
| `/api/newsletter` | `POST /subscribe` | Engineering newsletter subscription |
| `/api/coding-stats` | `GET /` | Live GitHub contributions/streak + LeetCode solved metrics |
| `/api/payments` | `GET /config-status`, `POST /create-order`, `POST /create-support-order`, `POST /verify`, `POST /webhook`, `GET /receipts/:receiptNumber/download`, `POST /receipts/request-access`, `POST /receipts/verify-access`, `GET /receipts/history`, `POST /receipts/:receiptNumber/email` | Cashfree INR checkout, webhook idempotency, OTP receipt portal & PDFKit invoices |
| `/api/ai` | `POST /chat` (SSE), `GET /health`, `POST /transcribe`, `GET /image-models`, `GET /image-quota`, `POST /generate-image`, `GET /sessions`, `GET /sessions/:id`, `POST /sessions`, `PATCH /sessions/:id`, `DELETE /sessions/:id`, `DELETE /sessions` | Streaming RAG chat, voice-to-text, Cloudflare image studio & user chat sessions |
| `/api/admin` | `GET /overview`, `GET /payments`, `GET /system-status`, `GET /contacts`, `PATCH /contacts/:id/read`, `DELETE /contacts/:id`, `GET /users`, `PATCH /users/:id`, `DELETE /users/:id` (All Admin JWT) | Admin analytics dashboard, user directory, payments & message inbox |
| `/api/health` | `GET /api/health` | Express + MongoDB connection & uptime health check |

---

## Repository Structure

```text
.
├── readme.MD
├── backend/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── server.js, app.js
│       ├── ai/
│       │   ├── controllers/        # chat.controller.js, chatSession.controller.js
│       │   ├── knowledge/          # knowledge.index.js, knowledge.loader.js, liveContext.service.js
│       │   ├── prompts/            # prompt.builder.js, system.prompt.js
│       │   ├── providers/          # gemini.provider.js, grok.provider.js, provider.interface.js
│       │   ├── rag/                # chunker.js, embedder.js, rag.index.js, rag.service.js, vector.store.js
│       │   └── services/           # chat.service.js, cloudflareImage.service.js, imageModelRegistry.js
│       ├── config/                 # db.js, env.js
│       ├── constants/              # servicesCatalog.js, staticProjects.js
│       ├── controllers/            # admin*, articleInteraction*, auth*, blog*, codingStats*, contact*, journey*, newsletter*, payment*, project*, siteContent*, userAuth*
│       ├── middleware/             # adminAuthMiddleware, authMiddleware, errorMiddleware, rateLimiter, securityMiddleware, userAuthMiddleware, validateRequest
│       ├── models/                 # AiChatSession, AiImageUsage, ArticleInteraction, Blog, Contact, JourneyEntry, NewsletterSubscriber, PaymentTransaction, PaymentWebhookEvent, Project, ReceiptAccessCode, SiteContent, User
│       ├── routes/                 # 13 REST routers mounted under /api/*
│       ├── services/               # codingStats.service.js, mailer.service.js, receiptEmail.service.js
│       └── utils/                  # ApiError, apiResponse, cashfreeClient, receiptPdf, securityAudit, seoHelpers, tokenSigner
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    ├── vercel.json                 # Rewrites, HTTP 410 Gone routes, 301 redirects & CSP/HSTS headers
    ├── api/                        # Serverless handlers: meta-render.js, sitemap.js
    ├── lib/                        # seoCore.js (shared route metadata & schema builder)
    ├── public/                     # Static icons, manifest, llms.txt, resume.txt, sw.js (v7), images/resume/Nikhil_Agrahari_Resume.pdf
    ├── scripts/                    # generate-seo-assets.js, generate-route-html.js, generate-favicons.js, generate-og-image.js, optimize-images.mjs
    └── src/
        ├── App.jsx, main.jsx, App.css, index.css
        ├── components/             # admin/, ai/, animations/, auth/, blog/, home/, layout/, projects/, seo/, system-design/, ui/
        ├── constants/              # seoConfig.js, siteData.js, skillLogos.js, tokens/
        ├── context/                # SiteContentContext.jsx, ThemeContext.jsx, UserAuthContext.jsx
        ├── data/                   # projectsData.js, blogsData.js, journeyData.js, servicesData.js, commandRegistry.js, systemDesign*.js
        ├── hooks/                  # useAsyncData.js, useCodingStats.js, useNikhilAI.js
        ├── pages/                  # 25 page components
        ├── services/               # Typed Axios API clients & contentMerge.js
        └── utils/                  # clientCache.js, lazyWithRetry.js, prefetchRoute.js, projectWorkflows.js, skillProjects.js, scrollLock.js, seo.js, slugify.js, fuzzyMatch.js, loadCashfree.js
```

---

## Environment Configuration & Local Setup

### 1. Prerequisites

- **Node.js 20+** and **npm**
- **MongoDB** (local instance or MongoDB Atlas connection string)
- API credentials for optional/full integrations: Google Gemini (`GEMINI_API_KEY`), Google OAuth, Cashfree PG v3, Resend/SMTP, Cloudflare Workers AI, and xAI Grok

### 2. Backend Setup (`backend/`)

Copy `backend/.env.example` to `backend/.env` and configure variables from `backend/src/config/env.js`:

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/devportfolio
JWT_SECRET=replace_with_at_least_32_character_random_secret
ADMIN_EMAIL=your-admin-email@example.com
ADMIN_PASSWORD_HASH=$2b$10$your_bcrypt_hash
ALLOWED_ORIGINS=http://localhost:5173

# Cashfree & Receipts
CASHFREE_APP_ID=
CASHFREE_SECRET_KEY=
CASHFREE_ENVIRONMENT=sandbox
CASHFREE_WEBHOOK_SECRET=
PAYMENT_RECEIPT_TOKEN_SECRET=replace_with_long_random_secret

# OAuth & Mail
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_CALLBACK_URL=http://localhost:5000/api/user-auth/google/callback
RESEND_API_KEY=
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465

# Nikhil AI, Image Studio & Coding Stats
GEMINI_API_KEY=
GROK_API_KEY=
CLOUDFLARE_ACCOUNT_ID=
CLOUDFLARE_API_TOKEN=
GITHUB_TOKEN=
```

```powershell
cd backend
npm install
npm run dev
```

### 3. Frontend Setup (`frontend/`)

Copy `frontend/.env.example` to `frontend/.env`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

```powershell
cd frontend
npm install
npm run dev
```

### 4. Production Verification

```powershell
cd frontend
npm run lint
npm run build
```

Running `npm run build` automatically compiles the Vite bundle and executes `scripts/generate-seo-assets.js` and `scripts/generate-route-html.js` to emit pre-rendered HTML files and updated SEO assets in `dist/`.
