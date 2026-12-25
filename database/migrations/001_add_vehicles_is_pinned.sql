-- Safe additive migration: add is_pinned to vehicles for Top 5 homepage editorial selection.
-- Impact: Non-destructive; defaults existing rows to false. No downtime.
BEGIN;

ALTER TABLE vehicles
    ADD COLUMN IF NOT EXISTS is_pinned BOOLEAN NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS idx_vehicles_pinned_order
    ON vehicles (is_published, is_pinned, sort_order)
    WHERE is_published = TRUE AND is_pinned = TRUE;

COMMIT;
