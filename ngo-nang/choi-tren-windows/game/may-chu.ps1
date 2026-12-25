# May chu nho chi chay tren may nay (localhost), chi dua ra dung mot tep: index.html
param([switch]$KhongMoTrinhDuyet)
$ErrorActionPreference = 'Stop'
$tep = Join-Path $PSScriptRoot 'index.html'
$noiDung = [System.IO.File]::ReadAllBytes($tep)
$cong = 0; $may = $null
foreach ($p in 5190..5199) {
  $url = "http://localhost:$p/"
  try { $may = New-Object System.Net.HttpListener; $may.Prefixes.Add($url); $may.Start(); $cong = $p; break }
  catch {
    $may = $null
    try { $r = Invoke-WebRequest -UseBasicParsing -TimeoutSec 2 -Uri ($url + 'ping'); if ($r.Content -eq 'ngo-nang') { $cong = $p; break } } catch { }
  }
}
if ($cong -eq 0) { Write-Host 'Khong mo duoc game. Hay mo truc tiep tep game\index.html bang Chrome.'; Read-Host 'Nhan Enter de dong'; exit 1 }
$url = "http://localhost:$cong/"
if (-not $KhongMoTrinhDuyet) {
  $chrome = @("$env:ProgramFiles\Google\Chrome\Application\chrome.exe", "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe", "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
  if ($chrome) { Start-Process $chrome $url } else { try { Start-Process 'msedge' $url } catch { Start-Process $url } }
}
if ($null -eq $may) { exit 0 }
Write-Host ''
Write-Host "  NGO NANG dang chay tai $url"
Write-Host '  Giu cua so nay mo trong luc choi. Choi xong thi dong lai.'
while ($may.IsListening) {
  try {
    $c = $may.GetContext(); $tl = $c.Response; $duong = $c.Request.Url.AbsolutePath
    if ($duong -eq '/ping') { $b = [System.Text.Encoding]::ASCII.GetBytes('ngo-nang'); $tl.ContentType = 'text/plain' }
    elseif ($duong -eq '/' -or $duong -eq '/index.html') { $b = $noiDung; $tl.ContentType = 'text/html; charset=utf-8'; $tl.Headers.Add('Cache-Control', 'no-cache') }
    else { $b = New-Object byte[] 0; $tl.StatusCode = 404 }
    $tl.ContentLength64 = $b.Length; $tl.OutputStream.Write($b, 0, $b.Length); $tl.Close()
  } catch { }
}
