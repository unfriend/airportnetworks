#!/bin/sh
# The event kit's launcher for macOS and Linux (tools/bench/SPEC.md 42.15; docs/event-runbook.md, "The launcher"). One line,
# pasted into Terminal (macOS) or a terminal (Linux), the first time and whenever the shortcut is not there:
#
#   sh -c "$(curl -fsSL https://raw.githubusercontent.com/unfriend/airportnetworks/main/tools/bench/adb/kit/event-kit.sh)"
#
# (sh -c "$(curl ...)" rather than curl ... | sh: the script is downloaded whole before it starts, and the terminal stays its
# input, so nano and the questions work as in any command; a download that fails runs nothing.)
# Into one folder of yours (macOS: ~/Library/Application Support/networks-event-kit; Linux: ~/.local/share/networks-event-kit;
# EVENT_KIT_HOME names another), no admin password, no Homebrew, no git, no Xcode tools, no shell profile touched:
#   1. the manifest (tools/bench/adb/kit/manifest.txt) from the main branch, at the one commit GitHub names for it now (so the
#      manifest, kit.mjs and every tool are of one push); offline, the kit as it was
#   2. Node (the manifest's version, the official build for this system and processor from nodejs.org), its SHA-256 checked
#      against nodejs.org's SHASUMS256.txt for that version; kept until the manifest names another
#   3. kit.mjs, which does the rest in Node (the same on every system): the tools, adb from Google, the passwords file, the
#      shortcut for later days (macOS: Event console on the Desktop; Linux: Event console in the applications menu), the cable
#      setup while no headset is named, and the console, opened in the default browser
# Run again (the shortcut does), it brings everything up to date. EVENT_KIT_BASE names another place for the files (a test's).
# main moves only when the owner says (the owner, 17 December 2026: "The main branch"); to try a change to the kit before then:
#   EVENT_KIT_BASE=https://raw.githubusercontent.com/unfriend/airportnetworks/dev/ sh -c "$(curl -fsSL https://raw.githubusercontent.com/unfriend/airportnetworks/dev/tools/bench/adb/kit/event-kit.sh)"
# The whole script is one function, called on its last line, so a download cut short runs nothing.
event_kit_main() {
  set -u
  DEFAULT=https://raw.githubusercontent.com/unfriend/airportnetworks/main/
  BASE=${EVENT_KIT_BASE:-$DEFAULT}
  case $BASE in */) ;; *) BASE=$BASE/ ;; esac
  case $BASE in https://*|http://127.0.0.1[:/]*|http://localhost[:/]*) ;; *) printf 'Stopped: EVENT_KIT_BASE is an https address.\n' >&2; return 1 ;; esac
  bold() { if [ -t 1 ]; then printf '\n\033[1m%s\033[0m\n' "$*"; else printf '\n%s\n' "$*"; fi; }
  stop() { printf '\nStopped: %s\n' "$*" >&2; }
  if command -v curl >/dev/null 2>&1; then fetch() { curl -fsSL --retry 2 --connect-timeout 20 -o "$2" "$1"; }; sha_of_branch() { curl -fsSL --connect-timeout 10 --max-time 20 -H 'Accept: application/vnd.github.sha' "$1"; }
  elif command -v wget >/dev/null 2>&1; then fetch() { wget -q -O "$2" "$1"; }; sha_of_branch() { wget -q -T 20 --header='Accept: application/vnd.github.sha' -O - "$1"; }
  else stop "neither curl nor wget is here to download with."; return 1; fi

  os=; arch=; m=$(uname -m)
  case $(uname -s) in
    Darwin) os=darwin; [ "$(sysctl -n sysctl.proc_translated 2>/dev/null)" = 1 ] && m=arm64 ;;   # (a Terminal under Rosetta: the Mac is Apple silicon)
    Linux) os=linux ;;
    *) stop "this launcher is for macOS and Linux (Windows: event-kit.ps1)."; return 1 ;;
  esac
  case $m in x86_64|amd64) arch=x64 ;; arm64|aarch64) arch=arm64 ;; *) stop "a $m processor: Node 22's builds are for x64 and arm64."; return 1 ;; esac
  if [ -n "${EVENT_KIT_HOME:-}" ]; then KIT=$EVENT_KIT_HOME
  elif [ "$os" = darwin ]; then KIT="$HOME/Library/Application Support/networks-event-kit"
  else KIT="${XDG_DATA_HOME:-$HOME/.local/share}/networks-event-kit"; fi
  mkdir -p "$KIT" || { stop "could not make $KIT."; return 1; }

  bold "The event kit, into $KIT"
  # (one commit for the whole run: GitHub asked which commit the branch is at, then every file from that commit's raw files, never
  # a mix of two pushes as raw.githubusercontent.com's cache can serve; GitHub's API not reached, the branch's files as they come.
  # The branch: main, the default; dev when EVENT_KIT_BASE names dev's raw files, a trial pinned as main would be)
  COMMIT=; FROM=$BASE; BR=
  case $BASE in "$DEFAULT") BR=main ;; "${DEFAULT%main/}dev/") BR=dev ;; esac
  if [ -n "$BR" ]; then
    c=$(sha_of_branch "https://api.github.com/repos/unfriend/airportnetworks/commits/$BR" 2>/dev/null) || c=
    if printf '%s' "$c" | grep -Eq '^[0-9a-f]{40}$'; then COMMIT=$c; FROM=${BASE%"$BR"/}$c/; printf '  The %s branch at %s.\n' "$BR" "$(printf '%s' "$c" | cut -c1-12)"; fi
  fi
  offline=
  if fetch "${FROM}tools/bench/adb/kit/manifest.txt" "$KIT/manifest.new"; then mv -f "$KIT/manifest.new" "$KIT/manifest.txt"
  # (GitHub's API answered but the manifest did not come: online, and the branch does not hold the kit, such as main before it moves)
  elif [ -f "$KIT/manifest.txt" ]; then rm -f "$KIT/manifest.new"; offline=1
    if [ -n "$COMMIT" ]; then printf '  The kit could not be fetched from the %s branch (it may not hold the kit yet): using the copy there was.\n' "$BR"
    else printf '  Offline: the kit as it was.\n'; fi
  elif [ -n "$COMMIT" ]; then rm -f "$KIT/manifest.new"; stop "the kit could not be fetched from the $BR branch (it may not hold the kit yet)."; return 1
  else rm -f "$KIT/manifest.new"; stop "the kit could not be downloaded from $BASE: is this computer online?"; return 1; fi
  NV=$(sed -n 's/^node[[:space:]][[:space:]]*\([0-9][0-9]*\.[0-9][0-9]*\.[0-9][0-9]*\)[[:space:]]*$/\1/p' "$KIT/manifest.txt" | head -n 1)
  [ -n "$NV" ] || { stop "the manifest names no Node version."; return 1; }

  ND="$KIT/node-v$NV-$os-$arch"
  NODE="$ND/bin/node"
  # (EV kit review, finding 3: a Node that does not answer, such as one whose unpacking was cut short by an older kit, is fetched
  # again; this kit unpacks beside it and renames the whole folder into place, so a cut-short unpacking leaves no Node here)
  if [ ! -x "$NODE" ] || ! "$NODE" -v >/dev/null 2>&1; then
    [ -z "$offline" ] || { stop "offline, and Node $NV is not here (or not whole) yet: connect this computer to the internet and run it again."; return 1; }
    bold "Node $NV ($os, $arch) from nodejs.org"
    F="node-v$NV-$os-$arch.tar.gz"
    DL="$KIT/download"
    mkdir -p "$DL"
    if ! fetch "https://nodejs.org/dist/v$NV/SHASUMS256.txt" "$DL/SHASUMS256.txt" || ! fetch "https://nodejs.org/dist/v$NV/$F" "$DL/$F"; then
      rm -rf "$DL"; stop "Node could not be downloaded from nodejs.org: is this computer online?"; return 1
    fi
    want=$(awk -v f="$F" '$2 == f { print $1 }' "$DL/SHASUMS256.txt")
    if command -v sha256sum >/dev/null 2>&1; then got=$(sha256sum "$DL/$F" | awk '{ print $1 }'); else got=$(shasum -a 256 "$DL/$F" | awk '{ print $1 }'); fi
    if [ -z "$want" ] || [ "$want" != "$got" ]; then rm -rf "$DL"; stop "$F does not match the SHA-256 nodejs.org lists for it: not used."; return 1; fi
    printf '  %s: its SHA-256 as nodejs.org lists it.\n' "$F"
    UN="$KIT/node-unpack"
    rm -rf "$ND" "$UN"
    mkdir -p "$UN"
    tar -xzf "$DL/$F" -C "$UN" || { rm -rf "$DL" "$UN"; stop "Node could not be unpacked."; return 1; }
    mv "$UN/node-v$NV-$os-$arch" "$ND" || { rm -rf "$DL" "$UN"; stop "Node could not be put in place."; return 1; }
    rm -rf "$DL" "$UN"
    "$NODE" -v >/dev/null 2>&1 || { stop "Node $NV does not run on this computer (Linux: it needs glibc 2.28 or newer; Alpine's musl is not served)."; return 1; }
    for d in "$KIT"/node-v*; do [ -d "$d" ] && [ "$d" != "$ND" ] && rm -rf "$d"; done   # (an older Node of the kit's)
  fi

  if [ -z "$offline" ]; then
    if fetch "${FROM}tools/bench/adb/kit/kit.mjs" "$KIT/kit.new"; then mv -f "$KIT/kit.new" "$KIT/kit.mjs"
    else rm -f "$KIT/kit.new"; offline=1; fi
  fi
  [ -f "$KIT/kit.mjs" ] || { stop "the kit could not be downloaded: is this computer online?"; return 1; }
  # (a proxy named in HTTPS_PROXY: kit.mjs's downloads go through it too; the console it starts is given none of this)
  if [ -n "${HTTPS_PROXY:-}${https_proxy:-}" ]; then NODE_USE_ENV_PROXY=1; export NODE_USE_ENV_PROXY; fi
  # (its questions read the terminal: piped in some other way, /dev/tty is taken when it opens; with none, it asks nothing)
  # (exec: Node in this script's place, so a signal to it, Ctrl+C or a closed window, reaches the console it starts)
  if [ ! -t 0 ] && (exec </dev/tty) 2>/dev/null; then exec "$NODE" --disable-warning=UNDICI-EHPA "$KIT/kit.mjs" --kit "$KIT" --base "$BASE" ${COMMIT:+--commit "$COMMIT"} ${offline:+--offline} "$@" </dev/tty
  else exec "$NODE" --disable-warning=UNDICI-EHPA "$KIT/kit.mjs" --kit "$KIT" --base "$BASE" ${COMMIT:+--commit "$COMMIT"} ${offline:+--offline} "$@"; fi
}
event_kit_main "$@"
