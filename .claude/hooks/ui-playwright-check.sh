#!/usr/bin/env bash
#
# Stop hook — force a Playwright visual audit when this session left UI changes.
#
# Behavior:
#   * Fires only when changed/untracked UI files exist (*.tsx, *.jsx, *.css).
#   * Blocks the stop and injects an instruction to run a full Playwright audit.
#   * Guards against infinite loops via stop_hook_active (the post-audit stop).
#   * Dedupes across turns: once audited, won't re-fire until the UI diff changes.
#
# No jq dependency (not installed on this machine) — JSON is parsed/emitted in bash.
# Fail-open: any unexpected error allows the stop (never trap the user in a loop).

input="$(cat 2>/dev/null)"

# Locate repo; if not a git repo, allow stop.
REPO_ROOT="$(git rev-parse --show-toplevel 2>/dev/null)" || exit 0
[ -n "$REPO_ROOT" ] || exit 0

MARKER="$REPO_ROOT/.git/.ui-playwright-last-audit"

# stop_hook_active is true when this stop is itself a hook-induced continuation
# (i.e. the audit we forced just completed). Parse without jq, tolerate spacing.
case "$input" in
  *'"stop_hook_active":true'*|*'"stop_hook_active": true'*) stop_active=true ;;
  *) stop_active=false ;;
esac

# Collect changed UI files: unstaged + staged (vs HEAD) + untracked.
ui_files="$(
  {
    git -C "$REPO_ROOT" diff --name-only -- '*.tsx' '*.jsx' '*.css' 2>/dev/null
    git -C "$REPO_ROOT" diff --cached --name-only -- '*.tsx' '*.jsx' '*.css' 2>/dev/null
    git -C "$REPO_ROOT" ls-files --others --exclude-standard -- '*.tsx' '*.jsx' '*.css' 2>/dev/null
  } | sort -u
)"

# No UI changes -> nothing to audit, allow stop.
[ -n "$ui_files" ] || exit 0

# Hash the actual UI diff content (not just filenames) so we can dedupe by state.
current_hash="$(
  {
    git -C "$REPO_ROOT" diff -- '*.tsx' '*.jsx' '*.css' 2>/dev/null
    git -C "$REPO_ROOT" diff --cached -- '*.tsx' '*.jsx' '*.css' 2>/dev/null
    while IFS= read -r f; do
      [ -n "$f" ] && [ -f "$REPO_ROOT/$f" ] && cat "$REPO_ROOT/$f"
    done <<< "$(git -C "$REPO_ROOT" ls-files --others --exclude-standard -- '*.tsx' '*.jsx' '*.css' 2>/dev/null)"
  } | sha1sum 2>/dev/null | awk '{print $1}'
)"

# Post-audit stop: record the audited state and allow stop. This is the loop guard.
if [ "$stop_active" = "true" ]; then
  printf '%s' "$current_hash" > "$MARKER" 2>/dev/null || true
  exit 0
fi

# Cross-turn dedupe: already audited this exact UI state -> allow stop.
if [ -f "$MARKER" ] && [ "$(cat "$MARKER" 2>/dev/null)" = "$current_hash" ]; then
  exit 0
fi

# Otherwise: block the stop and tell the model to run the audit.
file_list="$(printf '%s' "$ui_files" | sed 's/^/  - /')"
reason="UI files changed this session but no Playwright visual audit has run for the current state.

Before finishing, run a FULL visual audit:
1. Start the dev server if it isn't running: pnpm dev (note the port it binds).
2. Use the Playwright MCP browser tools to open the affected route(s); capture screenshots at desktop (1280px) and mobile (390px) widths.
3. Review against the project's design skills (impeccable / design-taste-frontend / ui-ux-pro-max): layout, spacing, visual hierarchy, responsive behavior, accessibility.
4. Report concrete issues with fixes, or confirm the UI looks good.

Changed UI files:
${file_list}"

# JSON-escape the reason in pure bash (backslash, quote, newline, tab).
esc="$reason"
esc="${esc//\\/\\\\}"
esc="${esc//\"/\\\"}"
esc="${esc//$'\n'/\\n}"
esc="${esc//$'\t'/\\t}"

printf '{"decision":"block","reason":"%s"}\n' "$esc"
exit 0
