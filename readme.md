# TurboIron

TurboIron is a Next.js catalogue website for industrial gas turbine parts and related services. Visitors can search and filter parts, browse manufacturer and equipment directories, read technical guides, and contact the sales team.

## Features

- Searchable parts catalogue with category, manufacturer, and platform browsing.
- Part detail pages, catalogue filters, and quote/contact forms.
- Company, FAQ, and technical guide pages.
- HTML and XML sitemaps, metadata, and robots/LLM discovery routes with public FAQ answers.
- JSON-backed catalogue and site content.

## Technology

- Next.js App Router 16
- React 19 and TypeScript
- Tailwind CSS
- Node.js route handlers for search, contact, enquiries, chat, form tokens, and health checks

## Requirements

- Node.js 22 or later
- npm

## Get Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Common Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run build` | Generate and validate catalogue data, run project checks, and build for production |
| `npm run start` | Run the production build |
| `npm run data:build` | Generate catalogue shards and search data from source JSON |
| `npm run data:validate` | Validate generated catalogue data |
| `npm run parts:check` | Check part detail URLs and canonical slugs |
| `npm run faq:check` | Check FAQ counts |
| `npm run seo:check` | Check SEO metadata and content rules |
| `npm run links:check` | Check internal links and route coverage |
| `npm run typecheck` | Run the TypeScript compiler without emitting files |
| `npm run lint` | Run ESLint |

`npm run build` automatically runs the `prebuild` checks before Next.js builds
the application. `npm run start` requires a successful production build first.

## Project Structure

```text
turboiron/
├── public/
│   ├── data/
│   │   ├── products.json          # Current catalogue source
│   │   ├── legacy-catalog.json    # Legacy catalogue source
│   │   ├── parts/                 # Generated part-detail JSON shards
│   │   ├── search-index.json      # Generated search index
│   │   └── *.json                 # Navigation, brands, FAQs, guides, site content
│   ├── images/                    # Logo, social images, and placeholders
│   └── favicon.ico, icon-192.png, apple-touch-icon.png
├── scripts/                       # Data builder, migration, and validation scripts
├── src/
│   ├── app/
│   │   ├── api/                   # parts, search, contact, enquiry, chat, etc.
│   │   ├── parts/                 # Canonical part catalogue and detail routes
│   │   ├── brands/, categories/   # Manufacturer and category routes
│   │   ├── platforms/, products/  # Platform and legacy product routes
│   │   ├── blog/, about/, contact/, faq/, services/
│   │   ├── directory/, sitemap/  # Directory and sitemap pages
│   │   ├── layout.tsx             # Shared site shell and metadata
│   │   ├── loading.tsx            # Route loading fallback
│   │   ├── globals.css            # Global styles
│   │   ├── robots.ts, sitemap.ts
│   │   └── llms.txt/              # LLM discovery route
│   ├── components/
│   │   ├── catalog/               # Part cards, details, filters, directories
│   │   ├── layout/                # Navigation, footer, shared loading UI
│   │   ├── search/, chat/         # Search and assistant interfaces
│   │   ├── contact/, enquiry/     # Contact and quote forms
│   │   └── blog/, home/, seo/, ui/, forms/
│   ├── lib/                       # Data access, catalog, SEO, mail, security
│   ├── types/                     # Shared TypeScript types
│   └── proxy.ts                   # Request proxy rules
├── Dockerfile                     # Production container build
├── docker-compose.yml             # Container deployment settings
├── next.config.ts                 # Next.js configuration
└── package.json                   # Dependencies and npm scripts
```

### Where to Make Common Changes

- **Pages and URLs:** `src/app/`
- **Shared UI:** the relevant area under `src/components/`
- **Catalogue source records:** `public/data/products.json` and
  `public/data/legacy-catalog.json`
- **Navigation and site text:** the related JSON files in `public/data/`
- **Data generation and checks:** `scripts/`
- **Server-side data, SEO, email, and security:** `src/lib/`
- **Shared TypeScript types:** `src/types/index.ts`

## Catalogue Data Workflow

The data builder reads `public/data/products.json` and
`public/data/legacy-catalog.json`, then generates part shards and search data.
Edit source JSON rather than generated files in `public/data/parts/`. After
changing catalogue sources, run:

```bash
npm run data:build
npm run data:validate
```

## Main Routes and APIs

- `/parts` and `/parts/[slug]` — searchable parts catalogue and detail pages
- `/categories` and `/categories/[slug]` — categories
- `/brands` and `/brands/[slug]` — manufacturers
- `/platforms` and `/platforms/[slug]` — equipment platforms
- `/blog` and `/blog/[slug]` — technical guides
- `/about`, `/services`, `/contact`, and `/faq` — company and support pages
- `/sitemap` and `/sitemap-index.xml` — HTML and XML sitemaps

API handlers are in `src/app/api/`. They cover parts, search, contact, enquiries,
chat, form tokens, and health checks.

## Environment Configuration

Create a local `.env` file for live email and protected-form integrations. Do
not commit credentials or secrets.

| Variable | Purpose |
| --- | --- |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM` | SMTP delivery for contact and enquiry messages |
| `SMTP_SECURE` | Set to `true` for secure SMTP; port `465` is secure by default |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Cloudflare Turnstile widget key |
| `TURNSTILE_SECRET_KEY` | Server-side Turnstile verification |
| `TURNSTILE_EXPECTED_HOSTNAME` | Optional hostname check for Turnstile responses |
| `FORM_TOKEN_SECRET` | HMAC secret for form tokens; use at least 32 characters |

## Docker

```bash
docker compose up --build
```

The application is available at [http://localhost:3000](http://localhost:3000).
