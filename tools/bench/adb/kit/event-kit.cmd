@echo off
rem The event kit for Windows' cmd (tools/bench/SPEC.md 42.15): runs the PowerShell launcher, event-kit.ps1, from the main branch
rem (offline, the copy the kit keeps). Double-click it once downloaded, or run it in cmd. No administrator needed.
rem main moves only when the owner says; to try a change to the kit before then: tools/bench/SPEC.md 42.15, "Trying a change to the kit".
powershell -NoProfile -ExecutionPolicy Bypass -Command "[Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor 3072; $s = $null; try { $s = Invoke-RestMethod -UseBasicParsing 'https://raw.githubusercontent.com/unfriend/airportnetworks/main/tools/bench/adb/kit/event-kit.ps1' } catch { Write-Host ('The launcher could not be downloaded: ' + $_.Exception.Message) }; $k = Join-Path $env:LOCALAPPDATA 'networks-event-kit\app\tools\bench\adb\kit\event-kit.ps1'; if ($s) { Invoke-Expression $s } elseif (Test-Path $k) { Write-Host 'The copy the kit keeps runs instead.'; & $k }"
pause
