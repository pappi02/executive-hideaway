-- Weekly posters: offers that repeat on set days of the week (Mocktail Night
-- every Thursday) instead of running between two dates. See lib/poster-rotation.ts
-- for how they take turns in the pop-up.
--
-- Safe to apply before the code that reads it is deployed: existing posters keep
-- their end date and an empty "weekdays", which is exactly how they behave today.

-- 0 = Sunday ... 6 = Saturday, Nairobi time. Empty = a dated poster. Nullable
-- with a default, as Prisma declares list columns (like "highlights").
ALTER TABLE "Poster" ADD COLUMN "weekdays" INTEGER[] DEFAULT ARRAY[]::INTEGER[];
ALTER TABLE "Poster" ADD CONSTRAINT "Poster_weekdays_range" CHECK ("weekdays" <@ ARRAY[0, 1, 2, 3, 4, 5, 6]);

-- A weekly poster may run with no end date (until paused or deleted). A dated
-- poster must still end. ("Poster_dates_check", endsAt > startsAt, still holds
-- whenever there is an end.)
ALTER TABLE "Poster" ALTER COLUMN "endsAt" DROP NOT NULL;
ALTER TABLE "Poster" ADD CONSTRAINT "Poster_endsAt_or_weekly" CHECK ("endsAt" IS NOT NULL OR COALESCE(cardinality("weekdays"), 0) > 0);

-- The resort's three standing bar offers, from the owner's December 2026 posters
-- (public/posters/weekly-*.webp). Wording is taken from the posters only: none of
-- them gives hours or conditions beyond what is written here.
INSERT INTO "Poster" (
    "id", "title", "imageUrl", "linkUrl", "ctaLabel", "kind", "summary", "details", "highlights", "priceText",
    "location", "terms", "startsAt", "endsAt", "weekdays", "delaySeconds", "autoCloseSeconds", "timesPerDay", "priority", "updatedAt"
)
VALUES
(
    'weekly-happy-hour',
    'Happy Hour, every day',
    '/posters/weekly-happy-hour.webp',
    '/menu#bar-drinks',
    'See the drinks menu',
    'offer',
    'Unbeatable deals on your favourite house specials, Monday to Sunday.',
    'Sip, chill, repeat, daily. Ask at the bar for today''s house specials.',
    ARRAY['House specials at happy-hour prices', 'Every day of the week'],
    NULL,
    'The bar, Kileleshwa',
    NULL,
    CURRENT_TIMESTAMP AT TIME ZONE 'UTC',
    NULL,
    ARRAY[0, 1, 2, 3, 4, 5, 6],
    8,
    8,
    1,
    0,
    CURRENT_TIMESTAMP AT TIME ZONE 'UTC'
),
(
    'weekly-mad-mondays',
    'Mad Mondays: 25% off beverages',
    '/posters/weekly-mad-mondays.webp',
    '/menu#bar-drinks',
    'See the drinks menu',
    'offer',
    'Every Monday, enjoy 25% off on beverages.',
    NULL,
    ARRAY[]::TEXT[],
    '25% off beverages',
    'The bar, Kileleshwa',
    NULL,
    CURRENT_TIMESTAMP AT TIME ZONE 'UTC',
    NULL,
    ARRAY[1],
    8,
    8,
    2,
    0,
    CURRENT_TIMESTAMP AT TIME ZONE 'UTC'
),
(
    'weekly-mocktail-night',
    'Mocktail Night, every Thursday',
    '/posters/weekly-mocktail-night.webp',
    'https://wa.me/254719506995?text=Hi%2C%20I%27d%20like%20to%20RSVP%20for%20Mocktail%20Night%20on%20Thursday.',
    'RSVP on WhatsApp',
    'event',
    'Raise your glasses high, it''s Thirsty Thursday. Mocktails, music and beats until midnight.',
    NULL,
    ARRAY['Mocktail night', 'Dance, music and beats', 'Open till midnight'],
    NULL,
    'The Hideaway, Kileleshwa',
    'RSVP only.',
    CURRENT_TIMESTAMP AT TIME ZONE 'UTC',
    NULL,
    ARRAY[4],
    8,
    8,
    2,
    0,
    CURRENT_TIMESTAMP AT TIME ZONE 'UTC'
)
ON CONFLICT ("id") DO NOTHING;
