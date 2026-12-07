# Portfolio site

A static single-page portfolio, served by GitHub Pages (legacy build) from `master` at https://aambrioso01.github.io. No build step: `index.html` holds the markup and CSS, `js/circuit.js` the Three.js section backgrounds, and `tetris/` the game behind the Play button. `archive/ragtag/` is the old Ragtag Records site, kept as it was. Every committed file is public on the site, so keep anything private out of the repo: the resume files (`resume.md`, `resume.docx`, `resume.pdf`, `resume-src/`) carry a phone number and are gitignored on purpose. The docs map is [docs/index.md](docs/index.md).

## Ticket workflow

Repo settings for the `factory` plugin's skills ([repo-setup.md](https://github.com/mjarvis1997/factory/blob/main/plugin/docs/repo-setup.md)).

- **Worktree setup**: `bin/dev/worktree-setup.sh`. It copies the gitignored resume files from the main checkout when they exist; nothing to install.
- **Verify**: there are no tests. Serve the branch (`bin/dev/dev-stack.sh up`) and load http://localhost:4400 in a browser: no console errors, every section's circuit canvas animates, and the Tetris ▶ Play button opens the game and Esc closes it. Check the page at a phone width (375px) too, with no sideways scroll.
- **Commit areas**: [Commit messages](docs/dev/claude-ticket-workflow.md#commit-messages).
- **Try it**: `bin/dev/dev-stack.sh up`, then open http://localhost:4400; `bin/dev/dev-stack.sh down` when done.
- **Docs**: the OKF bundle, [docs/index.md](docs/index.md).
- **Scale**: one developer, a personal site; bias hard toward the smallest change.
- **Serve notes**: it is one page, so link the root and name the section the change is in. Anything merged to `master` goes live on Pages within a minute or two.

## Planning sessions

Plans live in `plans/todo/`, one subfolder per plan with one file per step plus an `OVERVIEW.md`. Tick each step ✅ as it finishes, and move the folder to `plans/done/` in the change that finishes the last step. Review of the branch or PR is the approval. Use `/p` for the layout and rules.

## Keeping documentation current

Update a doc in the same change that makes it stale. Docs are an OKF bundle ([okf.md](https://github.com/mjarvis1997/factory/blob/main/plugin/docs/okf.md)): every page keeps valid frontmatter (`type`, `title`, `description`), a new page is listed in its folder's `index.md`, and each change adds a bullet under today's date at the top of `docs/log.md`.

## Links in replies

Write URLs as bare URLs or markdown links, never inside backticks. Make every PR or issue mention a link whose text is `PR #<n>` or `Issue #<n>`.

## Commits and PRs

No Co-Authored-By or Claude-Session trailers, and no "Generated with Claude Code" footer or session link in PR bodies.
