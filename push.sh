#!/usr/bin/env bash
# ADLearn one-time setup: init git, commit, create GitHub repo, push.
# Run this inside the extracted adlearn folder. Requires: git, gh (logged in).
set -euo pipefail

if ! command -v gh >/dev/null; then
  echo "gh not found. Install with: pkg install gh  (then: gh auth login)"
  exit 1
fi

git init -b main
git add -A
git commit -m "ADLearn v1.0: open format, summarizer skill, MCP server, web app"

# creates github.com/<you>/adlearn and pushes
gh repo create adlearn --public --source=. --remote=origin --push

echo
echo "Done. Next (optional, grab the npm names):"
echo "  cd mcp && npm login && npm publish"
