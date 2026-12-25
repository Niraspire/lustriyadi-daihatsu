-- Daihatsu Purwokerto — Neon PostgreSQL schema
-- Run once in Neon SQL Editor.
-- Never put plain-text passwords, hashes, or database connection strings in this file.

BEGIN;

-- Single admin account. password_hash must contain a bcrypt hash (cost 12),
-- never a plain-text password. Provision the initial row separately.
CREATE TABLE IF NOT EXISTS admin_users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(50) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    failed_login_attempts INTEGER NOT NULL DEFAULT 0 CHECK (failed_login_attempts >= 0),
    locked_until TIMESTAMPTZ,
    last_login_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT admin_username_lowercase CHECK (username = LOWER(username))
);

CREATE TABLE IF NOT EXISTS vehicles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(120) NOT NULL,
    category VARCHAR(80),
    variant VARCHAR(150),
    description TEXT,
    price_label VARCHAR(120),
    image_url TEXT,
    sold_count INTEGER NOT NULL DEFAULT 0 CHECK (sold_count >= 0),
    is_published BOOLEAN NOT NULL DEFAULT FALSE,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS promotions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(160) NOT NULL,
    description TEXT,
    poster_url TEXT,
    starts_at DATE,
    ends_at DATE,
    service_area VARCHAR(180),
    terms TEXT,
    is_published BOOLEAN NOT NULL DEFAULT FALSE,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT promotion_date_range CHECK (
        starts_at IS NULL OR ends_at IS NULL OR ends_at >= starts_at
    )
);

CREATE TABLE IF NOT EXISTS gallery_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(160),
    image_url TEXT NOT NULL,
    alt_text VARCHAR(250),
    is_published BOOLEAN NOT NULL DEFAULT FALSE,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS testimonials (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_name VARCHAR(120) NOT NULL,
    content TEXT NOT NULL,
    is_published BOOLEAN NOT NULL DEFAULT FALSE,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Keep exactly one settings row, identified by id = 1.
CREATE TABLE IF NOT EXISTS site_settings (
    id SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    sales_name VARCHAR(120),
    sales_bio TEXT,
    sales_email VARCHAR(160),
    profile_image_url TEXT,
    hero_title VARCHAR(180),
    hero_description TEXT,
    hero_image_url TEXT,
    logo_url TEXT,
    whatsapp_number VARCHAR(32),
    whatsapp_message TEXT,
    service_area VARCHAR(180),
    instagram_url TEXT,
    facebook_url TEXT,
    youtube_url TEXT,
    tiktok_url TEXT,
    units_sold INTEGER NOT NULL DEFAULT 0 CHECK (units_sold >= 0),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Hero slideshow items (image files stored in Vercel Blob; external links must use HTTPS).
CREATE TABLE IF NOT EXISTS hero_slides (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    media_type VARCHAR(16) NOT NULL DEFAULT 'image' CHECK (media_type IN ('image', 'video')),
    media_url TEXT NOT NULL,
    caption VARCHAR(180),
    alt_text VARCHAR(250),
    is_published BOOLEAN NOT NULL DEFAULT TRUE,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Visitor suggestions submitted from the public landing page.
CREATE TABLE IF NOT EXISTS suggestions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sender_name VARCHAR(120) NOT NULL,
    message TEXT NOT NULL,
    status VARCHAR(24) NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'read', 'done')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Real daily visit counters (starts at 0, incremented by /api/visit).
CREATE TABLE IF NOT EXISTS daily_visits (
    visit_date DATE PRIMARY KEY,
    visit_count INTEGER NOT NULL DEFAULT 0 CHECK (visit_count >= 0)
);

-- Admin-recorded monthly unit sales for overview bar/line charts (no fabricated numbers).
CREATE TABLE IF NOT EXISTS monthly_sales (
    sale_month DATE PRIMARY KEY,
    units_sold INTEGER NOT NULL DEFAULT 0 CHECK (units_sold >= 0),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT monthly_sales_first_of_month CHECK (EXTRACT(DAY FROM sale_month) = 1)
);

-- Public page queries: filter published records and sort in display order.
CREATE INDEX IF NOT EXISTS idx_vehicles_public_order
    ON vehicles (is_published, sort_order);

CREATE INDEX IF NOT EXISTS idx_promotions_public_order
    ON promotions (is_published, sort_order);

CREATE INDEX IF NOT EXISTS idx_promotions_dates
    ON promotions (starts_at, ends_at);

CREATE INDEX IF NOT EXISTS idx_gallery_items_public_order
    ON gallery_items (is_published, sort_order);

CREATE INDEX IF NOT EXISTS idx_testimonials_public_order
    ON testimonials (is_published, sort_order);

CREATE INDEX IF NOT EXISTS idx_hero_slides_public_order
    ON hero_slides (is_published, sort_order);

CREATE INDEX IF NOT EXISTS idx_suggestions_status_created
    ON suggestions (status, created_at DESC);

-- Create the single settings row; fill its values through the admin dashboard.
INSERT INTO site_settings (id)
VALUES (1)
ON CONFLICT (id) DO NOTHING;

COMMIT;

-- UPGRADE NOTE (if an earlier 6-table schema is already installed):
-- Run the ALTER TABLE statements below once before using the new columns:
-- ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS category VARCHAR(80);
-- ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS sold_count INTEGER NOT NULL DEFAULT 0 CHECK (sold_count >= 0);
-- ALTER TABLE promotions ADD COLUMN IF NOT EXISTS service_area VARCHAR(180);
-- ALTER TABLE promotions ADD COLUMN IF NOT EXISTS terms TEXT;
-- ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS sales_bio TEXT;
-- ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS sales_email VARCHAR(160);
-- ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS profile_image_url TEXT;
-- ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS tiktok_url TEXT;
-- ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS units_sold INTEGER NOT NULL DEFAULT 0 CHECK (units_sold >= 0);
-- For multi-image vehicle sliders, specs, variants, numeric OTR price, and production year,
-- run database/migrations/002_add_vehicle_details_and_gallery.sql (additive and non-destructive).

-- INITIAL ADMIN PROVISIONING (run separately after generating a password hash):
-- 1. Generate a bcrypt hash locally with: npm run hash-password
-- 2. Replace <BCRYPT_HASH> below with the generated hash; never put the plain password here.
-- 3. Execute once in Neon SQL Editor, then clear terminal history/notes.
--
-- INSERT INTO admin_users (username, password_hash)
-- VALUES ('supriyadi', '<BCRYPT_HASH>');
--
-- All database access must be server-side through DATABASE_URL (pooled Neon URL).
-- The application enforces the maximum of five vehicles; do not add a DB trigger.
