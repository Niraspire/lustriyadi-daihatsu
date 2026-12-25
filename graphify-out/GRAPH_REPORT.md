# Graph Report - lustriyadi-daihatsu  (2026-12-25)

## Corpus Check
- 73 files · ~42,750 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 1, .ico 1)

## Summary
- 520 nodes · 1432 edges · 20 communities (14 shown, 6 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 18 edges (avg confidence: 0.87)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5214d0d8`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Admin Form Components
- Public and Admin Shell
- Dependencies and Security
- Admin Route Pages
- Admin Server Actions
- Authentication Flow
- Product Requirements
- Media and URL Utilities
- Shared Data Models
- TypeScript Configuration
- Root Layout and Fonts
- Next.js Branding
- Window Icon Assets
- API Route Handlers
- Document Icon Asset
- Globe Icon Asset
- Vercel Branding
- types.ts

## God Nodes (most connected - your core abstractions)
1. `IconBase()` - 41 edges
2. `getSql()` - 38 edges
3. `PublicLandingInner()` - 29 edges
4. `next` - 29 edges
5. `react` - 28 edges
6. `getAuthenticatedAdmin()` - 25 edges
7. `HeroManager()` - 21 edges
8. `CatalogManager()` - 21 edges
9. `CloseIcon()` - 20 edges
10. `CarIcon()` - 18 edges

## Surprising Connections (you probably didn't know these)
- `CatalogContent()` --calls--> `CatalogClient()`  [EXTRACTED]
  app/katalog/page.tsx → components/public/CatalogClient.tsx
- `PublicLandingProps` --references--> `HeroSlideItem`  [EXTRACTED]
  components/public/PublicLanding.tsx → lib/types.ts
- `PublicLandingProps` --references--> `TestimonialItem`  [EXTRACTED]
  components/public/PublicLanding.tsx → lib/types.ts
- `PublicLandingInner()` --calls--> `buildSocialEmbedUrl()`  [EXTRACTED]
  components/public/PublicLanding.tsx → lib/validation.ts
- `PublicLandingInner()` --calls--> `formatIndonesianDate()`  [EXTRACTED]
  components/public/PublicLanding.tsx → lib/validation.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Prototype Technology Stack** — prd_landing_page, prd_nextjs_vercel, prd_neon_postgres, prd_vercel_blob, prd_database_schema [EXTRACTED 1.00]
- **Public Sales Content Flow** — design_public_website, design_vehicle_catalog, design_promotions, design_gallery, design_testimonials, design_whatsapp_cta [EXTRACTED 1.00]
- **Single Admin Content Lifecycle** — design_administrator, design_authorization, design_publication_workflow, prd_admin_dashboard, prd_credentials_security [INFERRED 0.95]

## Communities (20 total, 6 thin omitted)

### Community 0 - "Admin Form Components"
Cohesion: 0.07
Nodes (38): ConfirmModal(), ConfirmModalProps, EMPTY_FORM, GalleryFormState, GalleryManager(), handleDelete(), handleSave(), showFeedback() (+30 more)

### Community 1 - "Public and Admin Shell"
Cohesion: 0.06
Nodes (83): AdminShell(), AdminShellProps, NAV_ITEMS, NavIcon(), ArrowDownIcon(), ArrowRightIcon(), ArrowUpIcon(), BarChartIcon() (+75 more)

### Community 2 - "Dependencies and Security"
Cohesion: 0.05
Nodes (43): eslintConfig, dependencies, bcryptjs@^3.0.3, motion@^15.0.3, @neondatabase/serverless@^1.2.2, next@16.5.3, react@19.3.1, react-dom@19.3.1 (+35 more)

### Community 3 - "Admin Route Pages"
Cohesion: 0.07
Nodes (49): AdminCatalogPage(), instant, AdminGalleryPage(), instant, AdminHeroPage(), instant, AdminDashboardLayout(), AuthenticatedLayout() (+41 more)

### Community 4 - "Admin Server Actions"
Cohesion: 0.14
Nodes (45): addHeroSlideAction(), deleteGalleryItemAction(), deleteHeroSlideAction(), deletePromotionAction(), deleteSuggestionAction(), deleteTestimonialAction(), deleteVehicleAction(), logoutAction() (+37 more)

### Community 5 - "Authentication Flow"
Cohesion: 0.10
Nodes (22): loginAction(), AdminLoginPage(), LoginContent(), metadata, isSameOrigin(), POST(), recentSubmissions, getThrottleCookie() (+14 more)

### Community 6 - "Product Requirements"
Cohesion: 0.08
Nodes (21): Admin Dashboard, Administrator Role, Gallery, Information Architecture, Promotion Management, Public Website, Sales Profile and Contact, Testimonials (+13 more)

### Community 7 - "Media and URL Utilities"
Cohesion: 0.09
Nodes (29): ALLOWED_MIMES, POST(), GET(), MIME_BY_EXT, ALLOWED_FOLDERS, deleteBlobIfManaged(), EXT_MAP, isBlobConfigured() (+21 more)

### Community 8 - "Shared Data Models"
Cohesion: 0.09
Nodes (21): 0. Instruksi utama untuk coding agent, 10. Kriteria selesai, 11. Snapshot schema Neon production (hasil audit 25 Desember 2026), 1. Homepage dan susunan section, 2.1 Layout, 2.2 Gerakan dan interaksi, 2.3 Sumber konten Gallery, 2. Revisi Gallery — dua baris marquee bergerak berlawanan (+13 more)

### Community 9 - "TypeScript Configuration"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 10 - "Root Layout and Fonts"
Cohesion: 0.25
Nodes (5): hankenGrotesk, metadata, outfit, siteUrl, sourceCodePro

### Community 12 - "Next.js Branding"
Cohesion: 0.67
Nodes (3): N Monogram, Next.js Logo, Next.js Wordmark

### Community 13 - "Window Icon Assets"
Cohesion: 0.67
Nodes (3): Application Window, Window Controls, Window Icon

### Community 19 - "types.ts"
Cohesion: 0.12
Nodes (29): AdminOverviewPage(), instant, OverviewClient(), handleSaveMonthlySale(), showToast(), OverviewClientProps, PIE_COLORS, PIE_SWATCHES (+21 more)

## Knowledge Gaps
- **13 isolated node(s):** `{ GET, POST }`, `N Monogram`, `Next.js Wordmark`, `Application Window`, `Window Controls` (+8 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 154 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `Admin Form Components` to `Public and Admin Shell`, `Dependencies and Security`, `Admin Route Pages`, `Admin Server Actions`, `Authentication Flow`, `Media and URL Utilities`, `Root Layout and Fonts`, `types.ts`?**
  _High betweenness centrality (0.139) - this node is a cross-community bridge._
- **What connects `{ GET, POST }`, `N Monogram`, `Next.js Wordmark` to the rest of the system?**
  _13 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Admin Form Components` be split into smaller, more focused modules?**
  _Cohesion score 0.06666666666666667 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Public and Admin Shell` to `Admin Form Components`, `Dependencies and Security`, `Admin Route Pages`, `Admin Server Actions`, `Authentication Flow`, `types.ts`?**
  _High betweenness centrality (0.078) - this node is a cross-community bridge._
- **Should `Public and Admin Shell` be split into smaller, more focused modules?**
  _Cohesion score 0.06060606060606061 - nodes in this community are weakly interconnected._
- **Why does `getSql()` connect `Admin Server Actions` to `Admin Route Pages`, `Authentication Flow`, `Media and URL Utilities`?**
  _High betweenness centrality (0.031) - this node is a cross-community bridge._
- **Should `Dependencies and Security` be split into smaller, more focused modules?**
  _Cohesion score 0.054078014184397165 - nodes in this community are weakly interconnected._