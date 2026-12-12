# 2. Update the public site

## Goal

The Experience section on https://aambrioso01.github.io shows the new name and dates.

## Tasks

1. `index.html` around line 313:
   - `<div class="when">Oct 2021 – Sep 2022<br>Remote</div>`
   - `<h3>Contractor Web Zone <span class="role">(formerly YourWebPro)</span></h3>`, or plain text in the `h3` if the span styling looks off.
2. Add a bullet under today's date at the top of `docs/log.md`.
3. Branch, commit (`Rename YourWebPro to Contractor Web Zone`), open a PR. Merging to `master` publishes it.

## Verification

`bin/dev/dev-stack.sh up`, open http://localhost:4400 and look at the Experience section: no console errors, and at 375px the longer heading wraps cleanly with no sideways scroll. `bin/dev/dev-stack.sh down` when done.

## Notes

Only committed change in the plan.
