$ErrorActionPreference = 'Continue'
Write-Host 'THOMMIC TECH TT-BMS release preflight' -ForegroundColor Cyan
$node = Get-Command node -ErrorAction SilentlyContinue
$npm = Get-Command npm -ErrorAction SilentlyContinue
$psql = Get-Command psql -ErrorAction SilentlyContinue
$pgDump = Get-Command pg_dump -ErrorAction SilentlyContinue
Write-Host "Node.js: $(if($node){(node --version)}else{'MISSING'})"
Write-Host "npm: $(if($npm){(npm --version)}else{'MISSING'})"
Write-Host "psql: $(if($psql){'available'}else{'not found'})"
Write-Host "pg_dump: $(if($pgDump){'available'}else{'not found'})"
Write-Host ".env file: $(if(Test-Path '.env'){'present (values not displayed)'}else{'MISSING'})"
if (Test-Path '.env') {
  $content = Get-Content '.env' -Raw
  foreach ($key in @('DATABASE_URL','DB_HOST','DB_NAME','DB_USER','GEMINI_API_KEY','BREVO_API_KEY')) {
    $present = $content -match "(?m)^\s*$key\s*=\s*.+$"
    Write-Host "$key configured: $present"
  }
}
Write-Host 'No secret values are printed. This check does not connect to PostgreSQL or external providers.'
