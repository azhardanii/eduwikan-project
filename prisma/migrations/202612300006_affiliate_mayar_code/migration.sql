ALTER TABLE "Affiliate" ADD COLUMN "mayarCode" TEXT;

-- One code per account. DISTINCT ON keeps the unique index safe if two accounts pasted the same code.
UPDATE "Affiliate" a SET "mayarCode" = s.code
FROM (
  SELECT DISTINCT ON (code) code, "userId"
  FROM (
    SELECT DISTINCT ON (x."userId") x."userId", split_part(l.value, '?ma=', 2) AS code
    FROM "Affiliate" x, jsonb_each_text(x."links") l
    WHERE l.value LIKE '%?ma=_%'
    ORDER BY x."userId", l.key
  ) one
  ORDER BY code, "userId"
) s
WHERE a."userId" = s."userId";

CREATE UNIQUE INDEX "Affiliate_mayarCode_key" ON "Affiliate"("mayarCode");
