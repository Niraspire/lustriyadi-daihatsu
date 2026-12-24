# Graph Report - lustriyadi-daihatsu  (2026-12-24)

## Corpus Check
- Corpus is ~32,752 words - fits in a single context window. You may not need a graph.

## Summary
- 431 nodes · 1217 edges · 19 communities (13 shown, 6 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 11 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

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

## God Nodes (most connected - your core abstractions)
1. `IconBase()` - 37 edges
2. `getSql()` - 36 edges
3. `getAuthenticatedAdmin()` - 26 edges
4. `next` - 25 edges
5. `PublicLandingInner()` - 23 edges
6. `react` - 23 edges
7. `HeroManager()` - 21 edges
8. `requireAdminPage()` - 20 edges
9. `CatalogManager()` - 19 edges
10. `OverviewClient()` - 18 edges

## Surprising Connections (you probably didn't know these)
- `handleSubmit()` --calls--> `saveSettingsAction()`  [EXTRACTED]
  components/admin/SettingsManager.tsx → app/admin/actions.ts
- `AdminCatalogPage()` --calls--> `CatalogManager()`  [EXTRACTED]
  app/admin/(dashboard)/catalog/page.tsx → components/admin/CatalogManager.tsx
- `AdminGalleryPage()` --calls--> `GalleryManager()`  [EXTRACTED]
  app/admin/(dashboard)/gallery/page.tsx → components/admin/GalleryManager.tsx
- `AdminHeroPage()` --calls--> `HeroManager()`  [EXTRACTED]
  app/admin/(dashboard)/hero/page.tsx → components/admin/HeroManager.tsx
- `AuthenticatedLayout()` --calls--> `AdminShell()`  [EXTRACTED]
  app/admin/(dashboard)/layout.tsx → components/admin/AdminShell.tsx

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Public Sales Content Flow** — design_public_website, design_vehicle_catalog, design_promotions, design_gallery, design_testimonials, design_whatsapp_cta [EXTRACTED 1.00]
- **Single Admin Content Lifecycle** — design_administrator, design_authorization, design_publication_workflow, prd_admin_dashboard, prd_credentials_security [INFERRED 0.95]
- **Prototype Technology Stack** — prd_landing_page, prd_nextjs_vercel, prd_neon_postgres, prd_vercel_blob, prd_database_schema [EXTRACTED 1.00]

## Communities (19 total, 6 thin omitted)

### Community 0 - "Admin Form Components"
Cohesion: 0.06
Nodes (51): CatalogManager(), handleDelete(), handleSave(), showFeedback(), CATEGORIES, EMPTY_FORM, VehicleFormState, ConfirmModal() (+43 more)

### Community 1 - "Public and Admin Shell"
Cohesion: 0.08
Nodes (62): HomeContent(), HomePage(), HomeSkeleton(), AdminShell(), AdminShellProps, NAV_ITEMS, NavIcon(), OverviewClient() (+54 more)

### Community 2 - "Dependencies and Security"
Cohesion: 0.05
Nodes (44): eslintConfig, dependencies, bcryptjs@^3.0.3, motion@^15.0.3, @neondatabase/serverless@^1.2.2, next@16.5.3, react@19.3.1, react-dom@19.3.1 (+36 more)

### Community 3 - "Admin Route Pages"
Cohesion: 0.12
Nodes (34): AdminCatalogPage(), AdminGalleryPage(), AdminHeroPage(), AdminDashboardLayout(), AuthenticatedLayout(), metadata, AdminOverviewPage(), AdminPromoPage() (+26 more)

### Community 4 - "Admin Server Actions"
Cohesion: 0.21
Nodes (36): addHeroSlideAction(), deleteGalleryItemAction(), deleteHeroSlideAction(), deletePromotionAction(), deleteSuggestionAction(), deleteTestimonialAction(), deleteVehicleAction(), logoutAction() (+28 more)

### Community 5 - "Authentication Flow"
Cohesion: 0.11
Nodes (19): loginAction(), AdminLoginPage(), LoginContent(), metadata, isSameOrigin(), POST(), recentSubmissions, isSameOrigin() (+11 more)

### Community 6 - "Product Requirements"
Cohesion: 0.08
Nodes (21): Admin Dashboard, Administrator Role, Gallery, Information Architecture, Promotion Management, Public Website, Sales Profile and Contact, Testimonials (+13 more)

### Community 7 - "Media and URL Utilities"
Cohesion: 0.15
Nodes (18): ALLOWED_MIMES, POST(), ALLOWED_FOLDERS, EXT_MAP, isAllowedFolder(), isBlobConfigured(), UploadFolder, uploadImageBlob() (+10 more)

### Community 8 - "Shared Data Models"
Cohesion: 0.18
Nodes (19): OverviewClientProps, PIE_COLORS, PIE_SWATCHES, HeroSlideshowProps, PublicLandingProps, ActionResult, EMPTY_SETTINGS, GalleryItem (+11 more)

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

## Knowledge Gaps
- **13 isolated node(s):** `{ GET, POST }`, `Gallery`, `Sales Profile and Contact`, `Static Social Video Configuration`, `Vercel Blob Storage` (+8 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 117 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `Admin Form Components` to `Public and Admin Shell`, `Dependencies and Security`, `Admin Route Pages`, `Admin Server Actions`, `Authentication Flow`, `Media and URL Utilities`, `Shared Data Models`, `Root Layout and Fonts`?**
  _High betweenness centrality (0.147) - this node is a cross-community bridge._
- **What connects `{ GET, POST }`, `Gallery`, `Sales Profile and Contact` to the rest of the system?**
  _13 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Admin Form Components` be split into smaller, more focused modules?**
  _Cohesion score 0.056140350877192984 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Public and Admin Shell` to `Admin Form Components`, `Dependencies and Security`, `Admin Route Pages`, `Authentication Flow`, `Shared Data Models`?**
  _High betweenness centrality (0.091) - this node is a cross-community bridge._
- **Should `Public and Admin Shell` be split into smaller, more focused modules?**
  _Cohesion score 0.0763963963963964 - nodes in this community are weakly interconnected._
- **Why does `getSql()` connect `Admin Server Actions` to `Admin Route Pages`, `Authentication Flow`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._
- **Should `Dependencies and Security` be split into smaller, more focused modules?**
  _Cohesion score 0.05357142857142857 - nodes in this community are weakly interconnected._