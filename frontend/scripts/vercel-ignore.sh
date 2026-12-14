#!/usr/bin/env bash
# Vercel reads the exit code here: 0 skips the build, 1 builds.
# The command runs from the project root directory, which is frontend.

set -u

prev="${VERCEL_GIT_PREVIOUS_SHA:-}"

# No baseline means a first deployment or an uncertain state. Build.
if [ -z "$prev" ]; then
  exit 1
fi

# A redeploy of the same commit (env change, manual retry) must rebuild.
# Without this, the empty diff skips the build and the new configuration never ships.
if [ -n "${VERCEL_GIT_COMMIT_SHA:-}" ] && [ "$prev" = "$VERCEL_GIT_COMMIT_SHA" ]; then
  exit 1
fi

# Vercel clones with depth 10, so the previous SHA may not be in the clone.
if ! git cat-file -e "${prev}^{commit}" 2>/dev/null; then
  git fetch --depth=1 origin "$prev" >/dev/null 2>&1 || exit 1
fi

git cat-file -e "${prev}^{commit}" 2>/dev/null || exit 1

# Any change under frontend counts, including its lockfile and this config.
git diff --quiet "$prev" HEAD -- . || exit 1

exit 0
