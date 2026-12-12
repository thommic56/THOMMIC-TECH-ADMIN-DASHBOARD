[CmdletBinding()]
param(
  [string]$HostName = 'localhost',
  [int]$Port = 5432,
  [string]$Database = 'thommic_tech',
  [string]$Username = 'postgres',
  [string]$OutputDirectory = '.\\backups'
)
$ErrorActionPreference = 'Stop'
$pgDump = Get-Command pg_dump -ErrorAction SilentlyContinue
if (-not $pgDump) { throw 'pg_dump was not found. Install PostgreSQL command-line tools or add the PostgreSQL bin folder to PATH.' }
New-Item -ItemType Directory -Force -Path $OutputDirectory | Out-Null
$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$file = Join-Path $OutputDirectory "$Database-$stamp.dump"
$secure = Read-Host "PostgreSQL password for $Username" -AsSecureString
$bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
try {
  $env:PGPASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr)
  & $pgDump.Source --host $HostName --port $Port --username $Username --dbname $Database --format=custom --no-owner --no-acl --file $file
  if ($LASTEXITCODE -ne 0) { throw "pg_dump failed with exit code $LASTEXITCODE" }
} finally {
  Remove-Item Env:PGPASSWORD -ErrorAction SilentlyContinue
  [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
}
$hash = (Get-FileHash -Algorithm SHA256 -Path $file).Hash
"Backup created: $((Resolve-Path $file).Path)"
"SHA256: $hash"
"Keep this file in secure storage separate from the application server. A backup is not verified until restored and checked."
