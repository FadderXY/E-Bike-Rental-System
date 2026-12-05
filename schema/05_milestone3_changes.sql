
BEGIN;

-- 1. Add lock state to bikes
ALTER TABLE bikes
ADD COLUMN lock_state VARCHAR(10) NOT NULL DEFAULT 'LOCKED';

ALTER TABLE bikes
ADD CONSTRAINT chk_bikes_lock_state
CHECK (lock_state IN ('LOCKED', 'UNLOCKED'));

-- Bikes already in use must be unlocked
UPDATE bikes
SET lock_state = 'UNLOCKED'
WHERE status = 'in_use';

-- 2. Add phone number to users
ALTER TABLE users
ADD COLUMN phone VARCHAR(20);

-- 3. Add sustainability columns to rentals
ALTER TABLE rentals
ADD COLUMN distance_km NUMERIC,
ADD COLUMN co2_saved_g NUMERIC,
ADD COLUMN calories_burned NUMERIC;

-- 4. Convert all existing TIMESTAMP columns
-- Interpret existing values as Cairo local time.

ALTER TABLE users
ALTER COLUMN created_at TYPE TIMESTAMPTZ
USING created_at AT TIME ZONE 'Africa/Cairo';

ALTER TABLE bikes
ALTER COLUMN last_updated_at TYPE TIMESTAMPTZ
USING last_updated_at AT TIME ZONE 'Africa/Cairo';

ALTER TABLE cards
ALTER COLUMN created_at TYPE TIMESTAMPTZ
USING created_at AT TIME ZONE 'Africa/Cairo';

ALTER TABLE rentals
ALTER COLUMN start_time TYPE TIMESTAMPTZ
USING start_time AT TIME ZONE 'Africa/Cairo',
ALTER COLUMN end_time TYPE TIMESTAMPTZ
USING end_time AT TIME ZONE 'Africa/Cairo',
ALTER COLUMN battery_depleted_at TYPE TIMESTAMPTZ
USING battery_depleted_at AT TIME ZONE 'Africa/Cairo';

ALTER TABLE payments
ALTER COLUMN paid_at TYPE TIMESTAMPTZ
USING paid_at AT TIME ZONE 'Africa/Cairo';

ALTER TABLE zone_violations
ALTER COLUMN entered_at TYPE TIMESTAMPTZ
USING entered_at AT TIME ZONE 'Africa/Cairo',
ALTER COLUMN left_at TYPE TIMESTAMPTZ
USING left_at AT TIME ZONE 'Africa/Cairo';

ALTER TABLE reports
ALTER COLUMN submitted_at TYPE TIMESTAMPTZ
USING submitted_at AT TIME ZONE 'Africa/Cairo';

COMMIT;
