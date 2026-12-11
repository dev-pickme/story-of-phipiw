$ErrorActionPreference = 'Stop'

$node = Get-Command node -ErrorAction Stop
$serverScript = Join-Path $PSScriptRoot 'tools\local-server.mjs'
if (-not (Test-Path -LiteralPath $serverScript)) {
  throw "Server lokal tidak ditemukan: $serverScript"
}

Start-Process -FilePath $node.Source `
  -ArgumentList ('"' + $serverScript + '"') `
  -WorkingDirectory $PSScriptRoot `
  -WindowStyle Hidden

Write-Host 'Server lokal dimulai.'
Write-Host 'Buka http://127.0.0.1:4173 di browser ChatGPT.'
Write-Host 'Untuk menghentikannya, tutup proses node yang menjalankan tools/local-server.mjs.'
