-- Add customer-submitted review ratings and moderation without changing existing visibility.
BEGIN;

ALTER TABLE testimonials
    ADD COLUMN IF NOT EXISTS rating SMALLINT,
    ADD COLUMN IF NOT EXISTS moderation_status VARCHAR(16) NOT NULL DEFAULT 'approved';

UPDATE testimonials
SET moderation_status = 'pending'
WHERE rating IS NULL AND moderation_status = 'approved' AND is_published = FALSE;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'testimonials_rating_range'
          AND conrelid = 'public.testimonials'::regclass
    ) THEN
        ALTER TABLE testimonials
            ADD CONSTRAINT testimonials_rating_range
            CHECK (rating IS NULL OR rating BETWEEN 1 AND 5);
    END IF;

    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'testimonials_moderation_status_valid'
          AND conrelid = 'public.testimonials'::regclass
    ) THEN
        ALTER TABLE testimonials
            ADD CONSTRAINT testimonials_moderation_status_valid
            CHECK (moderation_status IN ('pending', 'approved', 'rejected'));
    END IF;
END $$;

COMMIT;
