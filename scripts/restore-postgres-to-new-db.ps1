[CmdletBinding()]
param(
  [Parameter(Mandatory=$true)][string]$BackupFile,
  [string]$HostName = 'localhost',
  [int]$Port = 5432,
  [string]$Username = 'postgres',
  [string]$TargetDatabase = 'thommic_tech_restore_test'
)
$ErrorActionPreference = 'Stop'
$createdb = Get-Command createdb -ErrorAction SilentlyContinue
$pgRestore = Get-Command pg_restore -ErrorAction SilentlyContinue
if (-not $createdb -or -not $pgRestore) { throw 'createdb and pg_restore are required. Install PostgreSQL command-line tools and add them to PATH.' }
if (-not (Test-Path -LiteralPath $BackupFile -PathType Leaf)) { throw "Backup file not found: $BackupFile" }
$resolved = (Resolve-Path -LiteralPath $BackupFile).Path
$secure = Read-Host "PostgreSQL password for $Username" -AsSecureString
$bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
try {
  $env:PGPASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr)
  & $createdb --host $HostName --port $Port --username $Username --maintenance-db postgres --template template0 $TargetDatabase
  if ($LASTEXITCODE -ne 0) { throw "Could not create $TargetDatabase. It may already exist; choose a new target database name. No existing database was overwritten." }
  & $pgRestore --host $HostName --port $Port --username $Username --dbname $TargetDatabase --no-owner --no-acl --exit-on-error $resolved
  if ($LASTEXITCODE -ne 0) { throw "Restore failed. The new test database '$TargetDatabase' may be incomplete; do not use it as production." }
} finally {
  Remove-Item Env:PGPASSWORD -ErrorAction SilentlyContinue
  [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
}
"Restore completed into NEW database: $TargetDatabase"
"Verify application records and workflows against this test database before relying on the backup. The source database was not modified."
