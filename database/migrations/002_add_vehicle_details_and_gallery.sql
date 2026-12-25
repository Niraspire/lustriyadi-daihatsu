-- Safe additive migration: add multi-image gallery, vehicle videos, full specifications,
-- variants, numeric OTR price, and production year to vehicles.
-- Production already has these columns; do not execute this record there again.
-- Impact: Non-destructive; all new columns are nullable and existing rows keep working seamlessly.
-- No existing tables, columns, or data are dropped, renamed, or reset.
BEGIN;

ALTER TABLE vehicles
    ADD COLUMN IF NOT EXISTS price_from_idr BIGINT,
    ADD COLUMN IF NOT EXISTS production_year SMALLINT,
    ADD COLUMN IF NOT EXISTS engine_capacity VARCHAR(80),
    ADD COLUMN IF NOT EXISTS engine_spec TEXT,
    ADD COLUMN IF NOT EXISTS fuel_type VARCHAR(60),
    ADD COLUMN IF NOT EXISTS transmission VARCHAR(120),
    ADD COLUMN IF NOT EXISTS seating_capacity VARCHAR(60),
    ADD COLUMN IF NOT EXISTS dimensions VARCHAR(200),
    ADD COLUMN IF NOT EXISTS exterior_features TEXT,
    ADD COLUMN IF NOT EXISTS interior_features TEXT,
    ADD COLUMN IF NOT EXISTS safety_features TEXT,
    ADD COLUMN IF NOT EXISTS available_colors TEXT,
    ADD COLUMN IF NOT EXISTS variants_json JSONB,
    ADD COLUMN IF NOT EXISTS gallery_images TEXT[],
    ADD COLUMN IF NOT EXISTS videos_json JSONB;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint c
        WHERE c.conrelid = 'public.vehicles'::regclass
          AND c.contype = 'c'
          AND replace(lower(pg_get_constraintdef(c.oid)), ' ', '') LIKE '%price_from_idr>=0%'
    ) THEN
        ALTER TABLE vehicles
            ADD CONSTRAINT vehicles_price_from_idr_non_negative
            CHECK (price_from_idr IS NULL OR price_from_idr >= 0);
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'vehicles_production_year_range'
    ) THEN
        ALTER TABLE vehicles
            ADD CONSTRAINT vehicles_production_year_range
            CHECK (production_year IS NULL OR (production_year >= 1990 AND production_year <= 2100));
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'vehicles_variants_json_array'
    ) THEN
        ALTER TABLE vehicles
            ADD CONSTRAINT vehicles_variants_json_array
            CHECK (variants_json IS NULL OR jsonb_typeof(variants_json) = 'array');
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'vehicles_videos_json_array'
    ) THEN
        ALTER TABLE vehicles
            ADD CONSTRAINT vehicles_videos_json_array
            CHECK (videos_json IS NULL OR jsonb_typeof(videos_json) = 'array');
    END IF;
END $$;

COMMIT;
