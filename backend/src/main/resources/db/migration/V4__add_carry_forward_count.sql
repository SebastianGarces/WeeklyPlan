ALTER TABLE "weekly_commits" ADD COLUMN "carry_forward_count" integer DEFAULT 0 NOT NULL;

-- Backfill existing carried-forward commits using recursive CTE
WITH RECURSIVE chain AS (
    SELECT id, carried_forward_from_id, 0 AS depth
    FROM weekly_commits WHERE carried_forward_from_id IS NULL
    UNION ALL
    SELECT wc.id, wc.carried_forward_from_id, chain.depth + 1
    FROM weekly_commits wc JOIN chain ON wc.carried_forward_from_id = chain.id
)
UPDATE weekly_commits SET carry_forward_count = chain.depth
FROM chain WHERE weekly_commits.id = chain.id AND chain.depth > 0;
