# The event kit's launcher for Windows (tools/bench/SPEC.md 42.15; docs/event-runbook.md, "The launcher"). One line, pasted into
# PowerShell (Start menu, PowerShell), the first time and whenever the shortcut is not there:
#
#   [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor 3072; irm -UseBasicParsing https://raw.githubusercontent.com/unfriend/airportnetworks/main/tools/bench/adb/kit/event-kit.ps1 | iex
#
# In cmd: event-kit.cmd beside this file (double-click it once downloaded), or the line it holds. The first part of the line
# turns on TLS 1.2 for Windows PowerShell 5.1 on an older Windows 10 (GitHub refuses anything older); irm ... | iex runs the
# script as text, so no execution policy stands in the way and nothing needs an administrator.
# Into one folder of yours (%LOCALAPPDATA%\networks-event-kit; EVENT_KIT_HOME names another), no admin, no git, no profile
# touched:
#   1. the manifest (tools/bench/adb/kit/manifest.txt) from the main branch, at the one commit GitHub names for it now (so the
#      manifest, kit.mjs and every tool are of one push); offline, the kit as it was
#   2. Node (the manifest's version, the official Windows build for x64 or arm64 from nodejs.org), its SHA-256 checked against
#      nodejs.org's SHASUMS256.txt for that version; kept until the manifest names another
#   3. kit.mjs, which does the rest in Node (the same on every system): the tools, adb from Google, the passwords file (made
#      yours alone, opened in Notepad), Event console on the Desktop for later days, the cable setup while no headset is named,
#      and the console, opened in the default browser
# Run again (the Desktop shortcut does), it brings everything up to date. EVENT_KIT_BASE names another place for the files.
# main moves only when the owner says (the owner, 17 December 2026: "The main branch"); to try a change to the kit before then:
#   $env:EVENT_KIT_BASE = 'https://raw.githubusercontent.com/unfriend/airportnetworks/dev/'; [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor 3072; irm -UseBasicParsing https://raw.githubusercontent.com/unfriend/airportnetworks/dev/tools/bench/adb/kit/event-kit.ps1 | iex
# Plain ASCII on purpose (Windows PowerShell 5.1 reads a download without a charset as Latin-1), and no exit anywhere: run by
# iex, an exit would close the window.
& {
  $ErrorActionPreference = 'Stop'
  $ProgressPreference = 'SilentlyContinue'
  try { [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor 3072 } catch { }
  function Bold([string]$m) { Write-Host ''; Write-Host $m -ForegroundColor White }
  function Stop-Kit([string]$m) { Write-Host ''; Write-Host ('Stopped: ' + $m) -ForegroundColor Red }
  function Get-File([string]$url, [string]$to) { Invoke-WebRequest -UseBasicParsing -Uri $url -OutFile $to }

  $default = 'https://raw.githubusercontent.com/unfriend/airportnetworks/main/'
  $base = $default
  if ($env:EVENT_KIT_BASE) { $base = $env:EVENT_KIT_BASE }
  if (-not $base.EndsWith('/')) { $base = $base + '/' }
  if ($base -notmatch '^(https://|http://(127\.0\.0\.1|localhost)[:/])') { Stop-Kit 'EVENT_KIT_BASE is an https address.'; return }
  $arch = $null
  if ($env:PROCESSOR_ARCHITEW6432 -eq 'ARM64' -or $env:PROCESSOR_ARCHITECTURE -eq 'ARM64') { $arch = 'arm64' }
  elseif ([Environment]::Is64BitOperatingSystem) { $arch = 'x64' }
  if (-not $arch) { Stop-Kit 'a 32-bit Windows: Node 22 needs a 64-bit one.'; return }
  if ($env:EVENT_KIT_HOME) { $kit = $env:EVENT_KIT_HOME }
  elseif ($env:LOCALAPPDATA) { $kit = Join-Path $env:LOCALAPPDATA 'networks-event-kit' }
  else { Stop-Kit 'LOCALAPPDATA is not set: this launcher is for Windows (on macOS and Linux, event-kit.sh).'; return }
  New-Item -ItemType Directory -Force -Path $kit | Out-Null

  Bold ('The event kit, into ' + $kit)
  # (one commit for the whole run: GitHub asked which commit the branch is at, then every file from that commit's raw files, never
  # a mix of two pushes as raw.githubusercontent.com's cache can serve; GitHub's API not reached, the branch's files as they come.
  # The branch: main, the default; dev when EVENT_KIT_BASE names dev's raw files, a trial pinned as main would be)
  $commit = $null; $from = $base; $br = $null
  if ($base -eq $default) { $br = 'main' } elseif ($base -eq ($default.Substring(0, $default.Length - 5) + 'dev/')) { $br = 'dev' }
  if ($br) {
    try {
      $c = (Invoke-WebRequest -UseBasicParsing -TimeoutSec 20 -Headers @{ Accept = 'application/vnd.github.sha' } -Uri ('https://api.github.com/repos/unfriend/airportnetworks/commits/' + $br)).Content
      if ($c -is [byte[]]) { $c = [Text.Encoding]::ASCII.GetString($c) }
      $c = ([string]$c).Trim()
      if ($c -cmatch '^[0-9a-f]{40}$') { $commit = $c; $from = $base.Substring(0, $base.Length - $br.Length - 1) + $c + '/'; Write-Host ('  The ' + $br + ' branch at ' + $c.Substring(0, 12) + '.') }
    } catch { }
  }
  $offline = $false
  $man = Join-Path $kit 'manifest.txt'
  try { Get-File ($from + 'tools/bench/adb/kit/manifest.txt') ($man + '.new'); Move-Item -Force ($man + '.new') $man }
  catch {
    Remove-Item -Force -ErrorAction SilentlyContinue ($man + '.new')
    # (GitHub's API answered but the manifest did not come: online, and the branch does not hold the kit, such as main before it moves)
    if ((Test-Path $man) -and $commit) { $offline = $true; Write-Host ('  The kit could not be fetched from the ' + $br + ' branch (it may not hold the kit yet): using the copy there was.') }
    elseif (Test-Path $man) { $offline = $true; Write-Host '  Offline: the kit as it was.' }
    elseif ($commit) { Stop-Kit ('the kit could not be fetched from the ' + $br + ' branch (it may not hold the kit yet).'); return }
    else { Stop-Kit ('the kit could not be downloaded from ' + $base + ' (' + $_.Exception.Message + '): is this computer online?'); return }
  }
  $nv = $null
  foreach ($l in (Get-Content $man)) { if ($l -match '^node\s+(\d+\.\d+\.\d+)\s*$') { $nv = $Matches[1]; break } }
  if (-not $nv) { Stop-Kit 'the manifest names no Node version.'; return }

  $nd = Join-Path $kit ('node-v' + $nv + '-win-' + $arch)
  $node = Join-Path $nd 'node.exe'
  if (-not (Test-Path $node)) {
    if ($offline) { Stop-Kit ('offline, and Node ' + $nv + ' is not here yet: connect this computer to the internet and run it again.'); return }
    Bold ('Node ' + $nv + ' (Windows, ' + $arch + ') from nodejs.org')
    $f = 'node-v' + $nv + '-win-' + $arch + '.zip'
    $dl = Join-Path $kit 'download'
    New-Item -ItemType Directory -Force -Path $dl | Out-Null
    try {
      Get-File ('https://nodejs.org/dist/v' + $nv + '/SHASUMS256.txt') (Join-Path $dl 'SHASUMS256.txt')
      Get-File ('https://nodejs.org/dist/v' + $nv + '/' + $f) (Join-Path $dl $f)
    } catch { Remove-Item -Recurse -Force $dl; Stop-Kit ('Node could not be downloaded from nodejs.org (' + $_.Exception.Message + '): is this computer online?'); return }
    $want = $null
    foreach ($l in (Get-Content (Join-Path $dl 'SHASUMS256.txt'))) { $p = $l -split '\s+'; if ($p.Count -ge 2 -and $p[1] -eq $f) { $want = $p[0].ToLower() } }
    $got = (Get-FileHash -Algorithm SHA256 -Path (Join-Path $dl $f)).Hash.ToLower()
    if (-not $want -or $want -ne $got) { Remove-Item -Recurse -Force $dl; Stop-Kit ($f + ' does not match the SHA-256 nodejs.org lists for it: not used.'); return }
    Write-Host ('  ' + $f + ': its SHA-256 as nodejs.org lists it.')
    # (EV kit review, finding 3: unpacked beside it, then the whole folder renamed into place, so a cut-short unpacking leaves no
    # node.exe that the next run would take as whole)
    $un = Join-Path $kit 'node-unpack'
    if (Test-Path $un) { Remove-Item -Recurse -Force $un }
    if (Test-Path $nd) { Remove-Item -Recurse -Force $nd }
    New-Item -ItemType Directory -Force -Path $un | Out-Null
    # (Windows' own tar.exe, since Windows 10 1803, unpacks the zip in seconds; Expand-Archive takes minutes for Node's files)
    $tar = $null
    if ($env:SystemRoot) { $tar = Join-Path $env:SystemRoot 'System32\tar.exe' }
    try {
      if ($tar -and (Test-Path $tar)) { & $tar -xf (Join-Path $dl $f) -C $un; if ($LASTEXITCODE -ne 0) { throw ('tar ended with ' + $LASTEXITCODE) } }
      else { Expand-Archive -Path (Join-Path $dl $f) -DestinationPath $un -Force }
      Move-Item -Path (Join-Path $un ('node-v' + $nv + '-win-' + $arch)) -Destination $nd
    } catch { Remove-Item -Recurse -Force $dl; Remove-Item -Recurse -Force -ErrorAction SilentlyContinue $un; Stop-Kit ('Node could not be unpacked (' + $_ + ').'); return }
    Remove-Item -Recurse -Force $dl
    Remove-Item -Recurse -Force -ErrorAction SilentlyContinue $un
    if (-not (Test-Path $node)) { Stop-Kit 'Node is not where it should be after unpacking.'; return }
    Get-ChildItem -Path $kit -Directory -Filter 'node-v*' | Where-Object { $_.FullName -ne $nd } | Remove-Item -Recurse -Force
  }

  $km = Join-Path $kit 'kit.mjs'
  if (-not $offline) {
    try { Get-File ($from + 'tools/bench/adb/kit/kit.mjs') ($km + '.new'); Move-Item -Force ($km + '.new') $km }
    catch { Remove-Item -Force -ErrorAction SilentlyContinue ($km + '.new'); $offline = $true }
  }
  if (-not (Test-Path $km)) { Stop-Kit 'the kit could not be downloaded: is this computer online?'; return }
  $a = @('--kit', $kit, '--base', $base, '--desktop', [Environment]::GetFolderPath('Desktop'))
  if ($commit) { $a += @('--commit', $commit) }
  if ($offline) { $a += '--offline' }
  # (a proxy named in HTTPS_PROXY: kit.mjs's downloads go through it too; the console it starts is given none of this)
  $proxy = [bool]($env:HTTPS_PROXY -or $env:https_proxy)
  if ($proxy) { $env:NODE_USE_ENV_PROXY = '1' }
  try { & $node --disable-warning=UNDICI-EHPA $km @a } finally { if ($proxy) { Remove-Item Env:NODE_USE_ENV_PROXY -ErrorAction SilentlyContinue } }
}
