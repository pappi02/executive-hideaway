-- The Happy Hour and Mocktail Night posters carry Santa hats, so they end with
-- the festive season: Tuesday 5 January 2027, 23:59 Nairobi time (20:59 UTC).
-- After that they stop popping up and leave the offers sections; upload a new
-- image and clear the end date in /admin/posters to bring them back.
-- Mad Mondays has no festive artwork and keeps running with no end date.
-- Only posters still without an end date are changed, so an end date already
-- set in the admin dashboard is kept.
UPDATE "Poster"
SET "endsAt" = TIMESTAMP '2027-01-05 20:59:59.999',
    "updatedAt" = CURRENT_TIMESTAMP AT TIME ZONE 'UTC'
WHERE "id" IN ('weekly-happy-hour', 'weekly-mocktail-night')
  AND "endsAt" IS NULL;
