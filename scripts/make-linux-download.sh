#!/usr/bin/env bash
# SPDX-License-Identifier: AGPL-3.0-or-later
# Copyright (C) 2026 Carol and Josh (jhdrummer3).
# Builds the Linux download for a release: dist/MilitarySchool-Linux.tar.gz
# dist/MilitarySchool-Linux-Installer.sh, and the web version, dist/MilitarySchool-Web.zip.
#   bash scripts/make-linux-download.sh [TAG]     (default: the newest tag)
# The download holds the app's code from TAG. The starter "military-school" at the top runs it.
set -euo pipefail
cd "$(dirname "$0")/.."
TAG=${1:-$(git describe --tags --abbrev=0)}
OUT=dist; mkdir -p "$OUT"
W=$(mktemp -d); trap 'rm -rf "$W"' EXIT
git archive --prefix=MilitarySchool/ "$TAG" | tar x -C "$W"
# Only the starter and the .sh scripts may be marked as programs.
find "$W/MilitarySchool" -type f -exec chmod a-x {} +
chmod +x "$W/MilitarySchool/military-school" "$W/MilitarySchool"/scripts/*.sh
tar czf "$OUT/MilitarySchool-Linux.tar.gz" --owner=0 --group=0 --sort=name -C "$W" MilitarySchool
cp scripts/linux-installer.sh "$OUT/MilitarySchool-Linux-Installer.sh"
(cd "$W/MilitarySchool/www" && zip -qr - .) > "$OUT/MilitarySchool-Web.zip"
echo "Made $OUT/MilitarySchool-Web.zip, $OUT/MilitarySchool-Linux.tar.gz and $OUT/MilitarySchool-Linux-Installer.sh from $TAG."
