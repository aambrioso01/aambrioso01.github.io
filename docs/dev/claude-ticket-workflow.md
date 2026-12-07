---
type: Guide
title: Claude ticket workflow
description: How this repo uses the factory plugin's ticket workflow, and its commit message areas.
resource: ../../CLAUDE.md
tags: [dev, claude, workflow]
---

# Claude ticket workflow

The skills (issue, refine, plan, work, no-plan, serve, scout) and devboard's hooks come from the `factory` plugin, installed once per laptop ([repo-setup.md](https://github.com/mjarvis1997/factory/blob/main/plugin/docs/repo-setup.md#1-install-the-plugin)). Its [workflow.md](https://github.com/mjarvis1997/factory/blob/main/plugin/docs/workflow.md) covers the lifecycle, board Status, launching, and guardrails. The repo settings the skills read are in the **Ticket workflow** section of [CLAUDE.md](../../CLAUDE.md). Sessions run as the account in each developer's devboard profile ([Claude + GitHub](/dev/claude-github.md)), and serving uses the [background dev stack](/guides/dev-stack.md).

# Commit messages

Every commit the `plan` and `work` ticket flows write has the subject `#<issue>: (<area>) <blurb>`.

Areas:

* `site`: `index.html` (the page's markup and CSS) and other site assets.
* `circuit`: `js/circuit.js`, the section background animation.
* `tetris`: `tetris/` and `js/tetris-popup.js`.
* `dev`: anything else outside `plans/` (`docs/`, `bin/dev/`, `CLAUDE.md`, `devboard.json`, root config).
* `plan`: a commit that only touches `plans/`.

Derive the area from `git diff --cached --name-only` with the paths above. `plans/` counts only when nothing else is staged. Join several areas with `/` in the order listed, so a step that also ticks `OVERVIEW.md` is labelled by its code. The resume files are gitignored, so no commit has a resume area.

Examples:

* `#12: (site) Add a metrics row to the Audiofiler card`
* `#12: (site/circuit) Give the contact section its own board color`
* `#7: (plan) Project screenshots`
* `#7: (plan) mark plan done`
