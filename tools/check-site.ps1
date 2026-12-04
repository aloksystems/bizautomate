# Site health check for BizAutomate
# Verifies: internal links, HTML well-formedness, required files, header config.

$ErrorActionPreference = "Stop"
$root = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$failures = [System.Collections.Generic.List[string]]::new()

# 1. Required files
$required = @(
  "index.html", "about.html", "privacy.html", "terms.html", "404.html",
  "robots.txt", "sitemap.xml", "security.txt",
  ".htaccess", "_headers",
  "css/style.css", "js/main.js", "js/config.js", "js/ads.js",
  "js/consent.js", "js/analytics.js", "assets/favicon.svg", "assets/og-image.png"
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

# 6. Ad unit presence and page-wide loader references
# Popunder + Social Bar live in js/ads.js; display units live in HTML.
$adCode = Get-Content (Join-Path $root "index.html") -Raw
$adCode += (Get-ChildItem (Join-Path $root "posts") -Filter *.html | ForEach-Object { Get-Content $_.FullName -Raw }) -join "`n"
$adCode += Get-Content (Join-Path $root "js\ads.js") -Raw
$adUnits = @(
  "5f19f3f76814206508a66e630d26488d",
  "8dc0445730b2566d865f94a6fad9fc99",
  "5913d5262d78db6d872510ee6790d220",
  "b1dc77d6963aac5fd8692a72ac69adb5",
  "81d21ed8d28034cea57d79d77a6c234c",
  "40ffe38215a09bc3c17e98bed142bdc1",
  "03d9d34ede65d1830d2ece5dd24a6421",
  "c73bce205f5fecbe9451a5e2cdf451c3",
  "7a408507f6aa2066ce6a92977781c054",
  "9856521bd7f951b66948e89dabb4ba4e"
)
foreach ($unit in $adUnits) {
  if ($adCode -notmatch [regex]::Escape($unit)) {
    $failures.Add("MISSING Adsterra unit: $unit")
  }
}
foreach ($file in @("index.html") + (Get-ChildItem (Join-Path $root "posts") -Filter *.html | ForEach-Object { "posts\" + $_.Name })) {
  $content = Get-Content (Join-Path $root $file) -Raw
  if ($content -notmatch 'js/ads\.js|../js/ads\.js') {
    $failures.Add("MISSING site-wide ad loader reference: $file")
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
