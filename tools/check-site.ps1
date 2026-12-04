# Site health check for BizAutomate
# Verifies: internal links, HTML well-formedness, required files, header config.

$ErrorActionPreference = "Stop"
$root = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$failures = [System.Collections.Generic.List[string]]::new()

# 1. Required files
$required = @(
  "index.html", "about.html", "privacy.html", "404.html",
  "robots.txt", "sitemap.xml", "security.txt",
  ".htaccess", "_headers",
  "css/style.css", "js/main.js", "js/config.js", "assets/favicon.svg"
)
foreach ($f in $required) {
  if (-not (Test-Path (Join-Path $root $f))) {
    $failures.Add("MISSING required file: $f")
  }
}

# 2. Collect all HTML files
$htmlFiles = Get-ChildItem -Path $root -Filter *.html -Recurse

# 3. Link check: every local href/src resolves
foreach ($file in $htmlFiles) {
  $content = Get-Content $file.FullName -Raw
  $baseDir = $file.DirectoryName

  # hrefs and srcs
  $matches = [regex]::Matches($content, '(?:href|src)="([^"]+)"')
  foreach ($m in $matches) {
    $target = $m.Groups[1].Value
    if ($target -match '^(https?:|mailto:|tel:|data:|#|javascript:)') { continue }
    $clean = ($target -replace '#.*$', '') -replace '\?.*$', ''
    if ([string]::IsNullOrWhiteSpace($clean)) { continue }
    # strip leading ./ and /
    $clean = $clean -replace '^\./', '' -replace '^/', ''
    $resolved = Join-Path $baseDir ($clean -replace '/', '\')
    if (-not (Test-Path $resolved)) {
      $failures.Add("BROKEN LINK $($file.Name) -> $target")
    }
  }
}

# 4. Basic HTML well-formedness (matching open/close on key tags)
foreach ($file in $htmlFiles) {
  $content = Get-Content $file.FullName -Raw
  foreach ($tag in @("html","head","body","main","article","section","form","footer","header")) {
    $open = ([regex]::Matches($content, "<$tag(\s|>)")).Count
    $close = ([regex]::Matches($content, "</$tag>")).Count
    if ($open -ne $close) {
      $failures.Add("TAG MISMATCH $($file.Name): <$tag> open=$open close=$close")
    }
  }
}

# 5. Security header sanity (CSP present, no unsafe-inline in script-src)
foreach ($f in @(".htaccess","_headers")) {
  $path = Join-Path $root $f
  if (-not (Test-Path $path)) { continue }
  $content = Get-Content $path -Raw
  if ($content -notmatch 'Content-Security-Policy') {
    $failures.Add("MISSING CSP in $f")
  }
  if ($content -match 'script-src[^;]*unsafe-inline') {
    $failures.Add("UNSAFE inline script allowed in $f")
  }
}

if ($failures.Count -eq 0) {
  Write-Host "PASS: all checks passed ($($htmlFiles.Count) HTML pages checked)." -ForegroundColor Green
  exit 0
} else {
  Write-Host "FAIL: $($failures.Count) issue(s) found." -ForegroundColor Red
  foreach ($f in $failures) { Write-Host " - $f" -ForegroundColor Yellow }
  exit 1
}
