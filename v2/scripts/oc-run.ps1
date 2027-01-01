# oc-run.ps1 — Run an opencode task against UdyamVedaNewSite,
# cycling through free models until one succeeds.
#
# Usage:
#   .\scripts\oc-run.ps1 -Prompt "your task here"
#   .\scripts\oc-run.ps1 -File path\to\prompt.md -Prompt "do what the file says"
#   .\scripts\oc-run.ps1 -Session ses_abc123 -File prompt.md -Prompt "continue"
#
param(
  [string]$Prompt = "Implement the plan in the attached file.",
  [string]$File = "",
  [string]$Session = ""
)

$dir = "C:\git_projects\UdyamVedaNewSite"

# Genuinely free opencode/* models — no subscription needed
$models = @(
  "opencode/deepseek-v4.1-flash-free",
  "opencode/flint-v1.1-free",
  "opencode/hy4-flash-free",
  "opencode/iceman-free",
  "opencode/mimo-v2.6-flash-free",
  "opencode/nemotron-3.5-lightning-free",
  "opencode/subq-savant-1.4-free",
  "opencode/tidepool-alpha-free",
  "opencode/muse-ember-1.1-free",
  "opencode/big-pickle"
)

foreach ($model in $models) {
  Write-Host ""
  Write-Host ">> Trying: $model" -ForegroundColor Cyan

  $cmdArgs = @("run", "--model", $model, "--dir", $dir, "--auto")

  if ($Session -ne "") { $cmdArgs += @("--session", $Session) }
  if ($File -ne "")    { $cmdArgs += @("--file", $File) }
  $cmdArgs += @("--", $Prompt)

  & opencode @cmdArgs
  $code = $LASTEXITCODE

  if ($code -eq 0) {
    Write-Host ""
    Write-Host "Completed with $model" -ForegroundColor Green
    exit 0
  }

  Write-Host "  $model failed (exit $code) — trying next..." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "All free models exhausted. Try again later or run: opencode models" -ForegroundColor Red
exit 1
