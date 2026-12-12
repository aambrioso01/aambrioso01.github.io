# 3. Refresh job-hunter

## Goal

job-hunter's base resume and every Warm lead's resume copy use the new name and dates.

## Tasks

Run in `../job-hunter`:

1. `bun run cli sync-profile` to re-read `resume.md` into `data/profile/profile.json`.
2. Back up the database: `cp data/jobs.db data/jobs.db.bak-2026-12-11`.
3. Patch the Warm copies (29 resume documents today):
   ```sql
   UPDATE documents
   SET content = replace(replace(content,
       '### YourWebPro', '### Contractor Web Zone (formerly YourWebPro)'),
       'Oct 2021 – Oct 2022', 'Oct 2021 – Sep 2022')
   WHERE kind = 'resume' AND content LIKE '%YourWebPro%'
     AND content NOT LIKE '%Contractor Web Zone%';
   ```
   Then list any rows that still show the old heading in a different shape (tailored copies) and fix those by hand:
   `SELECT job_id FROM documents WHERE content LIKE '%YourWebPro%' AND content NOT LIKE '%Contractor Web Zone%';`

## Verification

- `grep -c "Contractor Web Zone" data/profile/profile.json` is at least 1.
- The second query above returns no rows.
- `bun run start`, open http://localhost:4500, Warm tab: a lead's resume shows the new heading. Accepting a Cold lead copies the new base resume onto it.

## Notes

Depends on step 1 (`resume.md` must be updated first). No code changes and nothing to commit in job-hunter.
