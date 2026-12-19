#!/usr/bin/env bash
# Core-path guard for Auto Cortex instance repos.
#
# An instance repo is a copy of core plus the instance's own files (listed in
# .autocortex/instance-paths). This script fails if anything else differs from
# the core release named in .autocortex/core-version.
#
#   scripts/check-core-paths.sh
#
# In the core repo there is no .autocortex/core-version, so it passes.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"

version_file=.autocortex/core-version
if [ ! -f "$version_file" ]; then
  echo "No $version_file: this is the core repo, nothing to check."
  exit 0
fi

core=$(tr -d '[:space:]' < "$version_file")
if ! git rev-parse -q --verify "refs/tags/$core" >/dev/null; then
  echo "Core tag $core is not in this repo. Fetch it from core and push it here:"
  echo "  git fetch core tag $core && git push origin $core"
  exit 1
fi
if ! git merge-base --is-ancestor "$core" HEAD; then
  echo "This branch does not contain core $core. Merge it first: git merge $core"
  exit 1
fi

# The allowed list comes from the core tag, not from this branch.
patterns=()
while IFS= read -r line; do
  line=$(printf '%s' "${line%%#*}" | tr -d '[:space:]')
  [ -n "$line" ] && patterns+=("$line")
done < <(git show "$core:.autocortex/instance-paths")

tables=nhost/metadata/databases/default/tables/tables.yaml
violations=()
while IFS= read -r file; do
  [ -z "$file" ] && continue
  allowed=false
  for pattern in "${patterns[@]}"; do
    # shellcheck disable=SC2254 # the pattern is a glob on purpose
    case "$file" in $pattern) allowed=true; break ;; esac
  done
  if [ "$allowed" = false ] && [ "$file" = "$tables" ]; then
    # Only added add-on includes are allowed in the shared table list.
    other=$(git diff -U0 "$core" HEAD -- "$file" | grep -E '^[+-]' | grep -vE '^(\+\+\+|---) ' \
      | grep -vE '^\+- "!include addon_[A-Za-z0-9_]+\.yaml"$' || true)
    [ -z "$other" ] && allowed=true
  fi
  [ "$allowed" = false ] && violations+=("$file")
done < <(git diff --name-only --no-renames "$core" HEAD)

if [ ${#violations[@]} -gt 0 ]; then
  echo "These core files differ from core $core:"
  printf '  %s\n' "${violations[@]}"
  echo
  echo "Instance repos may only change the paths in .autocortex/instance-paths."
  echo "Make the change in core, release it, and merge the new tag instead."
  exit 1
fi
echo "Core files match $core."
