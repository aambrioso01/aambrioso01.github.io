#!/usr/bin/env bash
# Prepare a fresh worktree for a Claude session: the CLAUDE.md "Worktree setup" step. Run from the worktree root.
# A script, because worktree-isolated sessions refuse `$(git …)` in a command line.
# From the factory plugin's templates/worktree-setup.sh: edit only the settings block.
set -euo pipefail

# --- settings ---------------------------------------------------------------
# Gitignored files to copy from the main checkout (copied, not rendered, so an unattended run needs no vault access).
COPY_FROM_MAIN=(resume.md resume.docx resume.pdf resume-src)
# Run after installing, e.g. generating a client; empty for none.
AFTER_INSTALL=""
# -----------------------------------------------------------------------------

main="$(dirname "$(git rev-parse --path-format=absolute --git-common-dir)")"
# Static site: nothing to install. The private resume files are optional, so copy whichever exist.
for f in "${COPY_FROM_MAIN[@]}"; do
  if [[ -e "$main/$f" ]]; then
    cp -R "$main/$f" .
  else
    echo "note: $main/$f not found; skipping" >&2
  fi
done
if [[ -n $AFTER_INSTALL ]]; then
  bash -c "$AFTER_INSTALL"
fi
echo "worktree ready: $(pwd)"
