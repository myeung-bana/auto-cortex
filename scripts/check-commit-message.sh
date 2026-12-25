#!/usr/bin/env bash
# Commit message rule for Auto Cortex (see CODING-PRACTICES.md in the docs):
#
#   <type>(<scope>): <summary>
#   type  = feat | fix | refactor | perf | docs | style | test | chore
#   scope = optional, lower case with hyphens; "!" before ":" marks a breaking change
#
# Usage:
#   scripts/check-commit-message.sh <message-file>        # commit-msg hook (.githooks/)
#   scripts/check-commit-message.sh --range <from>..<to>  # CI: every commit in a range
set -euo pipefail

TYPES="feat|fix|refactor|perf|docs|style|test|chore"
PATTERN="^(${TYPES})(\([a-z0-9][a-z0-9-]*\))?!?: [^ ].*$"
MAX=100

failures=0
fail() {
  echo "✗ $1"
  echo "    $2"
  failures=$((failures + 1))
}

check() { # check <subject> <where> <allow-fixup>
  local subject=$1 where=$2 allow_fixup=$3
  case "$subject" in
    "Merge "* | "Revert \""*) return 0 ;; # git's own messages
    "fixup! "* | "squash! "*) [ "$allow_fixup" = yes ] && return 0 ;;
  esac
  if ! printf '%s\n' "$subject" | grep -Eq "$PATTERN"; then
    fail "$where: \"$subject\"" "Use <type>(<scope>): <summary> with type one of: ${TYPES//|/, }"
  elif [ ${#subject} -gt $MAX ]; then
    fail "$where: summary is ${#subject} characters" "Keep it under $MAX (aim for 72)"
  fi
}

if [ "${1:-}" = "--range" ]; then
  range=${2:?usage: --range <from>..<to>}
  # Read the log first so a bad range fails the check instead of passing silently.
  log=$(git log --format='%h %s' "$range") || { echo "✗ cannot read commits in $range"; exit 1; }
  while IFS= read -r line; do
    [ -z "$line" ] && continue
    check "${line#* }" "${line%% *}" no
  done <<<"$log"
else
  file=${1:?usage: check-commit-message.sh <message-file>}
  # First line that is not blank and not a git comment.
  subject=$(grep -v '^#' "$file" | sed '/^[[:space:]]*$/d' | head -n 1 || true)
  check "$subject" "commit message" yes
fi

if [ "$failures" -gt 0 ]; then
  echo
  echo "Examples: feat(listings): add bulk archive · fix(auth): keep session after refresh · docs: update setup steps"
  exit 1
fi
