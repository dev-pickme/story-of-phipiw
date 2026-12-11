$ErrorActionPreference = 'Stop'

if (-not (Get-Command gh -ErrorAction SilentlyContinue)) {
  throw 'GitHub CLI (gh) belum terpasang. Instal GitHub CLI lalu jalankan gh auth login.'
}

gh auth status
if ($LASTEXITCODE -ne 0) {
  throw 'GitHub CLI belum terautentikasi. Jalankan gh auth login, lalu ulangi script ini.'
}

$remote = 'https://github.com/dev-pickme/story-of-phipiw.git'
$existingRemote = git remote get-url origin 2>$null
if ($LASTEXITCODE -eq 0 -and $existingRemote -ne $remote) {
  throw "Remote origin sudah menunjuk ke $existingRemote; tidak diubah otomatis."
}

if ($LASTEXITCODE -ne 0) {
  gh repo create dev-pickme/story-of-phipiw --private --source $PSScriptRoot --remote origin
  if ($LASTEXITCODE -ne 0) { throw 'Pembuatan repository GitHub gagal.' }
}

git push -u origin main
if ($LASTEXITCODE -ne 0) { throw 'Push branch main gagal.' }
git push -u origin codex/github-vercel-setup
if ($LASTEXITCODE -ne 0) { throw 'Push branch setup gagal.' }

Write-Host 'Repository privat siap: https://github.com/dev-pickme/story-of-phipiw'
