#!/bin/bash
# A Mac made ready for the event's headset tools (fleet setup, console, ready, open, mirror: docs/event-runbook.md,
# "The headsets from the laptop"). The owner, 11 December 2026: "can you put all of this into a bash script".
#
# (the old way, on dev; the event kit takes main: docs/event-runbook.md, "Where the kit comes from")
#   curl -fsSL -o ~/mac-setup.sh https://raw.githubusercontent.com/unfriend/airportnetworks/dev/tools/bench/adb/mac-setup.sh
#   bash ~/mac-setup.sh
#
# Safe to run again: each step looks first and does only what is missing. What it does:
#   1. Homebrew (asks for the Mac's password when it installs it)
#   2. git, Node 22, adb (Android platform-tools) and scrcpy (scrcpy only for Mirror: going on without it)
#   3. this repository on dev in ~/Documents/GitHub/airportnetworks (cloned, or brought up to date if it has no changes)
#   4. ~/fleet-passwords.txt with its three labels, opened in nano for you to write the values (this script never writes,
#      reads out or prints a password; it only says which lines are filled), kept to you alone (chmod 600)
#   5. a `fleet` shortcut in ~/.zshrc, so the runbook's `fleet ...` commands work in any new Terminal
#   6. if you say yes: fleet setup (each headset on the cable once: a new laptop is a computer the headsets have not
#      allowed yet), your own headset marked, fleet ready, and the live table (fleet console)
set -u
REPO_URL=https://github.com/unfriend/airportnetworks.git
DIR="$HOME/Documents/GitHub/airportnetworks"
SITE=https://stories.lbi-netmed.com/
PW="$HOME/fleet-passwords.txt"
RC="$HOME/.zshrc"

say() { printf '\n\033[1m%s\033[0m\n' "$*"; }
ok() { printf '  ok: %s\n' "$*"; }
die() { printf '\n\033[31mStopped: %s\033[0m\n' "$*" >&2; exit 1; }
ask() { local a; read -r -p "$1 [Y/n] " a </dev/tty; [[ -z "$a" || "$a" =~ ^[Yy] ]]; }
brewenv() { local b; for b in /opt/homebrew/bin/brew /usr/local/bin/brew; do if [ -x "$b" ]; then eval "$("$b" shellenv)"; return 0; fi; done; return 1; }
fleet() { (cd "$DIR" && node tools/bench/adb/adb.mjs fleet "$@" </dev/tty); }

[ "$(uname -s)" = Darwin ] || die "this script is for macOS."
touch "$RC"

say "1/6 Homebrew"
command -v brew >/dev/null 2>&1 || brewenv
if ! command -v brew >/dev/null 2>&1; then
  echo "  Not installed: installing it now (it asks for your Mac password and may install Apple's command line tools)."
  /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)" </dev/tty || die "Homebrew did not install."
  brewenv || die "Homebrew installed but cannot be found: open a new Terminal and run this script again."
fi
grep -qs 'brew shellenv' "$RC" || echo "eval \"\$($(command -v brew) shellenv)\"" >> "$RC"
ok "$(brew --version | head -1)"

say "2/6 git, Node 22, adb and scrcpy"
brew install git node@22 || die "brew could not install git and node@22."
brew install --cask android-platform-tools || die "brew could not install adb (android-platform-tools)."
brew install scrcpy || echo "  scrcpy did not install: only Mirror needs it, going on without it."
NODE_BIN="$(brew --prefix node@22)/bin"
export PATH="$NODE_BIN:$PATH"
grep -qs 'node@22/bin' "$RC" || echo "export PATH=\"$NODE_BIN:\$PATH\"" >> "$RC"
case "$(node -v 2>/dev/null)" in v22.*) ok "node $(node -v)" ;; *) die "node is '$(node -v 2>/dev/null)', not 22." ;; esac
command -v adb >/dev/null 2>&1 || die "adb cannot be found after installing it: open a new Terminal and run this script again."
ok "$(adb version | head -1)"

say "3/6 The repository on dev ($DIR)"
if [ -d "$DIR/.git" ]; then
  git -C "$DIR" fetch origin dev || die "could not fetch from GitHub (the Wi-Fi?)."
  if [ -n "$(git -C "$DIR" status --porcelain --untracked-files=no)" ]; then
    echo "  It has changes of its own: left as it is, not brought up to date."
  else
    git -C "$DIR" checkout -q dev && git -C "$DIR" merge -q --ff-only origin/dev || die "could not bring dev up to date (commits of its own?): see git -C \"$DIR\" status."
  fi
else
  mkdir -p "$(dirname "$DIR")" && git clone --depth 50 --branch dev "$REPO_URL" "$DIR" || die "could not clone the repository (the Wi-Fi?)."
fi
ok "$(git -C "$DIR" log --oneline -1 | cut -c1-90)"

say "4/6 The passwords file ($PW)"
if [ ! -f "$PW" ]; then
  (umask 077; cat > "$PW" <<'EOF'
# fleet-passwords.txt: the event's passwords. Keep it here, outside any repository.
# Write each value after its colon. Save: Ctrl+O, then Enter. Quit: Ctrl+X.
wifi:
wifi-password:
relay-password:
EOF
  )
  echo "  Made with its labels only: write the venue network's name, its password and the relay's password now."
  nano "$PW" </dev/tty >/dev/tty
elif ask "  It is there already. Open it in nano to check it?"; then
  nano "$PW" </dev/tty >/dev/tty
fi
chmod 600 "$PW"
# (only whether each line has a value, never the value itself; the tools refuse a file with an empty line)
pwlines() { awk -F: '/^[[:space:]]*[A-Za-z-]+[[:space:]]*:/ { v = substr($0, index($0, ":") + 1); gsub(/^[[:space:]]+|[[:space:]]+$/, "", v);
  l = $1; gsub(/[[:space:]]/, "", l); printf "  %s: %s\n", l, (length(v) ? "filled" : "EMPTY") }' "$PW"; }
pwlines
while pwlines | grep -q EMPTY; do
  echo "  An empty line stops the tools: write its value, or delete the line to be asked instead."
  ask "  Open it in nano again?" || { echo "  Left with an empty line: fix it before fleet setup (nano ~/fleet-passwords.txt)."; break; }
  nano "$PW" </dev/tty >/dev/tty; chmod 600 "$PW"; pwlines
done

say "5/6 The fleet shortcut"
grep -qs 'alias fleet=' "$RC" || echo "alias fleet='node \"$DIR/tools/bench/adb/adb.mjs\" fleet'" >> "$RC"
ok "in any new Terminal: fleet list, fleet ready, fleet console --site $SITE ..."

say "6/6 The headsets"
echo "  Each headset needs the cable once with this laptop: put it on, allow USB debugging, tick Always allow."
if ask "  Run fleet setup now (plug the headsets in one at a time; Enter alone at the name question ends it)?"; then
  fleet setup --site "$SITE"
fi
if ask "  Mark your own headset, so All leaves it out?"; then
  read -r -p "  Its name (as setup gave it, e.g. q3u): " OWN </dev/tty
  [ -n "$OWN" ] && fleet mark "$OWN" owner
fi
if ask "  Run the morning check now (fleet ready)?"; then
  fleet ready
fi

say "Done."
echo "The live table, kept open all day in its own Terminal (it prints an address: open it in a browser on this Mac within 30 s):"
echo "  fleet console --site $SITE"
if ask "Start it now, in this Terminal?"; then
  cd "$DIR" && exec node tools/bench/adb/adb.mjs fleet console --site "$SITE" </dev/tty
fi
