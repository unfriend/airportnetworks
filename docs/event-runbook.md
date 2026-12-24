# Event runbook

A checklist for showing the stories at an event: headsets in one shared room, peer to peer on your own router or
through the laptop relay, and perhaps a kiosk.
No code needed. **Bold** words are what the app shows on its buttons and panels. Details:
[relay/README.md](../relay/README.md) ("A session on one Wi-Fi" and "If something does not work"); the rules behind
them: [docs/agents/shared-rooms.md](agents/shared-rooms.md) ("Shared rooms"; docs/agents/shell.md, "Placement in the headset").

## Where the controls are

| Where | How to get there | On it |
| --- | --- | --- |
| Menu (headset), limited | in a shared room, by default (v214): what visitors see. Opened and closed as the full one (below) | One short page, no tabs: the story here's name, **Play** / **Pause** and **Start again** (for everyone at the circle), **Sound: on/off** and **Effects volume** (this headset), **Subtitles** (this headset only, over the room's default), **English** / **Deutsch** (in the pass story only), **Leave the circle** (back to the lobby), **Line up again** (*Things in the wrong place?*: Re-align) and **Close**. What comes by itself still comes there: the room setup guide and its check (with **Calibrate** behind *Not lined up?*), the once-per-room question, the relay's password |
| Menu (headset), full | outside a shared room; in one when its switch says **Menus: full** or staff unlocked the headset (below). Closed at first (nothing at the wrist; a panel at the start, *Getting around*, says how to go into the circles, what the trigger and the grip do and how to open it: shown once a session, once the headset is lined up in a shared room). Click either stick to open it (hand tracking: two quick pinches of the left hand while it points at nothing); it floats in front of you, about 80 cm away, the time in its header; the same, or **Close**, closes it, and it closes by itself after 20 s unused. Point at it and hold the grip to move it: it stays there and opens there next time (per headset) | Four tabs. **Story**: the story panel and play bar of the story on show, usable there (handy with Panels hidden). **Settings**: **Exit** (leaves VR or AR), **Recenter**, **Anchor**, **Slideshow: on/off** (every story), **Repeat**; **Labels** (the scenes' small labels: on top / in 3D / hidden), **Cards** (story panels, station cards, name tags: in 3D / on top / hidden), **Moving** (every story; in a room the room's), **Subtitles** (every story; this headset's own; in a room over the room's default, until it rejoins: v215); **Moving with the sticks** (this headset's own, VR only and not in a shared room: the left stick moves you, the right stick turns you; also a stick clicked twice, which is why a single click opens the menu a moment later); **Frame rate**, **Developer mode** and **My menu** (each this headset's own); **Real world hides** (AR: what real things hide); **Panels: shown / controls only / hidden** (the story on show; in a room for everyone at its circle); **Sound** (this headset), **Sound effects** (in a room the room's), **Narration** (this headset's own; in a room until the lobby), **Effects volume**; **Design room** (opens the props table; in a room **Design room here** puts it at your feet as a circle) and **Studio** beside it (your own scenes, section 4; in a room **Studio here**). **Circles**: **Join**, **Start a room**, **Join with a code**; in a room **Another room**, **Update the room** (two presses: every device in the room reloads into the newest version, one after another, and comes back into it; for after an update, v136), **Move here**, **Add here**, **Arrange all**, **Remove**, **Lock circles** (for the whole room), **Lock this story** (at a circle: its scene and panels, for everyone there), at an All stories circle **Own stories / With the room's circles** (its switch, for everyone there) and **Back to all stories**, **Show all rings** (this headset only), **On this network**, **Circles: ask first / walk in** (for the whole room; ask first by default, step 10), **Menus: limited / full** (the room's switch, as the Shared dialog's), **Subtitles at the start** (the room's default, likewise), **Narration for everyone here: On for all / Off for all**, **Room setup** (the steps for lining up, how this headset lines up, **Check here**), the people, **Leave**. **Debug**: **Calibrate**, **Re-align**, **Check here** (Touch the spot), **Forget calibration**, **Shared space: on**, **Fresh shared space**, **People: same circle / everyone** (this headset only: whom it draws), **Sound check**, **Trackers: shown / hidden** (the PC's Vive trackers as small pucks, this headset only), **What is new**, the version, the connection and the frame rate |
| Stories screen (headset) | outside a shared room only: after **Enter VR** / **Enter AR** from the start screen, or **Stories** on a story panel | Its title, **Back to the story** (when you came from one) and a card per story in two rows, the first half of the stories on top (the sound, **Sound check**, **Anchor**, **Recenter** or **Place again**, **Exit** and **Repeat** are in the menu) |
| Shared dialog (page) | **Shared** in the top bar or on the Stories screen | **Start a room**, **Join**, **Join by code**, *Setting up a room* (how each headset lines up, and the steps), room map, **Follow** (a station, or a person in a headset in the people list), **Panels** and **Lock story** (per station: what the headsets at its circle show of the story's panels, and whether they can move its scene and panels), **Arrange all**, **Add a station** (after the stories: the design room, the studio, **All stories**, **Back to the lobby**), an All stories circle's story picker and **Own stories / With the room's circles**, **Lock circles**, **Circles: ask first / walk in** (for the room; ask first by default), **Subtitles at the start: on / off** (the room's default: every headset goes to it when it changes, then each can change its own), **Menus: limited / full** (the headsets' menus, for the room; limited by default), **Fresh shared space**, **Copy link** |

**Staff unlock** (v214): in a shared room every headset shows the limited menu unless the room's switch says
**Menus: full**. To reach every tab on one headset, hold **both sticks pressed down together for 2 seconds**: a notice
says **Full menu**; the same hold again says **Limited menu**. The hold does nothing else (no menu, no moving with the
sticks, no spaceship). It is that headset's alone, kept nowhere, and locks again by itself when the headset joins or
leaves a room, its session ends or it is taken off; developer mode does not unlock it. There is no hand-tracking
equivalent: use controllers, or the Shared dialog's switch on a laptop. Outside a shared room, in a phone's AR and in
camera mode the menu is always the full one.

**Remove**, **Forget calibration** and **Fresh shared space** act only on a second press within 3 s. **Fresh shared
space** shows only on a page that comes from the relay.

## Three ways to run a room

- **Peer to peer** (no laptop relay): the devices open the live copy (GitHub Pages), a page starts a room and the
  others open its link. A public server only introduces them (PeerJS's, `0.peerjs.com`; Cloudflare's STUN server tells
  each its address); then they talk directly. It needs internet access to be introduced, and a network that lets the
  devices reach each other directly: **bring your own router** (eduroam and guest networks keep devices apart).
  Calibrations, Anchor places and shared spaces belong to the live copy's address. **Fresh shared space** and the
  headsets' logs need the relay, so they are not there.
- **The main site's relay** (since v120): the live copy (GitHub Pages) offers the owner's relay at
  `main.lab.lbi-netmed.com` in its Shared dialog (in a headset the menu's **Circles** > **Relay password**). With its
  password, entered once per device, that device's rooms run there: devices need not reach each other directly, so a
  network that keeps them apart (eduroam, a guest network, a hotspot) may do (untested there so far). Without the password the live copy runs rooms peer to peer,
  as above. **Fresh shared space** shows only on the relay's own copy (`https://main.lab.lbi-netmed.com/`), and the
  headsets' logs are not kept there.
- **The laptop relay** (section 2): the fallback when neither works on the network, and the way to collect
  the headsets' alignment logs. A page that comes from the relay always uses it.

Peer to peer, one page **hosts** the room: the first that started it, and later the one longest in it. **Start the room
on a laptop or desktop page that stays awake** (mains power, no sleep, the page visible): a headset sleeps when taken
off. A headset that started a room hands it to the first laptop or desktop page that joins. When the host leaves, the
next one takes over by itself within a few seconds (*The host has gone: taking over*); when it vanishes without leaving
(asleep, out of Wi-Fi), the others wait until the public server lets go of it, up to about a minute. The dialog and the
menu say *peer to peer · hosted here* or *hosted by* a name.

**Rooms on this network**: the first time, **one press**. Each device opens the app (the live copy, or the laptop
relay's address), **Shared** on a page or the menu (click a stick; **Circles**) in a headset, and **Join** next to
the room under **Rooms on this network** (*On this network* in the menu): the rooms with someone on the same network
(the same router, or the same address on the internet). **After that, by itself**: a device that was in a room joins it
again on its own when the app opens on that network within a week (after a restart, a sleep, the next day), with a
short notice (*Back in room XYZ*, with **Leave**). Peer to peer, when nobody holds the room yet, the first device back
hosts it from its own copy (stations and their places) and the others link to it; two at once do not split it. A
device never joins by itself a room it was never in, nor one it left with **Leave** (until it is joined again by hand),
nor on another network: there it offers one button, **Start room XYZ again**. **Show on this network** (in the room's
Shared dialog and menu) takes a room off the list for everyone. On a big shared network (eduroam, a campus, a
conference's Wi-Fi) strangers share the address: the list may show their rooms too, and nobody joins anything new by
itself.

**Check the network first** with the test page: open `<live copy>/p2p/` on two or more devices on the router, give
them the same code, press **Start**: the links should open within a second or two and keep running inside VR or AR
for a minute (it reports how fast). To test without the internet, run the relay and add
`&peer=<laptop address>:8787/peerjs` to the test page's address (it uses the relay's own introduction server; a page
on https needs the relay's certificate trusted). First real devices (the owner, 29 October 2026): two laptops on a
local network found each other this way, and then shared a peer-to-peer room; headsets and phones are still to try.

**Talk** (v178, rooms on a relay only: the main site's relay or the laptop relay, never peer to peer): voice between the
people in a room who are elsewhere. Leave it **off** unless remote people join; it is off on every device until turned
on (the Shared dialog's **Talk** row, the menu's **Circles** tab, the phone sheet; **Mic** mutes). Tell the people
present when remote people can hear them. Screens next to the headsets always count as elsewhere: keep Talk off on them,
or their speakers bring the remote voices into the room. Remote people should wear headphones. A headset in AR counts as
here until it presses **I am elsewhere** (the Debug tab), so a remote person in AR presses that first; a VR headset
answers the menu's *Are you in the same room as the others?* before it talks or hears. Untested on a Quest so far.

## 1. The day before

**Every headset**

- [ ] Charged; Quest Browser updated to **the same version on all of them** (two versions never shared a space; the
  headset's menu shows each version and warns when they differ).
- [ ] Quest Browser `chrome://flags`: **WebXR experiments** Enabled, then restart the browser fully (updates can
  reset it). Settings: **Enhanced spatial services** on (privacy, device permissions), **Physical space features** on
  (developer settings).
- [ ] **Space Setup** done in the event room (else the panel says *No room scan here*); if you only get in on the day,
  do it first thing.
- [ ] Showed *Anchors not saved (the store is full)* before? Clear Quest Browser's cookies and site data (this also
  forgets the app's calibration, Anchor place and sound settings there).
- [ ] **Developer mode** off on guests' headsets (it is off by default; the menu's **Settings** tab): while it is on,
  the menu opens by itself at *What is new* at the start of every session, until **Got it**.
- [ ] Kiosk headsets: install the app from the live copy ([README.md](../README.md), "Installing"; address in
  [setup-and-release.md](setup-and-release.md), "Deploying"). Shared-room headsets: use a bookmark of the relay's
  address instead; the live copy cannot reach a relay with a self-signed certificate.
- [ ] **Take all stories** on each device once online (v185; the Stories screen's row, with a percentage, until *All stories
  on this device*): about 85 MB, narrations included; an installed app also does it by itself in the background. Without
  it a story never opened on that device cannot play offline. Do it from the address the headset will use (the live
  copy and the relay are different origins: the relay's pages have no offline copy of the live copy's files).

**The launcher: the laptop in one line** (the owner, 16 December 2026; `tools/bench/SPEC.md` 42.15; **untested on a real
Mac, on Windows and on a real headset when written**: run on Linux only). The first time, and whenever the shortcut is not
there, paste one line; it needs no administrator, Homebrew, git or Xcode tools, and changes nothing outside its own folder,
your passwords file and the shortcut:

- **Mac or Linux**: open Terminal (Mac: Spotlight, *Terminal*) and paste
  `sh -c "$(curl -fsSL https://raw.githubusercontent.com/unfriend/airportnetworks/main/tools/bench/adb/kit/event-kit.sh)"`
- **Windows**: open PowerShell (Start menu, *PowerShell*) and paste
  `[Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor 3072; irm -UseBasicParsing https://raw.githubusercontent.com/unfriend/airportnetworks/main/tools/bench/adb/kit/event-kit.ps1 | iex`
  (from cmd instead: download `tools/bench/adb/kit/event-kit.cmd`, keep its name ending `.cmd`, not `.cmd.txt`, and
  double-click it; Windows may then say *Windows protected your PC*: **More info**, **Run anyway**. The PowerShell line above
  asks nothing of the kind, so prefer it).

It says each of its five steps as it goes:

1. **The tools** from the `main` branch (all from the one commit GitHub names for it at that moment), and Node 22 from nodejs.org (its checksum checked), into a folder of yours
   (Mac `~/Library/Application Support/networks-event-kit`, Linux `~/.local/share/networks-event-kit`, Windows
   `%LOCALAPPDATA%\networks-event-kit`).
2. **adb** from Google: the first time it names Google's terms and asks (Enter is yes).
3. **The passwords file**: if `~/fleet-passwords.txt` is not there yet it is made, yours alone, with its three labels, and
   opened (nano in the Terminal on a Mac or Linux: type each value after its colon, Ctrl+O and Enter save, Ctrl+X leaves;
   Notepad on Windows: File, Save, close). Then it says each line by its label, *filled* or *EMPTY*, never a value, and asks
   whether to open it again. **Delete a line you do not need; never leave one empty**: while any line is empty the tools take
   nothing from the file, its filled lines neither (the kit and the console say so). The relay's password is needed for Start
   a room and Relay password. The details of the file: *The password, on every device*, below.
4. **The shortcut for later days**: **Event console** on the Desktop (Mac, Windows) or in the applications menu (Linux).
5. **The headsets and the console**: with no headset named yet it offers `fleet setup` on the cable at once (each headset:
   plug it in, put it on, allow USB debugging, tick *Always allow*, type its name; Enter alone ends it). Then the console
   starts and **your browser opens it**. Keep the window open all day; Ctrl+C there, or closing it, stops the console.

**Each morning**: double-click **Event console** (or run the line again). It brings the tools, Node and adb up to date,
reads the passwords file again and opens the console in the browser. Offline, it goes on with what it has. In the console:
**Start a room** beside the Room box (the relay's password from the file, never shown) puts the new room's code in the box;
tick the headsets, **Open**. At the end of the day: **End of day** (section 6). Mirror needs scrcpy, which the launcher does
not fetch (*What the laptop needs*, section 5). For the runbook's `fleet` commands, use the kit's own: the launcher prints
its path (`<kit folder>/fleet`, on Windows `fleet.cmd`).

**Where the kit comes from** (the owner, 17 December 2026: "The main branch"). The line, the shortcut and every tool come from
the `main` branch, which moves only when the owner says: a change to the kit reaches the laptops only once `main` moves. On 17
December 2026 `main` did not hold the kit yet: until the owner moves it, the line fails with a 404 (*Not Found*), and a laptop
whose kit takes `main` says *The kit could not be fetched from the main branch (it may not hold the kit yet): using the copy
there was* (online; the kit goes on as it was). A laptop set up while `dev` was the default moves to `main` at its second
launch: the first brings its own launcher up to date from `dev`. The trial lines below are typed into a console window each
time, never kept as a permanent user setting (a user variable `EVENT_KIT_BASE` would pair `main`'s launcher with `dev`'s files).
To try a change to the kit before `main` moves (a developer's laptop, never an event laptop on the day), run `dev`'s kit once by
setting `EVENT_KIT_BASE` to `dev`'s files:

- **Mac or Linux**, in Terminal:
  `EVENT_KIT_BASE=https://raw.githubusercontent.com/unfriend/airportnetworks/dev/ sh -c "$(curl -fsSL https://raw.githubusercontent.com/unfriend/airportnetworks/dev/tools/bench/adb/kit/event-kit.sh)"`
- **Windows**, in PowerShell (close the window afterwards: the setting stays in it):
  `$env:EVENT_KIT_BASE = 'https://raw.githubusercontent.com/unfriend/airportnetworks/dev/'; [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor 3072; irm -UseBasicParsing https://raw.githubusercontent.com/unfriend/airportnetworks/dev/tools/bench/adb/kit/event-kit.ps1 | iex`
- **Windows**, in cmd (close the window afterwards):
  `set "EVENT_KIT_BASE=https://raw.githubusercontent.com/unfriend/airportnetworks/dev/" & powershell -NoProfile -ExecutionPolicy Bypass -Command "[Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor 3072; irm -UseBasicParsing https://raw.githubusercontent.com/unfriend/airportnetworks/dev/tools/bench/adb/kit/event-kit.ps1 | iex"`

It says *The dev branch at ...* as it starts. The **Event console** shortcut always takes `main`: the next run from it, or from
the usual one line, puts `main`'s kit back (`tools/bench/SPEC.md` 42.15, *Trying a change to the kit*).

The ways below (the repository on `dev`, `mac-setup.sh`, `node tools/bench/adb/adb.mjs fleet ...`) still work as before,
as a fallback.

**The relay laptop**

- [ ] Node 18 or newer, `openssl` (Windows: run from Git Bash), the repository updated with `git pull` now, not at the
  event.
- [ ] `node relay/server.mjs --lan` once: it makes a certificate in `relay/.lan/` for the laptop's current addresses.
  A new network or address means a new certificate, accepted again on every headset.
- [ ] Firewall allows port 8787 (allow it on private networks when asked).
- [ ] Mains power, no sleep while the relay runs. **TO FILL (owner):** the power and sleep settings you use.
- [ ] A password for the relay, if you want one (anyone on the Wi-Fi could otherwise use it): start it with
  `COLLAB_TOKEN=<word> node relay/server.mjs --lan` (Windows PowerShell: `$env:COLLAB_TOKEN="<word>"` first), a word of
  lower-case letters and digits such as `networksofthefuture2037` (the headset's keypad has only those, and case
  counts). The public relay on Coolify has its own, set there (relay/README.md, "The shared password").

**The password, on every device** (only when the relay has one)

- [ ] **The passwords file first, written once on the Mac** (`tools/bench/SPEC.md` 42.13 and 42.14; untested on a real
  headset and on the Mac when written): the venue Wi-Fi and the relay's password in one plain text file in your home folder
  (`/Users/<you>`, not Desktop or Documents, which iCloud may copy to its servers), **never in this repository** (the tools
  refuse a file inside one), so `fleet setup` and `fleet password` ask for neither. Best in Terminal, made yours alone before
  anything is in it:

  ```
  touch ~/fleet-passwords.txt
  chmod 600 ~/fleet-passwords.txt
  nano ~/fleet-passwords.txt
  ```

  (in nano: type the lines, Ctrl+O and Enter to save, Ctrl+X to leave). Or TextEdit: **Format, Make Plain Text**, and turn
  off **Edit, Substitutions: Smart Quotes, Smart Dashes, Text Replacement** and **Edit, Spelling and Grammar: Correct
  Spelling Automatically**, since each can change a password's characters unseen; save it in your home folder and check its
  name is `fleet-passwords.txt`, not `fleet-passwords.txt.txt` (then the `chmod 600` line above). Write:

  ```
  # the event's passwords (keep this file outside the repository)
  wifi: <the venue network's name>
  wifi-password: <the venue Wi-Fi's password>
  relay-password: <the relay's password>
  ```

  (`wifi-security: wpa3` or `open` only if it is not WPA2; `relay: https://<address>` only for another relay than the
  event site's; the labels exactly so, a colon after each: a file whose labels are all misspelt is refused, never taken as a
  password.) The tools print `chmod 600 <file>` when others could read it, and warn when the file is another user's or sits
  in a folder others may change. The spaces around each value are left out: a password that starts or ends with a space is
  typed instead. From then on, nothing is typed: `fleet setup --site https://stories.lbi-netmed.com/` gives each headset on
  the cable the Wi-Fi and the relay's password (each page opened on the site in 2D for it and held from the laptop, a bench
  headset leaving bench mode; `--no-relay-password` leaves all of that out), `fleet password all` gives the relay's password
  over Wi-Fi (it asks only *Give the relay's password ...?*, since adb over Wi-Fi is not encrypted; `--yes` answers it), and
  the console's **Relay password** has a button *Use the password from fleet-passwords.txt*. Each command says once which
  file and which lines it took (*From /Users/<you>/fleet-passwords.txt: the Wi-Fi's name, password and security, the
  relay's password and address (main.lab.lbi-netmed.com).*), never a password, and which lines the command line or the
  environment won over (*Not taken from ...: --ssid wins over its wifi.*). A mistyped line is said by its number and label
  alone (*line 3: not one of the labels ...*), and setup and password do nothing until it is fixed (or run with
  `--no-password-file`); `fleet ready` says it and goes on without the file, and the console starts without it, its
  passwords line saying why (since 16 December 2026). If the laptop's one check finds the relay's
  password in the file stale, setup stops before the first headset and says *Run again with --no-relay-password ...*: fix
  the file, or set the headsets up without it and give it later with `fleet password all`. Where the laptop cannot reach
  the relay at all, setup asks once *Go on with the headsets? [y/N]*. Elsewhere than your home folder: `--password-file
  <file>`, or `export FLEET_PASSWORD_FILE=<file>` in `~/.zshrc`. If your home folder is itself a git repository (a dotfiles
  one, `~/.git`), the tools refuse the file there and say so: keep it outside that repository, for example
  `/Users/Shared/fleet/fleet-passwords.txt` (`chmod 600` it), named with `--password-file` or `FLEET_PASSWORD_FILE`.
  **Copies:** the tools only read the file, but the Mac may keep copies: TextEdit keeps older versions (another reason for
  nano), nano can leave `fleet-passwords.txt~` or `fleet-passwords.txt.save` beside it (delete those), and Time Machine
  backs the home folder up. After the event, delete the file (`rm ~/fleet-passwords.txt`) and change the passwords if a
  backup holds them. The ways below still work as before.
- [ ] **From the laptop, one command** (`tools/bench/SPEC.md` 42.11; untested on a real headset when written): with
  the headsets named in the fleet (section 5, *The headsets from the laptop*), run
  `node tools/bench/adb/adb.mjs fleet password all` in a terminal. It reaches the headsets first, then takes the password
  from the passwords file (above) or asks once for it (not shown, kept only until it ends; at least 4 characters, no euro sign or other character beyond Latin-1),
  checks it once against the relay from the laptop (a wrong one touches no headset), then gives it to one headset after
  another: the event site opened in 2D (a headset in AR or in a room is taken out of it: the command says so), the
  password typed into its Shared dialog, the page's own check waited for; the first refusal stops the rest. A headset that
  keeps a password already has its page check it on the relay: taken, it is left (*kept already, the relay takes it*);
  refused (the password changed since), the page lets the old one go and is given the new one. Ctrl+C empties the page's
  field before it ends. The event site's relay (`main.lab.lbi-netmed.com`) is the default;
  `--site <address>` for another copy, `--relay <address>` for a copy opened with `&relay=` (the laptop relay:
  `--relay https://<laptop>:8787`). Do it **on the cable** (`fleet setup --relay-password` gives it to each headset while it
  is plugged in) **or on your own Wi-Fi before the day**: adb over Wi-Fi is not encrypted, so on the venue's Wi-Fi the
  password crosses that network in the clear (the command says so and asks first; on the cable it asks nothing). A relay
  on plain `http://` is refused unless it is on the laptop or the local network. Then `fleet password all --check`
  (*yes, the relay takes it* per headset, never the word; *yes, REFUSED by the relay* means the password changed since:
  `fleet password <name>` gives the new one). Each page stays on the site in 2D: `fleet open --bench <name>` puts a bench headset
  back. In the console: choose *This app: event site* in Open, tick the headsets, **Relay password** (the password typed in
  its question, kept by nobody but the headsets; or its button *Use the password from fleet-passwords.txt*, when the console
  read the passwords file as it started: the page then never holds the password).
  **Never on the command line** (it would sit in the shell's history and the process list). Where the terminal cannot hide
  the typing (Git Bash's own window, an editor's terminal, a script), set it hidden in `FLEET_RELAY_PASSWORD` first, then
  clear it. The command takes it out of its environment as it starts, so no program it starts inherits it; the shell that
  set it, and the command's own start environment while it runs, still hold it for your user:
  - PowerShell 7: `$env:FLEET_RELAY_PASSWORD = Read-Host -MaskInput`, run the command, then `Remove-Item Env:FLEET_RELAY_PASSWORD`.
  - Windows PowerShell 5: `$s = Read-Host -AsSecureString`, then `$env:FLEET_RELAY_PASSWORD = [Net.NetworkCredential]::new('', $s).Password`; afterwards `Remove-Item Env:FLEET_RELAY_PASSWORD`.
  - cmd: it cannot read a password hidden; use PowerShell (above) instead.
  - bash, macOS, Git Bash: `read -rs FLEET_RELAY_PASSWORD`, then `FLEET_RELAY_PASSWORD="$FLEET_RELAY_PASSWORD" node tools/bench/adb/adb.mjs fleet password all` on one line (only that command gets it; no `export`), then `unset FLEET_RELAY_PASSWORD`.
- [ ] By hand instead, once per device: open the relay's address (or the live copy with `&relay=`), **Shared**, type the
  password under *This relay needs its password*, **Use**. The device keeps it for that relay. On a Quest the easiest
  is its 2D page in Quest Browser before entering VR or AR; in a headset session it is the menu's **Circles** tab,
  **Relay password** (a keypad). A device that has it never asks again; links and room codes never carry it.
- [ ] Changed the password? Every device enters the new one (the old one is refused and forgotten:
  *The password this device kept is no longer this relay's*). **Forget the password** (the Shared dialog's relay part)
  takes it off a device.

**Peer to peer** (if you use it)

- [ ] Your router, with internet access, and every device on it. The test page `p2p/` links them (above).
- [ ] The laptop or desktop page that will host: mains power, no sleep, the browser in front.

**Wi-Fi and floor**

- [ ] A network where devices reach each other: eduroam and guest networks usually do not; bring a router or use a
  phone's hotspot. If you can, reserve the laptop's address: Quest Browser keeps calibrations, Anchor places and the
  accepted certificate per address.
- [ ] From a headset, `https://<address>:8787/api/ping` answers `{"now":...}` (with a password: `/api/health` answers
  `{"ok":true,...}`, and `/api/ping` says `missing or wrong token`, which is right).
- [ ] Two tape crosses **on the floor**, A and B, about 2 m apart in the middle of the play area (1 m at least), with an
  arrow from A to B, left all day (and for the next session). Since v122 they set the room's floor too: every headset
  that calibrates on them stands the room on the real floor, whatever its own floor says, however far off (no table
  corners: spots on a table would put the room's floor on the table).
  Every headset calibrates on them as it starts and checks on them; the first headset's calibration makes them the
  room's. Label them A and B: a headset that touches them the other way round stands the room the other way round.
- [ ] Floor for **Arrange all**: fifteen stations (the main set's cards, the tutorial among them; the Experiments set is placed with **Add here**, v188) in two rows, eight and seven behind them, about 17 m by 4 m starting 1.2 m in front of you.
  Less room: place a few with **Add here** (headset) or **Add a station** (page).

## 2. Setting up

1. On the laptop, in the repository: `node relay/server.mjs --lan`. Note the address it prints (the one on the
   headsets' Wi-Fi if there are several) and leave the window open.
2. Open **exactly that address** in Quest Browser on every headset and bookmark it (shared spaces need the same
   address). Accept the certificate warning once per headset and per desktop browser.
3. Once: **Shared** on a page (also in Quest Browser before AR) or a headset's menu (click a stick; the **Circles** tab), then **Start
   a room**. The address now ends in `#s=` and three letters. Others **Join** it under **Rooms on this network** (or
   **Open rooms**), or open the link from **Copy link** (not shown for a room that lives on one device only). Peer to
   peer (steps 1 and 2 skipped: every device opens the live copy): start the room on the laptop page; the others find
   it under **Rooms on this network** (or open its link, or **Join by code** on a page). From then on each device
   rejoins the room by itself when the app opens again (a restart, the next morning): nothing to press. After the app was
   updated (a deploy, a new release) while devices are in a room, press **Update the room** twice (the Shared dialog under
   the room's code, or the headset menu's **Circles** tab): every device reloads into the new version in turn and comes
   back into the room (headsets: **Enter VR to continue**, then they are at their circle again). A relay on Coolify keeps
   its rooms across a deploy with `--keep /data/rooms.json` and a volume at `/data` (relay/README.md, step 6 of *Public
   hosting on Coolify*).
4. **Line up, one headset at a time: it is part of every headset's start.** Each time a headset enters AR in the room
   (in VR: after answering *Are you in the same room as the others?* with **In this room**; **Somewhere else** skips all
   this), its menu opens by itself at **Room setup**, *Line up*, with a live status line (*Lining up with the room...*,
   *Lined up from the room's spots (shared space)*, *Lined up from the room's spots, found again*, *Room
   ready*, or *Not lined up yet* with why: no shared space, not in the others' shared space, no room scan, another
   Quest Browser version, or nothing after 20 s). It says what to do:
   - **The first headset** (no spots in the room yet): *Put two tape crosses on the floor*: press **Calibrate**, hold
     the controller pointing down, the bright ring at its tip still on spot A on the floor, and pull the trigger, then
     on spot B. That sets the room and its floor for everyone, today and next time. Spots at different heights (more
     than 4 cm: the tip held off the floor) go back to spot A. The 2 cm the tip is taken to be over the floor
     (`FLOOR_TIP`) and the 4 cm limit are guesses: the relay's logs (`--lan` or `--logs`; the lines `floor spots` and
     `mark refused`) measure them, so keep the logs (section 6).
   - **The others**, one by one: if the room has its spots and the headset is not lined up by them, *Calibrate on them*
     (spot A, then spot B). A headset already lined up by them (its own calibration found again, or through the shared
     space from someone who calibrated) is asked by eye instead: the two orange crosses show where it puts the spots and
     a small panel asks *Are both crosses on your spots?* **Yes** counts as its check (*checked by eye* on the laptop);
     **No, calibrate again** opens *Line up*. The same question comes after a headset wakes, after **Re-align** and
     whenever the room may have moved in it: look at both crosses before you answer.
   - **Check** (every headset, once a session): press **Check at A**, hold the ring still on spot A itself, on the floor
     (not on the orange cross: it hides while you check), and pull the trigger. The result says how much of it is in
     height when that is 2 cm or more (*14 cm out at spot A (12 cm in height)*): a headset lined up through the shared
     space keeps its own floor, so that is its floor being off; calibrate it on the spots. Green (up to 10 cm) or amber (10 to 25 cm): *Lined
     up*, and the menu closes. Red (over 25 cm): back to *Line up* with why; calibrate on the spots and check again.
     **Check at B** works too. One or two presses for a headset already lined up.
   - **Skip for now** closes it for this session; it comes back only after a red check, when the headset is still not
     lined up 20 s after entering with another headset there (at *Not lined up?*, step 8), or once when the room gets
     its spots later. **Room setup** under **Circles** opens it by hand (four pages: *Before you start*, *Line up*,
     *Check that you line up*, *Not lined up?*).
   On the laptop the Shared dialog's *Setting up a room* lists each headset: *Anna: lined up (the room's spots, checked
   3 cm at spot A)*, *Ben: lined up (shared space, not checked yet)*, *Cleo: not lined up (no room scan)*, and *3 of 3
   headsets in the room lined up, 1 checked*.
   **The operator's loop from the laptop** (developer mode on the laptop's page only: its switch at the foot of the
   Stories screen, or `#dev=on` in its link; never on guests' headsets). Each headset's row in *Setting up a room* then
   has **Ask to check** and **Re-align**, and under the list **Ask the unchecked**:
   - Keep the Shared dialog open on *Setting up a room* and watch it while people put headsets on.
   - Press **Ask the unchecked** once the headsets are in AR: each one lined up and not checked this session is asked,
     one a second. Its wearer sees the two orange crosses and *The room's staff asked you to check.*; **Yes** reads
     *asked: checked by eye, just now* on the laptop.
   - **Ask the unchecked** leaves out a headset not lined up yet (its own *Room setup* is on: let it finish, or walk
     over), one whose crosses were off (walk over) and one that said **Later** in the last 5 minutes. Press it again a
     few minutes later for the rest. A row's own buttons ask any headset at once.
   - A row in amber (a check over 10 cm out, or *12 cm from Anna's calibration*): press **Ask to check** on that row.
     Crosses off: **Re-align** on the row asks the wearer first (*The staff would like to line you up again*, **Re-align**
     or **Later**); nothing moves until they press it, and its check by eye comes after.
   - Walk over only after *asked: its crosses off the spots, by eye*, *asked: later*, *could not ask* or *asked 60 s ago:
     no answer* (in amber). Then help by hand: **Calibrate** on the spots, as above.
   - One ask a headset every 10 s (the buttons grey meanwhile). A headset in VR opens its *Room setup* in place of the
     crosses (*asked: its room setup guide opened (in VR ...)*). A headset in bench mode or on a performance run ignores
     an ask. A headset on an older app has no buttons: walk over.
   - Each answer says how long ago (*just now*, *40 s ago*, *3 min ago*): an answer from before a break is an old one.
     Two laptops may ask: a headset takes one ask in 10 s, and both laptops show what it answered.
   A room starts as a shared Stories screen (since v109): the page that
   starts it (or the first headset, in a room started in a headset) makes the room's arc of story cards, and the first
   headset in the room (aligned, in the room with the others) puts it where it stands, the cards in front of it as on a headset on its own (in a room whose first headset calibrates on the spots, once that is done). Every
   headset in the room is at it without walking anywhere, and every page shows it as its Stories screen: the story
   picked there plays for everyone (the story panel's **Stories** button takes everyone back to the cards). Anyone can
   move it: point at the cards and hold the grip (point to swing, raise or lower to push or pull, twist to turn), or drag
   its dot on the Shared dialog's map, or **Move here** in the menu; **Lock circles** stops that. As soon as someone adds
   another circle (**Add here**, **Add a station**, **Studio here**, a lobby) or presses **Arrange all**, the arc
   becomes an ordinary **All stories** circle where it stands: whoever was at it stays with it, and from then on it is
   gone into as any circle (step 10). It runs its own stories at first; **With the room's circles** (the
   menu at that circle, or its row in the Shared dialog) makes a story picked there join the room's circle of that
   story. Removed, it does not come back by itself (**Add here** or **Add a station** puts an All stories circle again).
   A **Back to the lobby** circle (added the same way; none is placed by itself) ends the story of whoever walks into
   it: the room shows as at the start.
5. In each headset's menu press **Sound check** and both beeps (in a room there is no Stories screen but the room's arc
   or an All stories circle; a room with no stations at all opens the menu by itself).
6. **Arrange all** on a headset: two rows in front of you (from a page: round spot A). To move a station, point at its
   ring or card and hold the grip: point to swing, raise or lower to push or pull, twist to turn. On the page, drag its
   dot (move) or square (turn). The studio is not one of the stories: to have it, stand where it should
   go, facing the way it should face, and press **Studio here** in the menu (or choose **Studio** under **Add a
   station** on the page); Arrange all leaves it where it is, and the All stories and lobby circles too (the design room
   is parked since v217: no longer offered). Over each ring its story's small model turns, so circles can be told apart
   from across the room.
7. **Check again when in doubt** (*Lined up* is only what the app believes). A quick look: before anyone goes into a
   circle everyone's name tag shows, and it should float just above the real person's head (others' rays should start
   at their real controllers). **Check at A** (step 4) checks one headset against the spots. **Touch the spot** checks
   two headsets against each other (the only check while the room has no spots, and the one that catches two headsets
   that calibrated on the spots the other way round): on each, **Check here** (the guide's third page, or the menu's
   **Debug** tab beside **Re-align**), then hold the bright ring at the controller's tip still on spot A and pull the
   trigger: one person after the other, or the two tips touching, within 20 s of each other. Both headsets show how far
   apart their rooms put that spot: up to 10 cm green (*Lined up: 4 cm*), 10 to 25 cm amber (*14 cm out: fine for
   walking about; calibrate on the spots for close work*), over 25 cm red (*60 cm out: not lined up*, and the guide
   opens again). Alone it says *Waiting for someone else to press Check here (20 s)*. The laptop's list shows each
   headset's last check. The result stands until the next check or until the headset lines up afresh.
8. **Not lined up?** (the guide's last page, which opens by itself 20 s after entering AR without lining up while another
   headset is in the room and the startup flow was skipped, or after a red check with someone while the room has no
   spots): (1) **Re-align** (one press: the shared space is asked for again and the room's frame taken again), then
   check again. (2) **Calibrate** on the two spots, on every headset, one after another: the bright ring at the
   controller's tip on spot A, hold still, pull the trigger; then spot B. It never depends on the shared space, nothing
   overrides it, and the headset finds it again next time; check again. *Your marks are ... than the room's* or *Spots
   at different heights*: calibrate again. *Your floor is ... than the room's (allowed for)*: fix that floor in the
   boundary settings later. The **orange crosses** (shown 30 s after lining up, and while the menu is open, but not
   while you calibrate or check) should sit on the spots. (3) Still out: check that each headset has scanned this room and runs the same Quest Browser version; then
   **Fresh shared space** (twice): every page moves to a new address, everyone leaves AR, one headset enters first and
   the others after *Room ready*.
9. Two locks. **Lock circles** (in the menu, or on the page): nobody can move, add or remove a circle until someone
   unlocks it; the stories' scenes and panels stay free. **Lock this story** (in the menu at a circle, or the
   station's **Lock story** on the page): nobody at that circle can move, turn or resize its scene or move its panel;
   each circle has its own, and the circles lock does not touch it. Lock the circles once they are placed, and a story
   once its scene and panel stand where you want them. (A room locked in v96 comes back with only its circles locked:
   lock its stories once.) Quicker, once everything is placed: one switch for the whole room instead of circle by
   circle, **Lock every story** (the menu's Circles tab, under the two locks: *Everything*, *Panels only* or *Scenes
   only*; on the page, the select beside **Lock circles**). It holds at every circle, those added later and every story
   picked at an All stories circle too; *Panels only* keeps the panels in place while the scenes still move, *Scenes
   only* the other way round. While it is on each circle's own lock is greyed (*Room lock holds*) and comes back as it
   was when the switch goes to *Unlocked*. The studio's circles keep their own **Lock this story**.
   Panels per station stay free: at a circle, **Panels** in the menu (or the station's **Panels** button in the page's
   Shared dialog) goes **shown**, **controls only** (only the play bar under the panel: good with **Subtitles: on**) and
   **hidden** (play and pause on the menu's **Story** tab; A and X do nothing since v125), for everyone at that circle;
   each station keeps its own.
10. Go into a station's circle. Since v120 the circles **ask first** by default: point at a circle's card or model and
    press; a small panel in front of you asks whether to go in (**Go in** or **Not now**; it closes by itself after
    10 s). Walking into a circle does nothing then, and no rings are drawn (**Show all rings** in the menu brings them
    back); the story stays at its circle, so walk over to it. **Back to the lobby** asks the same way, and walking into it
    still ends your story. For a room with space to walk, **Circles: walk in** (the menu's **Circles** tab, or the same
    button in the page's Shared dialog, for everyone in the room) goes back to walking in: stand in a station's circle
    (a second there) and its story runs there; pointing at a card or ring and pulling the trigger then does not go
    there. Either way its story runs there as it does for everyone there, and you stay in it wherever you walk afterwards
    (it keeps playing, in step with the room; its sound fades with distance) until you go into another circle. In a
    circle the other circles show only their models: point at one and its card comes up, and fades 2 s after you look
    away (with the circles walked into, a ring shows as you come within 2 m). Before a headset has gone into any circle
    it shows no story, only the cards, models (and rings, walked into), people and the menu. Screens **Follow** a station from the room map. **Leave** in the menu brings the headset's Stories screen back.
    Other people are drawn (name tag, head, hands) only when they are at your circle (everyone before your first
    circle). For debugging, **People: everyone** in a headset's menu draws them all again (that headset only).
11. **A laptop for people without a headset** (a guide leads): in its Shared dialog, under **People**, press
    **Follow** beside the guide (any person in a headset). The laptop then shows the guide's story, switching when they
    walk into the next circle; between circles it stays on the last one (as the guide's headset does). The dialog says
    *Following Ann (at The flock)*. It stops when the guide leaves the room (the laptop stays at their last station), or
    when someone at the laptop follows a station or picks a story by hand; **Stop following** ends it. Tell the laptop
    which name is the guide's (shown under **You** in the headset's menu; typed in the Shared dialog on the headset's
    page before entering VR or AR, or **Another name** in the menu). Until someone picks one, each headset has a random
    handle such as *Glitch* or *Nova*, never the same as another's in the room (v332).
12. **Filming a session (camera mode)**: an Android phone with AR (Chrome, with Google Play Services for AR) shows the
    room through its camera as the headsets see it: the stories at their circles, the circles' models and cards, and
    the people in headsets (rays and name tags). It changes nothing in the room and no headset counts it as a headset.
    - Start it: in the phone's Shared dialog press **Camera mode** (shown only on a phone with AR, in a room), or open
      the room's link with `&camera` added (`<address>#s=XYZ&camera`) and tap **Start the camera**. Allow the camera.
    - Line it up on the room's two spots (the tape crosses the headsets calibrated on): aim the crosshair at spot A
      (move the phone slowly until it finds the floor: a ring shows where it aims) and tap **Set spot A**, then the same
      for spot B. The bar then says *Lined up on spot A and spot B*. It lines up again each time it starts (the phone
      keeps no anchors), and asks again by itself if it loses its place; **Calibrate again** does it by hand.
    - **Follow**: a person in a headset (the camera shows whichever circle they are at, switching as they walk) or a
      circle. Walking with the phone never enters a circle.
    - For a clean picture: **Panels: hidden** (the story's panels, on this phone only), **People: hidden**, **Subtitles:
      on** (the narration's words at the foot), **Sound** (the voice too only with the room's narration on, the Shared
      dialog's **Narration**), then **Hide** (a double tap on the picture brings the controls back).
    - Record with Android's own screen recorder (quick settings, **Screen record**; choose to record the device's audio
      for the narration). **Exit** ends the camera; the page then follows on as a laptop does.
    - Untested on a real phone: how closely it lines up on a tape cross, the frame rate of a heavy story on a phone,
      the overlay in Chrome's AR, and the recording itself. Try it before the event.
12b. **A TV or projector for onlookers (the preview camera, v153 to v156)**: a laptop or desktop joined to the room shows
    the room's virtual world from one fixed real spot: the circle it looks at (its story), the other circles' icons and
    cards, and everyone in a headset (head, hands, rays, name tags). It changes nothing in the room but its own place.
    - Start it: in the laptop's Shared dialog press **Preview camera**, or open the room's link with `&camera` added on
      the laptop and press **Start the preview camera**. **Full screen**, then put the window on the TV or projector.
    - Place it where the screen's viewpoint should be: from a headset (menu, **Circles** tab, **Place the preview
      camera**: hold the controller at that real spot, aim it, pull the trigger), or on the laptop (drag it and its aim on
      the Shared dialog's room map, type its numbers measured from spot A, or on the picture: hold W, A, S, D to move,
      Q and E for height, J, L, I, K or the mouse to look; Shift for slow). Its place is kept in the room.
    - For a clean picture: wait 3 s and the buttons and the mouse pointer hide; **Labels: hidden** and **Cards: hidden**
      (this screen only), **Panels**, **People**; **Mouse: drag only** so a click to wake it never takes the mouse. In a
      studio scene it shows no editing look; a scene can hide its blue floor grid (its **Floor grid** setting).
    - It starts again by itself after a reload, but its sound then waits for a click or a key. Every device in the room
      needs the same release (the room's format).
    - Untested on a real TV, projector and headset: placing from the controller, the frame rate of a heavy story on the
      laptop. Try it before the event.
13. **The PC's Vive trackers** (optional; v126, untested with real trackers): the Windows PC with SteamVR is then the
    relay laptop (steps 1 and 2 on it), since only rooms on that relay get the trackers (not peer-to-peer rooms, not the
    relays on Coolify). With SteamVR running, `python tools/trackers/bridge.py --list` should list every tracker; then
    start `node relay/server.mjs --lan --trackers` and `python tools/trackers/bridge.py` (*Sending 90 readings a second
    ...*). In a page's Shared dialog, *The PC's trackers*: **Use the PC's trackers in this room**, lay a tracker flat on
    its base on spot A, pick it in the list, **Set spot A** (it must lie still for a second), then the same on spot B
    (at least 50 cm apart, within 4 cm in height). On a headset, **Trackers: shown** on the menu's **Debug** tab: each
    small puck should sit on its real tracker. Line up again after a base station moves or SteamVR's room setup is run.
    Setting up the PC and what to try when nothing shows: [tools/trackers/README.md](../tools/trackers/README.md).
14. **One room, several areas** (v131, untested on headsets; the better way for rooms side by side or a big hall): one
    shared room, and two more tape crosses on the floor in each part of it (label them C and D, E and F...). One headset
    lined up by spots A and B walks to each part and adds it: menu **Circles**, **Room setup**, its last page **Areas**,
    **Add spots for another area**, type a name (*Lab*), then touch its two crosses as when calibrating. Every headset can
    then calibrate on whichever crosses are nearest (**Line up**: *Calibrate on: Lab (C and D)*, or **Calibrate here** on
    the Areas page) and stays in the same room; walking from one area to another, it lines up again from the crosses there
    by itself and asks by eye. A second headset checks a new area on the Areas page (**Check at C**). If spots A and B are
    taped again, the areas say *measure again*: add them again (**Forget area** on the menu's **Debug** tab takes one
    away). A headset keeps at most 8 saved anchors in all: a new place gets two, and from the fifth on the places made
    first keep one each (at their first cross); after that the place used least recently is dropped (a notice says
    which). **Arrange all** still lays its rows in front of you, through walls if need be: place circles by hand there.
15. **Several rooms** (v130, untested on headsets): one shared room per physical room, each with its own two tape
    crosses (label them by room). In each room, join its shared room and calibrate there as above: the headset keeps that
    calibration as the room's **place**, and the other rooms' places stay. Back in a room with no shared room joined (or
    in one it joined by itself), a headset that finds a place's anchors within 10 m joins that room by itself (*Room
    ABC: you are in its place*) and lines up from its spots; in a room joined by hand it only offers it (**Join ABC**,
    menu **Debug**, under **Places**). It never leaves a room it may be standing in: it waits for that room's own spots
    first, keeps it when that room's spots are nearer, keeps it after standby (a headset carried to another room while
    asleep only offers the new room: press **Join ABC**), and joins another room by itself, when its own room's spots are
    not found, only within 4 m of that room's spot A. A headset keeps at most 8 saved anchors in all (with **Anchor: on**
    one fewer): since v131 a new place gets two and the places made first go down to one each as the budget fills (one
    anchor is less sure of the room's direction: if spot B's orange cross is off its tape, calibrate again), then the place
    used least recently is dropped (a notice says which). Pressing **Join ABC** counts as joined by its place, so a later
    move to another room's place is by itself. **Places** lists each room's place with **Forget** (two presses). Each room needs its own room scan (Space
    Setup) on every headset. Untested: whether a Quest finds a room's anchors when it walks in during a session, or only
    as a session starts (if it does not switch, leave AR and enter it again in the new room).

## 3. Kiosk: one headset or screen on its own

Outside a shared room only (at a station a story ends in explore mode, as for everyone there).

- Link `<address>#airports&repeat=all&anchor=on`, remembered on the device; or press **Repeat all** and **Anchor** in
  the headset's menu (press a lit one to turn it off).
- **Repeat all**: each story is followed by the next, the last by the first, with no explore mode. **Repeat one**
  replays one story.
- **Anchor**: scenes and panels stay at one spot in the room through taking the headset off, recentring, leaving VR
  and reloading. **Place again** sets them in front of you; the grip moves nothing. The Stories screen says how long
  the place holds.
- A new wearer (headset off for over 3 s) lands on the Stories screen and picks a story with the trigger or a pinch.
- Sound starts after a first tap or click (**Enter VR** counts; on a screen, click once). On a page the sound is off
  until **Sound** is pressed (the effects), and the voice until **Narration**, beside it, is (v404: off by default on
  every device, each remembers its choice); in a headset the effects play from the start and the narration is off until
  that headset turns it on: the story panel's **Narration on / off** button or the menu's **Narration** row (the headset
  remembers it). Every story has its sound effects (soft sounds at its moments, in explore mode and on its panel's
  buttons; a quiet background only for the flock and Pass it on), and **Subtitles: on** shows the narration's words
  low in the view. In a shared room, **Narration for everyone here** in the menu's Circles tab (**On for all**, **Off
  for all**), or the page's Shared dialog's **Narration**, sets every headset at once (a guide can do it from a
  laptop); each headset may still change its own afterwards, until it walks into Back to the lobby. Too much in a busy
  hall, or neighbours hearing each other's headsets: in the menu's Settings tab **Effects volume** (25, 50, 75,
  100 %, per headset), or **Sound effects: off** (in a shared room for everyone in it, pages too); the menu's **Sound**
  row silences the narration and the effects together on that headset only.
- **TO FILL (owner):** headset settings used for a kiosk (sleep, boundary), if any.

## 4. The studio: your own scenes

The studio (`#studio`) shows your own models, see-through trigger cubes that show and hide them (or change their
pictures) as people walk in and out, and sounds placed in the room, life size; the relay on the laptop serves the files and saves where everything
stands. Details: [tools/studio/README.md](../tools/studio/README.md) (the formats) and
[relay/README.md](../relay/README.md) ("Your own scenes").

**Before the event**

- [ ] A folder of scenes on the laptop, outside the repository (say `~/scenes`): each subfolder is one scene (a name of
  letters, digits, spaces, `_ . -`).
- [ ] If the scenes live in the Cloudflare R2 bucket (the relay on Coolify with `--scenes r2`; relay/README.md, "Scenes
  in Cloudflare R2"), pull them onto the laptop the day before, with the `R2_*` variables set in the shell (from a file
  of your own, never the repository): `node tools/studio/r2sync.mjs pull --all ~/scenes` (only what changed comes;
  `node tools/studio/r2sync.mjs list` shows what the bucket holds). The event then needs no internet. Afterwards push the
  layouts saved there back: `node tools/studio/r2sync.mjs push ~/scenes --all` (`--dry` first to see what it would send).
  A file newer where it would go is never overwritten without `--force`: the line `kept <scene>/layout.json in the
  bucket: it is newer there` means someone saved that scene on Coolify since the pull; decide which to keep (the pushed
  one wins with `--force`, and the bucket's then stays in its `.history/`). Every `layout.json` replaced, here or there,
  is copied into that side's `.history/` first.
  If the venue's internet is good, the headsets can use the relay on Coolify instead and the files come straight from
  Cloudflare: nothing to pull.
- [ ] Start the relay with it: `node relay/server.mjs --lan --scenes ~/scenes` (with a password:
  `COLLAB_TOKEN=<word>` first, as in section 1; the scenes' files then need it too). It prints how many scenes it found.
- [ ] Upload on a laptop or desktop, not a headset: open `https://<address>:8787/upload`, pick a scene or **New scene**,
  drop the files or whole folders, read the plan (one row per thing it will make; a missing texture is said there), keep
  **Textures: Compressed (KTX2), up to 8k** (the default since v151: textures stay compressed on the Quest, a quarter of
  JPEG's memory; encoded on the laptop, some seconds a texture; untested on a Quest until tried there: **JPEG/PNG, up to
  2k** is v150's way), **Convert and upload**, then **Open the scene**. Models become GLB in `models/`, sounds mono in
  `sounds/`, and what you gave is kept in `originals/`. `ffmpeg` on the laptop makes long sounds mono MP3 (without it
  they are kept as given). A big scan: **Preview** on its row shows it over the whole window, all its triangles beside
  the share kept (20 %), to spin and look at closely before it is converted.
- [ ] Place things: **Edit** on the Scene pane (laptop: click, then the arrows, W E R; **Walk** to try the cubes; a
  headset: trigger to pick, grip to carry, both grips to size; while carrying, the left stick sizes and tilts, the right pushes away and spins, and the carrying hand's trigger swaps them). **Save** writes the scene's `layout.json` in its folder
  (the one before goes into its `.history/`). Mind the cards' warnings: about 300,000 triangles a model and 500,000 a
  scene are the most a Quest takes well.
- [ ] Try it in one headset before the day: the scene's size, its sounds (the Sound button on), and the frame rate with
  your biggest model.

**On the day**

- [ ] In a shared room: press **Studio here** in the menu (Settings tab), or **Add a station**, the studio, on a page;
  walk into its circle; everyone at it sees one scene and its layout. Since v125 the scene stands on the room's spots
  (spot A its origin, x towards spot B), not round its circle: the circle is only the way in, and moving or turning it
  moves nothing of the scene, so line the room up on its spots first, then place things where they belong in the room;
  two circles of one scene show it at the same place. A scene placed before v125 stood round its circle: at the circle,
  with Edit on, **Move the scene to this circle** (the Scene pane) puts every item there again, for everyone (one Undo
  step; refused while something is locked in place, saying which). Arrange all leaves the circle where it is.
- [ ] Then lock it so nobody moves things by accident: **Lock this story** in the menu at its circle, or **Lock story**
  on its row in the Shared dialog (editing is refused while locked; the circle itself: **Lock circles**).
- [ ] A visitor's headset or screen on its own: the link `https://<address>:8787/#studio&scene=<name>&visit` (no
  editing and no uploads at all), with `&anchor=on` to keep the scene at one spot in the real room.
- [ ] Each person's trigger cubes are their own: what one headset's place reveals, another's may not (also a picture a
  cube changes on a model).
- [ ] The scene's sounds follow each device's **Sound** button only (not **Sound effects** or **Narration**).

## 5. When things go wrong

| Symptom | Try, in this order |
| --- | --- |
| Headsets not lined up | **Check at A** (**Room setup**, *Check*) says how far one headset is from the spots, **Touch the spot** (**Check here**) how far two are apart. **Calibrate** on the two spots and check again; or the guide's last page: **Re-align** on the headset that is off, then check again; look at the orange crosses (menu open; from the PC, every headset's at once: `fleet shot`, "The headsets from the laptop" below). *Not in the others' shared space* or *Shared space not usable*: calibrate on the spots, or press **Fresh shared space** twice (every page moves to `/s/1/` and the like, headsets leave AR; start one, wait for *Room ready*, then the others; rooms and calibrations stay). Last resort: relay/README.md, "Starting the shared space afresh". |
| *Quest Browser ... here, ... on ...* | Versions differ: update both; meanwhile calibrate on the spots. |
| *No shared space (check the WebXR flag ...)*, *No room scan here*, *Shared space switched off here* | Section 1's settings and Space Setup; **Shared space: off** switches it on. Or calibrate on the spots. |
| A headset's row amber, or not checked | Laptop in developer mode, *Setting up a room*: **Ask to check** on its row (or **Ask the unchecked**, which skips a headset not lined up yet or that said *Later* in the last 5 minutes). *asked: checked by eye*: done. *its crosses off the spots*: **Re-align** on its row (the wearer presses **Re-align**), then its check by eye; still off: walk over and **Calibrate** on the spots. *later*, *could not ask* or no answer in 60 s: walk over. |
| Off after standby | The headset asks *Are both crosses on your spots?* (AR, a room with spots) and looks for its spots again by itself (no message to leave AR since v124). Crosses off the spots: **No, calibrate again**. Through the shared space: wait 20 s, then **Re-align**. Still off: **Calibrate**. |
| Calibrate after every restart, or *Anchors not saved (the store is full)* | Clear Quest Browser's cookies and site data on that headset, then calibrate. |
| No sound | Every story has a narration. A page plays nothing until **Sound** is pressed (**Sound off** turns it on), and no voice until **Narration** beside it is (**Narration off** turns both on). In a headset session the effects play from the start and the narration is off until that headset turns it on (the story panel's **Narration** button or the menu's **Narration** row), or a guide presses **Narration for everyone here: On for all** (the menu's **Circles** tab) or **Narration** in the Shared dialog; the menu's **Sound** row is that headset's own mute. Then the headset's volume; stand within 1.5 m of the station's spot. **Sound check**: press both beeps; hearing one, choose it (**Web Audio** or **Audio element**); **Reset** unmutes and goes back to **Automatic**. Photograph its lines for the developer. |
| Stuck on its loading line, or *Could not load the ... story* | Check the relay window and `/api/ping`, then reload (headset: **Exit**, reload, enter AR again; the room link rejoins). Pages from the relay have no offline copy. |
| A headset lost its room | *connecting...*: the relay is not answering (laptop asleep, Wi-Fi, relay stopped); it reconnects by itself. *Room XYZ · this headset*: kept on the headset until the relay answers (asked every 15 s). *There is no room XYZ ...*: **Join** one under **Open rooms**, or start one and **Arrange all** (rooms go 6 hours after the last person leaves). |
| Peer to peer: *The host has gone: taking over* | Wait: the next device takes over by itself (seconds; up to about a minute when the host vanished without leaving). Bring the host page back, or keep a laptop page in the room as the host. |
| Peer to peer: *No link to the room's host yet* | The network keeps the devices apart: check with the test page `p2p/`; your own router; else the laptop relay. |
| Peer to peer: *Room XYZ is on this device only* | The public introduction server was not reached (no internet, or blocked): it asks again every 15 s. Else the laptop relay. |
| *Room XYZ still runs version ... on a device that has not updated* | Some device in the room still runs the old app. Press **Update the room** (twice: the Shared dialog under the room's code, or the headset menu's **Circles** tab under the room's heading): every device reloads into the new version one after another and comes back into the room; headsets then press **Enter VR to continue** (or AR) and are at their circle again. The waiting device joins by itself once the last old one has reloaded. |
| *Room XYZ has moved to a newer version* | This device missed the update: it reloads by itself (a page), or its update panel asks (a headset): **Reload now**. *This device could not fetch the new version*: reload it by hand (the Wi-Fi was slow and it got its old copy). |
| *This room runs another version of the app* | The devices need the same release: reload on every device, then join again. |
| The relay restarted | With `--keep <file>` the rooms stay (relay/README.md, "Rooms across updates"). Without it rooms come back by themselves from any device that was in them. After a deploy that changed the app, press **Update the room** in each room in use. Calibrations stay if the laptop's address did not change; a new address means a new certificate and calibrating again. |
| No page, or no **Enter VR** / **Enter AR** | `/api/ping` from the headset; the `https://` address on the Wi-Fi; devices kept apart by the network; the firewall. |

### The headsets from the laptop (adb)

Not needed to run a room, and **not yet tried on a real headset** (written and tested against stand-ins on 10 December
2026; the five-minute check, [event-fleet-check.md](event-fleet-check.md), tries it on the bench headsets first). From the
laptop in the room: every headset in one live table, an address (this app, or wwiznet) opened in AR on all of them or on
one, new headsets added on the cable, the morning check, one headset's view in a window. The full list:
tools/bench/adb/README.md, "At an event"; the design: tools/bench/SPEC.md, part 42.

**The launcher first** (16 December 2026): one line, then the console in the browser (section 1, *The launcher*). The
steps below are the same tools run by hand; with the launcher, `fleet` is the kit's (`<kit folder>/fleet`).

**A fresh Mac in one go, the old way** (the owner, 11 December 2026; this way takes `dev`, not the event kit's `main`): `curl -fsSL -o ~/mac-setup.sh https://raw.githubusercontent.com/unfriend/airportnetworks/dev/tools/bench/adb/mac-setup.sh`, then `bash ~/mac-setup.sh`: Homebrew, git, Node 22, adb and scrcpy, this repository on `dev`, the passwords file opened in nano for you to fill in (the script never writes a password), a `fleet` shortcut, then on your yes `fleet setup`, your own headset marked, `fleet ready` and the console. It asks before each step and may be run again. Untested on a real Mac when written (a syntax check and its line report only).

**What the laptop needs:** Android's `adb` (platform-tools) and Node 22; scrcpy 4.0 or newer only for mirroring (`brew
install scrcpy`, `winget install --exact Genymobile.scrcpy`: open a **new** terminal after winget, or scrcpy is not found
yet; whether a 4.0 release exists for your system was not checked here: a 3.x mirrors too, each Mirror line then ends with
*older than 4.0 ... update it*); **this repository on `dev`** (since 11 December 2026 `main` is at v362 and has these tools too, but keep the laptop on `dev`: `git checkout dev && git pull` on the laptop, a checkout of its own if the laptop also serves `main`). Each
headset's developer mode on. The laptop and
the headsets on the same Wi-Fi, one that lets devices reach each other (a guest network often keeps them apart). Ask the
venue (or your own router) for a **fixed address (a DHCP reservation) for each headset**: a headset added over the cable
answers only at its address, and nothing announces a new one (only the cable finds it again). A powered USB hub and two
data cables help on the day. Below, `fleet` is short for `node tools/bench/adb/adb.mjs fleet`; at the event every command
takes `--site https://stories.lbi-netmed.com/` (or the laptop relay's address). The bench page stays the bench's own
(`--bench-site`, the test site unless you give another): `--site` never moves it to the event site, where bench mode is
refused.

**The passwords, written once.** On the Mac, write the venue Wi-Fi and the relay's password into `~/fleet-passwords.txt`
first (*The password, on every device*, above; `chmod 600 ~/fleet-passwords.txt`): then `fleet setup` asks nothing but each
headset's name, `fleet password` nothing but its Wi-Fi question, the console offers the file's password as a button, and
`fleet ready` checks the headsets against the file's Wi-Fi without `--ssid`. A Terminal on the Mac opens in your home
folder: `cd ~/Documents/GitHub/airportnetworks` first (the prompt then ends `airportnetworks (dev) %`).

**Quotes.** An address with `?` or `&` in it, and the words given to `--press`, go in quotes, or the terminal cuts them:
**double quotes** in Windows' cmd and PowerShell (`fleet open "https://example.org/view?a=1&b=2" all --ar --press "Mixed
reality view"`), **single quotes** in macOS's Terminal or Linux (bash, zsh: `fleet open 'https://example.org/view?a=1&b=2'
all --ar --press 'Mixed reality view'`). The console's page needs none.

**The owner's headset.** One marked as yours (`fleet mark q3u owner`; `fleet list` shows the mark) is left out of `all`,
of no names and of the console's **All** for anything that changes a headset (`open`, `prox`, `realign`, `ready --fix`):
each says so. Name it beside the others to include it (`fleet open <address> all q3u --ar`), or tick it by hand.

**1. The live table first (keep it open all day).**

1. With the launcher: the **Event console** shortcut (it opens the page in your browser itself: go on at 3). By hand, in a
   terminal: `fleet console --site https://stories.lbi-netmed.com/` (`--open-browser` opens the page for you; add `--preset wwiznet=<its address>` once you
   know it; it is kept for next time). With the passwords file it says *From ...: the relay's password. Relay password
   offers it as a button* as it starts.
2. It prints one line, *Console: http://127.0.0.1:...*. Open that address in a browser **on this laptop** within a moment
   (it works on this computer only, and only for 30 s after it is first opened: a copy on a projected screen or in a chat
   opens nothing later). The page keeps a cookie for 12 hours and drops the long part of the address, so a browser that
   restarts keeps the page. For a new address (another browser, the cookie gone): press **Enter** in the console's
   terminal. Opening `127.0.0.1:<port>` without it says the same.
3. A row a headset: battery (amber under 40 %, red under 20 %), awake, the page it shows and its title, **AR** or *none*
   (under *none*, *watched since hh:mm*: a session started before the console looked at that page would not show; it is
   right from the next page on), room, heat, *held* (since when; amber over 12 hours), when it was last read. A headset it
   cannot reach shows **NOT REACHED** in red where its page was, and why, its other cells empty (nothing old is shown as
   now). Tick rows to act on several (the bar's buttons stay grey until one is ticked), or use a row's own buttons: **Open**,
   **Enter AR**, **Screenshot**, and under **More** **Mirror**, **Reload**, **Reopen** and **Bench page**. **Every action
   asks first.** A refusal or an action that failed on a headset shows a red line under the bars, which stays at the top
   until your next action or **Dismiss**; hover over a cell cut short with ... for the whole of it; under
   *What was done* each action ends *done* or *FAILED on <names>*, and the line beside the heading follows your last action
   to its end (*Open on q3a: done.*, or in red *Open FAILED on q3b: <why>*). *Held* says *this laptop* for a headset opened
   from here. On another site, *AR* is what the page itself says
   (*as the page says*): a **Screenshot** shows it for sure.
4. A red banner at the top naming *a bench helper that knows no hold set from this computer*: a `fleet watch` started
   before the tools were updated runs (the banner says why: *no --holds 2*, or *started before these tools were updated*).
   Stop it (Ctrl+C in its terminal) and start it again, or it may open its bench page over yours. A helper of these tools,
   by `fleet watch` or by hand, is never named.
5. Leave it running. Ctrl+C in its terminal stops it; one console per laptop.

**2. The morning (about 5 minutes).**

1. Headsets on, charged, on the venue's Wi-Fi.
2. `fleet ready` (the passwords file's Wi-Fi; without the file `fleet ready --ssid <venue network>`): one row a headset,
   each cell green, amber or red, a line for each with what to do,
   then *Ready: ...*. Fix what is red; `--fix` sets the settings it may (Do Not Disturb off, the screen timeout, battery
   saver, the camera permission, the proximity override); the volume only by hand (about a third).
3. A headset *not reached*: it restarted (its wireless adb goes off with every restart): plug it in and run `fleet setup`
   (Enter keeps its name; next part).
4. If the bench helpers run on this laptop (`fleet watch`): after any update of this repository, stop them (Ctrl+C) and
   start them again, or they may open their bench page over yours. `fleet open` warns when it sees an old one. At the event
   itself you do not need `fleet watch` at all.
   Without `NOTES_TOKEN` it takes the passwords file's `relay-password`; with none there it asks once, hidden, checks it
   on the relay and keeps it in the passwords file, so the next start asks nothing (`--no-save-password`: not kept; SPEC
   42.16). Started from a script, it asks nothing and says how to give it.
5. **The day's room, every headset in one press.** First start the room on one device (a headset or this laptop's browser
   on the event site: Shared, Start a room) and note its three letters, say `KTV`: **a room must exist first** (the relay
   answers *no such room* to a code it does not have, and the headset leaves it). In the console: *This app: event site*,
   **Room** `KTV`, tick *settings back to the defaults as they join* for a clean start (each headset's settings go back to
   the defaults once, as it joins; a later **Reload** or a new release does not do it again: the word is taken out of the
   address once the headset is in the room), **in AR**, tick **All**, then the bar's **Open**: the question says *into room KTV*.
   From a terminal instead: `fleet open https://stories.lbi-netmed.com/ all --room KTV --defaults --ar`. Each headset
   reaches the room the way the device that started it did (the same relay, its password entered once on every device:
   *The password, on every device*, above). The room on the laptop relay: the console started with `--site <the laptop
   relay's address>` (its *This app* preset then opens the relay's own copy), or the live copy with the relay in its
   address, typed (`https://stories.lbi-netmed.com/#relay=wss://<laptop>:<port>`); the Room box adds the room, the other
   words stay. Every headset ends on the same address, `#s=KTV` (with `&relay=...` when the address named one), so a reload
   stays in the room.
   *Shared room* then says for each row **KTV** with *lined up* (green), *lining up* (put it on and look at the floor) or
   *not in AR yet*; or **NOT in KTV** in red with why: *no such room* (not started yet, or a typo), *in ABC* (another
   room), *bench mode holds it back*. A relay with a password: a headset that has not had it yet shows the password
   box, which may cover Enter AR; the line says *waits for the relay's password* (the console's row says *More, Relay
   password gives it from here*): give it from the laptop (`fleet password <name>`, or the row's **More**, **Relay
   password**) or enter it once on that headset, then **Open** again. **Bench page** takes a headset out of the room.

**3. A new headset (or one that restarted), about 20 s each.**

1. With the passwords file (*The password, on every device*, above): `fleet setup --site https://stories.lbi-netmed.com/`.
   It says first which file and lines it took and what it will do with each headset (*For each headset on the cable: its
   name ...; joins "<venue>" (wpa2, the password given); the relay's password given on the cable (..., checked once from
   this computer before the first headset): its page opened on ... in 2D for it and held from this computer ...*), then asks
   nothing but each name (and only if the laptop cannot reach the relay, once, whether to go on). Without the file:
   `fleet setup --ssid <venue network> --site https://stories.lbi-netmed.com/` (and `--relay-password`, step 5).
   `--no-relay-password` leaves the relay's password out even when the file has it, and with it the page held on the site
   (so a bench headset stays in bench mode); a stale password in the file stops setup before the first headset and says so.
2. Plug a headset in with a data cable. On a new headset, put it on and allow USB debugging (tick *Always allow*).
3. It suggests a name (`q3c`, `q2d` ...): Enter takes it, or type another. A headset it knows keeps its name.
4. Without the passwords file, the first time it asks for the venue Wi-Fi's password (not shown, kept only until setup ends). It joins the network from
   adb where the headset allows it; where not (an older Quest, or a network with a sign-in page or a company login), it
   opens the headset's Wi-Fi settings: join there by hand and press Enter. If a headset did not join in 30 s with a password
   it took, it asks for that headset at once (a typing slip): type it again, or Enter alone to join it by hand. Where the
   typing would show (Git Bash's own window, an editor's terminal), the question says so: then give the password in the
   passwords file, or in the environment, `FLEET_WIFI_PASSWORD` (never asked, never shown).
   Without `--ssid` (or with `--security open`) no password is used: setup says so if you gave one.
5. It sets the day's settings, switches adb to Wi-Fi, opens the site, and says what is left by hand once per headset (the
   WebXR flag, the first AR question, Space Setup, Take all stories). Write the name on tape on the strap. With
   `--relay-password` it also gives each headset the relay's password while it is on the cable (asked once for the whole
   setup, hidden, checked once from the laptop first): `fleet setup --ssid <venue network> --site https://stories.lbi-netmed.com/ --relay-password`.
6. Unplug, plug in the next. Enter alone ends it with a table (any row *NOT over Wi-Fi*: the laptop is on another network).

**4. Switching what the headsets show.**

- **In the console:** choose a preset (*This app: event site*, *wwiznet* ...) or *Type an address*, tick **in AR**, then
  **Open** on a row (one headset) or tick rows and press the bar's **Open**. It asks, opens the address in the tab the
  headset shows, waits for the page and presses its AR button with a real press: this app's *Enter AR*; on another site
  **a button saying AR**: *Enter AR*, *Start AR*, *View in AR*, *Enter MR*, a button reading just *AR*, else **the one**
  button of at most five words with *AR* in capitals in it (*AR View*, *Show in AR*). **Never pressed:** a link, or a button
  inside a link (it would leave the page); a button saying stop, exit, close or off; *Learn about AR*, *AR tutorial*, *AR
  glasses shop* and the like; a button that takes something away (*Remove AR*, *Cancel AR*, *Reset AR*, *Delete AR
  model*, *Hide*, *Share*, *Download* ...); a bare *AR* that switches the page to Arabic (one with *EN*, *DE* beside it, or in
  a language menu); anything inside an embedded frame (the line then names the frame's address: open that address itself). If two
  buttons both say AR, or wwiznet's says something else, type its words in **Press (button text)** on the first headset and
  check it there before the others. A button that leaves the page when pressed is said (*the press left the page*).
- **Enter AR** presses the AR button on the page a headset already shows (someone opened it by hand, or AR was left).
- A press needs the button's centre free: a cookie banner or a box over it means nothing is pressed, and the line names
  what covers it (close it on the headset, or **Screenshot** first).
- Under a row's **More**: **Reload** reloads the page; **Reopen** closes Quest Browser and opens the page again as it was
  (in AR if it is in AR now, in 2D if not, the bench page if it showed the bench page; the question says which; 10 to 30 s;
  for a stuck browser).
- **Screenshot** shows what it sees under the table (it may show the room and people; **Clear** removes it, and it is gone
  when the console stops); **Mirror** opens a window with that headset's view (it costs the headset some frame time
  and shows what the wearer sees: keep the window to the team, close it when done; a headset whose screen reads as one
  picture is shown whole, and a black window, half a picture or a wrong tilt is fixed by closing it and running
  `fleet mirror <name> --eye both`).
- **From a terminal instead:** `fleet open <address> all --ar` (it asks first; `--yes` in a script), `fleet open <address>
  q3a --ar` for one, `--press 'Mixed reality view'` to name the button (quotes: above). Several go one after another, 2 s
  apart.
- **This app from the laptop comes up with bench mode off**, also on a bench headset whose bench mode was kept (the address
  gets `#bench=off`, the kept switch is forgotten, so a reload keeps it off), and *Enter AR* is pressed. **Bench page**
  puts bench mode back on, and so does an **Open** of an address that says `bench=on` (or `bench=1`, or a bare `bench`):
  it is the bench page, opened without a hold (leave **Press** empty for it).
- **Reopen** in AR presses the same button again when the last Open named one with **Press**, and goes back into the room the
  last Open asked for (the question says *into room KTV*).
- **Into a room** (this app only): the Open bar's **Room** box and its tick, or `--room KTV [--defaults]` from a terminal
  (part 2, step 5). `--defaults` is not `--fresh` (which closes Quest Browser first).
- An open in AR keeps the headset awake when it is put down (the proximity override), said once at the end of each open
  (*The proximity override is held on ...*): `fleet prox off all` at the end of the day gives it back (section 6).
- Opened from the laptop, a headset is **held**: the bench helpers leave it alone, until **Bench page** (under a row's
  **More**, or the bar's) or `fleet open --bench <name>` gives it back to the bench after the event. An open that failed
  before anything was opened puts the hold back as it was; a hold never runs out by itself (`fleet list` says since
  when). While held, the headset overview says *switched off from the
  overview*: do not press its **Bench mode on** while wwiznet or the app is on show.
- The first AR on a site asks the wearer once (*Allow ... to use AR?*): walk round each headset the day before on both sites
  so nobody meets that question on the day.

**5. A stuck headset.**

| Symptom | Try |
| --- | --- |
| *NOT REACHED* in red | Asleep, off or off the Wi-Fi (the line under it says which adb saw): put it on. Restarted: cable, `fleet setup`, Enter. |
| *AR* stays *none* after Open | The page's AR button was not found, something covers it (the line says what), or the wearer has a question open (the red line: *nothing answered in 8 s ... asking a question on the headset*: answer it there once, then **Enter AR**): **Screenshot**, then **Enter AR** (or **Press** with the button's words). A site that offers only VR says *in VR, not AR*. *Enter AR is under the bench bar*: the page is in bench mode: **Open** this app again (it comes up with bench mode off). |
| *NOT in KTV* under *Shared room* | *no such room*: start the room on one device first (or check the three letters), then **Open** again with the Room box; *waits for the relay's password*: give it from the laptop (`fleet password <name>`, or the row's **More**, **Relay password**) or enter it on the headset once (its box may cover Enter AR); *in ABC*: it was in another room: **Open** again. |
| *runs a bench job: not opened* | The bench is measuring on it (a job from the cloud or its own plan): wait a few minutes, or use another headset; the console never stops a running job. |
| *AR* gone after **Reload** | A reload ends AR: **Enter AR** again. |
| *in AR, but hidden* | The headset thinks nobody wears it: `fleet prox on <name>` (it then never sleeps unworn; `fleet prox off` at the end of the day). |
| The page did not load | *a certificate this headset has not accepted yet*: put it on once, Advanced, Proceed. Else the address or the Wi-Fi. |
| Something odd on one headset | **Mirror** it, or **Screenshot**; **Reopen** as a last step. |

`fleet list`, `fleet shot`, `fleet lu` and `fleet realign <name>` still work as before: a table, a contact sheet of every
headset's view (`index.html`; the pictures may show the room: delete the folder after the event), each line-up, and
**Re-align at once, without asking the wearer** (only for a headset nobody wears, or after telling its wearer).

### At the venue: what came up on 11 December 2026

Found while the owner set the headsets up at the venue with `mac-setup.sh`; the answers given then, most of them untried
here (said where).

- **A wrong Wi-Fi name in the passwords file.** Fix the line in `~/fleet-passwords.txt` (`nano ~/fleet-passwords.txt`,
  `wifi:` the network's name, `wifi-password:` its password); every tool reads the file when it runs. A headset set up
  with the wrong name: on the cable, `fleet setup` again (Enter keeps its name); the wrong network stays saved there,
  harmless.
- **`fleet` not found** in a Terminal window opened before `mac-setup.sh` ran (the shortcut and the paths to Node and
  adb load only in new windows): open a new window, or paste first
  `eval "$(/opt/homebrew/bin/brew shellenv)"; export PATH="$(brew --prefix node@22)/bin:$PATH"; alias fleet='node ~/Documents/GitHub/airportnetworks/tools/bench/adb/adb.mjs fleet'; cd ~/Documents/GitHub/airportnetworks`
  (an Intel Mac: `/usr/local/bin/brew`).
- **Physical space features cannot be set over adb.** Meta gives neither adb nor device management that switch (ManageXR's
  help: only by hand, in the headset: Settings, System, Developer, Custom Settings). Our own findings say keep it on for
  shared rooms (`docs/quest-shared-space-findings.md`, finding 8: off, two Quest 3s under one id were 2.6 m apart, and
  spatial anchors may go too). If it must go off for the boundary, try two headsets first: one room, calibrate on the tape,
  take them off and on, check they still agree.
- **A headset that asks for a work or school account** (an 8-character code, not the app's short pairing code), and
  falls back into that setup after pairing with the app: it was registered to an organisation (Meta Horizon managed
  services, often a business or education purchase). A factory reset does not free it; only that organisation's admin
  can (Meta's Device Manager: Managed devices, the headset's More options, Release device; the serial number is on the
  box), and it leaves at its next Wi-Fi connection. Until then leave it out of the fleet: a managed headset may also have
  USB debugging switched off by its organisation. Several Quest 3S were left out for this on 11 December.
- **Setup loops at *Continue setup in the app*.** In this order: the Meta Horizon app updated, signed in to the same
  account, Bluetooth and location on, the half-paired headset removed under Devices, the app closed and opened; the
  headset and the phone on a phone hotspot for the setup (a router that keeps devices apart or filters can stall it);
  another phone; a factory reset (boot menu: Power and Volume down while off). An organisation's headset loops for good
  (above).
- **System versions differ.** The owner found that the first pairing fails while the system versions differ (11
  December 2026). Over Wi-Fi each headset updates during its setup (the venue's line is the limit: a fast phone hotspot
  may beat it). Sideloading, untried here: Meta publishes no update files; archives hold mostly incremental ones (each
  from one exact version to the next) and sometimes a full one (one version in its name, several GB, any older version of
  that model); Quest 3 and 3S files differ; no going back. Boot menu, *Sideload update*, then `adb sideload <file>.zip`;
  the recovery refuses a file Meta did not sign (*signature verification failed*: stop). Battery over half, the cable in
  until it reboots.
- **The same Quest Browser on every headset**, copied from the one with the newest (untried here): the versions with
  `adb -s <serial> shell dumpsys package com.oculus.browser | grep -m1 versionName` (or `fleet ready`'s Quest Browser
  column); its files with `adb -s <src> shell pm path com.oculus.browser`, each line's path `adb -s <src> pull`ed into one
  folder; then `adb -s <dst> install-multiple -r <folder>/*.apk` on each older one. *INSTALL_FAILED_OLDER_SDK*: that
  headset's system is too old for it, update the system first.
- **What occlusion hides** (the owner's question): in AR, the scenes, cards in 3D (a story's panel with Sharp text off,
  station cards, name tags) and the circles' rings and icons. Never what is drawn over everything (the menu, notices,
  subtitles, labels set on top, the loading card, the calibration crosses), a story panel with **Sharp text** on (a layer
  of the headset's own: Sharp text off and the panel hides like the rest), or the Stories screen's cards (no occlusion
  there). `docs/agents/shell.md`, "Real-world occlusion: bias, what it hides, tests".

## 6. After the event

- [ ] Headsets: **Exit**. Laptop: `Ctrl+C` in the relay window (it tells every device first).
- [ ] Headsets opened in AR from the laptop: the console's **End of day** (beside **Pause reading**; it asks first, with its
  two lists) gives the proximity override back on every headset but yours (yours too if the laptop opened something on it),
  so they sleep when put down again, and sends the bench headsets the laptop took from their bench page back to it; its last
  line says what is left by hand (the passwords file to delete, a headset that failed, **Exit** in a worn headset, stopping
  the console). By hand instead: `fleet prox off all` (the owner's headset by name if it was opened too), then **Bench
  page** on the bench headsets (the console's bar, or `fleet open --bench q3x q2s q2c`).
- [ ] Delete the passwords file (Mac, Linux: `rm ~/fleet-passwords.txt`; Windows: delete `fleet-passwords.txt` in your
  user folder) and change those passwords if a backup took it.
- [ ] Scenes kept in R2: push what was saved at the event back into the bucket (`node tools/studio/r2sync.mjs push
  ~/scenes --all`; section 4).
- [ ] Collect `relay/logs/` from the repository on the laptop: one file per headset, room and day
  (`<day>-<room>-<name>-<id>.jsonl`), written while the relay runs with `--lan`. Add a note: date, room code, headsets
  and their Quest Browser versions, and what you did when ("14:05 Ada's headset in standby for 10 minutes").
- [ ] Send them: **TO FILL (owner):** who receives the logs, and how.
- [ ] Privacy: they hold the names people used (headsets pick names such as Ada, pages take typed ones), room codes,
  positions and the page address. Never put them in a public repository: `relay/logs/` is git-ignored, and
  relay/README.md's advice to push them as a branch does not apply while the repository is public. Where they are kept:
  [data-and-permissions.md](data-and-permissions.md).

## 7. Still untested on headsets

Two Quest 3s were tried in one room several times: see [quest-shared-space-findings.md](quest-shared-space-findings.md)
and docs/agents/shared-rooms.md, "Standby with the shared space in use". Not yet confirmed on a device:

- lining up again after standby, and after a night;
- whether **Re-align** (or asking again by itself 15 s after waking) joins the others' shared space;
- whether a headset that left AR and came back is told *Not in the others' shared space*;
- saved anchors found again after a restart (the calibration's, and **Anchor**'s kiosk place);
- what a recentre (long press on the Meta button) does to the room;
- moving and resizing scenes with the grips at a station (comfort, and how it looks to others); since v270 the sticks while a grip carries a story's scene or panel (size, tilt, push away, spin, the trigger's swap, the spin kept with Free moving off and seen by the others), which only a person in a headset can judge;
- subtitles (**Subtitles: on** in the menu, each headset's own over the room's default since v215): how they read and how they follow the head;
- the limited menu (v214): how it reads to a visitor, how the 2-second hold of both sticks feels on real controllers,
  and whether taking the headset off locks it again on a Quest;
- the stations' icons (each story's miniature over its ring): whether they tell the circles apart from across a real
  room;
- follow a person: a laptop following a guide in a headset as they walk from circle to circle (how quickly it
  switches, and that it stays put between circles);
- camera mode on a real Android phone: the hit test on a tape cross and how closely the phone lines up with the
  headsets, a heavy story's frame rate on a phone, Chrome's DOM overlay (the bar, Set spot A, a double tap), and
  filming it with Android's screen recorder (picture and sound);
- the menu in a phone's AR session (not camera mode): the round button at the top right (where it sits beside Chrome's
  own AR controls, within the safe areas), its sheet's switches, taps on the scene still pointing and pressing, and
  The full menu in front of the phone, pressed by tapping it;
- moving with the sticks in VR (v125: a stick clicked twice; the left stick moves, the right turns 30 degrees): comfort,
  the speed and the turn on a Quest, and the studio's two stick modes;
- the PC's Vive trackers (v126, step 13): the bridge with SteamVR on Windows, how steady the lining up by hand is, the
  pucks on real trackers, the lag to the headsets, the Index's own page in VR, props on trackers and a character worn
  by a performer in the studio;
- after the ten-headset test (29 October 2026, which went very well): staying in your story out of its circle (and
  its narration heard from there), **Lock circles** and **Lock this story** in use, and other people shown only at your
  circle (**People: everyone** to see them all);
- after the owner's notes of 30 October 2026 (v101): in a circle the other stations as their 3D models only, a ring
  appearing within 2 m of its spot (whether 2 m feels right), a card on pointing at a model (how it reads, the 2 s
  fade); **Recenter** at a station (on the story panel and beside Exit in the menu: the scene and panel back where the
  story starts them, for everyone at that circle, refused while the story is locked); joining a room by its code from
  the menu (**Join with a code**, or **Another room** in a room: the keypad);
- panels per station (**Panels: controls only** or **hidden** in the menu or the Shared dialog): whether a circle
  reads better with only the play bar (with subtitles on) or none, and that everyone at that circle gets it;
- sound zones: each station's narration heard from where it stands;
- the studio (section 4): a scene's size and placement in AR and VR, carrying, sizing and stretching things with the
  grips, the VR stick walk, objects on the real floor in AR, the trigger cubes as people walk (and the pictures they
  change on models: the switch, and a Quest's memory with many 2,048 px pictures), the scene's sounds through
  the headset (streamed long ones too), the frame rate with a big scan (the 397,066-triangle atelier), **Studio here**
  and standing in its circle, the scene on the room's spots (v125: whether it stands where it should in a real room, and
  holds still while its circle is moved), and a visitor's headset with `&visit`;
- the room setup guide and its startup flow (v107, v109): whether it opens at the right moments (as every headset
  enters a room, at Check when it is lined up by the spots already; after a red check; not lined up 20 s in), whether it
  feels light for a headset already lined up (Check at A, the trigger, done), how its pages read, how accurately a
  controller's tip finds a tape cross on the floor (Check at A on a headset that is lined up: a few cm?), the floor
  spots (v122: is the room's floor on the real floor in every headset, also one whose own floor is off? The headsets'
  logs say `floor spots` with the touch heights, which measure the 2 cm the tip is taken to be over the floor), and
  **Touch the spot** on real headsets: how near two tips held on the same spot come out when the headsets do line up
  (the green limit is 10 cm), and the laptop's list during a setup;
- comfort and frame rate with other people drawn;
- whether the link to the relay keeps running inside a headset session;
- rooms on this network on real networks: the STUN server's address on a home router, a mobile hotspot, eduroam or a
  conference Wi-Fi (devices behind one address should see each other's rooms; IPv6-only networks and VPNs untried), a
  relay behind Coolify with `--proxy` and `--public` (relay/README.md, "Public hosting on Coolify": its last paragraph
  lists what only a deployment can show), a headset rejoining by itself after a restart or the next morning (and its
  calibration found by its anchors), a headset that ends up hosting handing over to the first laptop page;
- peer to peer: rooms with headsets and phones (so far two laptops: they found each other on a local network with the
  test page `p2p/` and were in one peer-to-peer room, the owner, 29 October 2026), links that keep running inside VR and
  AR, a host change at an event, a headset host handing over to a laptop, and how long PeerJS's public server keeps the
  id of a headset that went to sleep (tested otherwise only between pages on one machine).

**If there is time, a test round for the logs**, on fresh headsets (**TO FILL (owner):** new or reset headsets, or only
their site data cleared). Note the time and headset for every step.

| Step | Note down |
| --- | --- |
| AR on one headset, the other ten seconds later, no tape | each panel's *Shared space ...* line; do both point at one spot? |
| **Calibrate** both on the tape | *The shared space puts ...'s marks ... cm, ...° from yours* |
| One headset in standby 5 minutes | still lined up? which notices? |
| **Re-align** on a headset that is off | back in place? |
| Leave AR and enter again on one (on purpose) | *Not in the others' shared space*? |
| Restart Quest Browser, enter AR | *Lined up from the room's spots, found again*? crosses on the spots? **Check at A** green? |
| A recentre (long press on the Meta button) | room still on the tape? |
| Next morning, same headsets and address | lined up? crosses on the tape? |

## 8. Room and depth test (one Quest 3)

Before the app hides virtual things behind real hands, people, walls and furniture, this test page finds out what a
Quest 3 gives a web page and how much it costs. One headset, about ten minutes. The page has been checked only in a
desktop browser with a pretend headset: this is its first real try.

- [ ] Before: the room scanned (Settings, Physical space, Space setup) and Quest Browser up to date.
- [ ] In Quest Browser open `<site>/room-test/` (the app's address with `room-test/` after it, for example
  `https://<the app's site>/room-test/`, or the relay's `https://<address>:8787/room-test/`).
- [ ] Press **Enter AR** and allow what it asks. A panel 0.9 m in front of you shows what came back; point at its buttons
  (controller or hand) and pull the trigger or pinch. **Bring here** puts it and the test things in front of you again.
- [ ] Press **Mode** to go through the five modes, and stay at least 5 seconds in each (its frame time and the GPU's time are measured):
  **Depth picture** (colours over the room: near warm, far cool), **Occlusion** (hold a hand in front of the pillars, the
  ball and the purple panel, and let someone walk in front: they should hide them), **Room** (the room scan's parts with
  their names), **Room hides** (walk so a wall, table or sofa stands between you and the test things: they should hide
  behind it), **Nothing**.
- [ ] Take a photo in the headset (Meta button, then the trigger) of **Occlusion** and of **Room hides** with a hand in
  front of the test things.
- [ ] If a hand hides things in the wrong place (beside it, or upside down), press **Depth as** and try each reading;
  note which one looked right. **Draw with** switches between the 3D engine and plain WebGL: note whether both work.
- [ ] If the panel offers **Set up the room** (no room scan came within 5 s), press it and follow the headset.
- [ ] Press **Save report**, then **Exit**. (The report is also kept every few seconds, so if the headset is taken off
  or the browser closes, the page still has it when you open it again.) On the page, press **Copy** and paste the report into the chat, or
  **Download** it and send the file; served by the laptop relay, **Send to the relay** keeps it in `relay/logs/`.
- [ ] If there is time, **Try VR too** (it records whether depth works in VR as well; if the headset leaves VR at once,
  say so: that is an answer too).

