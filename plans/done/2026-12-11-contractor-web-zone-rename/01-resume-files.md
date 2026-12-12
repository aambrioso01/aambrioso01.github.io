# 1. Update the resume sources and rebuild the files

## Goal

`resume.md`, `resume.docx` and `resume.pdf` say Contractor Web Zone (formerly YourWebPro), Oct 2021 – Sep 2022.

## Tasks

1. `resume.md` line 23–24:
   ```
   ### Contractor Web Zone (formerly YourWebPro)
   **Web Designer** · Remote · Oct 2021 – Sep 2022
   ```
2. `resume-src/resume-print.html` line 40:
   `<span>Contractor Web Zone (formerly YourWebPro)</span><span class="right">Oct 2021 – Sep 2022</span>`
3. `resume-src/make_resume.js` line 77:
   `headline('Contractor Web Zone (formerly YourWebPro)', 'Oct 2021 – Sep 2022'),`
4. Rebuild the docx: `node resume-src/make_resume.js resume.docx` (needs the `docx` npm package; `npx -p docx node …` or a temp `npm i docx` if it isn't installed).
5. Rebuild the pdf: open `resume-src/resume-print.html` in Chrome and Print → Save as PDF to `resume.pdf` (or `chrome --headless --print-to-pdf=resume.pdf resume-src/resume-print.html`).

## Verification

- `grep -rn "YourWebPro\|Oct 2022" resume.md resume-src` shows only the "(formerly YourWebPro)" lines.
- Open `resume.pdf` and `resume.docx`: the heading fits on one line with the dates right-aligned, and the resume is still one page.

## Notes

All three files are gitignored, so there's nothing to commit for this step.
