---
type: Guide
title: Background dev stack
description: bin/dev/dev-stack.sh serves the site in the background, for /factory:serve and other devices on the tailnet.
resource: ../../bin/dev/dev-stack.sh
tags: [dev, serve, tailnet]
---

# Background dev stack

`bin/dev/dev-stack.sh` serves the static site with `python3 -m http.server` on port 4400 in the background, from whichever checkout it is run in. `/factory:serve` uses it through `devboard.json`'s `stations.servers` to serve a branch from a `serve-<issue>` worktree, but it is plain dev tooling.

```bash
# stop anything a previous `up` started, start the stack from this checkout, print the URL
bin/dev/dev-stack.sh up

# stop what `up` started
bin/dev/dev-stack.sh down
```

* State lives in `${TMPDIR}/portfolio-dev-stack/`. That covers the pid files, one log per process, and `servers.lock` (`pid`, `issue`, `branch`, `since`, `root`), which devboard reads to show what is being served.
* Serving is last-one-wins: `up` stops the previous stack first. If one of the stack's ports is held by something it didn't start, such as a server you started yourself, it refuses without killing anything.

# From another device

The server listens on all interfaces, so with Tailscale on the laptop and on the device, the site is at `http://<machine>.<tailnet>.ts.net:4400`. The first time, macOS may ask to allow incoming connections for `python3`.
