# Rename YourWebPro to Contractor Web Zone on the resume

YourWebPro now trades as Contractor Web Zone (yourwebpro.com). Update the Web Designer entry everywhere it appears and correct the dates to **Oct 2021 – Sep 2022** (they currently say Oct 2022).

## Context

The entry appears in five places in this repo and is copied into job-hunter:

| Where | Committed? | Line |
|---|---|---|
| `resume.md` (source of truth) | no, gitignored | 23–24 |
| `resume-src/resume-print.html` (prints to `resume.pdf`) | no | 40 |
| `resume-src/make_resume.js` (builds `resume.docx`) | no | 77 |
| `index.html` Experience section | **yes, public** | 313–316 |
| `../job-hunter` profile (`data/profile/profile.json`) and 29 Warm leads' resume copies in `data/jobs.db` | no, gitignored | n/a |

job-hunter reads `resume.md` with `bun run sync-profile`, and a lead gets its own copy of the base resume when it's accepted to Warm. Re-syncing does not touch those copies.

## Scope

- In: company name, website mention, end date, in every copy listed above.
- Out: rewording the bullets, the job title, Hot/Closed lead copies (there are none), and resumes or applications already sent.

## Decisions

- **Name format**: `Contractor Web Zone (formerly YourWebPro)`. Recruiters and background checks may know the old name, and the "formerly" note ties the two together. Use just `Contractor Web Zone` if you'd rather drop the old name.
- **Website**: leave yourwebpro.com off the resume heading. It's still the old brand's domain and the heading line is already full. Fine to add if wanted.
- **End date**: Sep 2022 everywhere, including the public site.
- **Warm lead copies**: patch them with a plain text replace in SQLite, since they may be tailored and must not be overwritten with the base resume.

## Steps

- [x] ✅ [1. Update the resume sources and rebuild the files](./01-resume-files.md)
- [x] ✅ [2. Update the public site](./02-site.md)
- [x] ✅ [3. Refresh job-hunter](./03-job-hunter.md)
