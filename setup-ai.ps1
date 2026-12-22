$ErrorActionPreference = 'Stop'
$target = Join-Path $PSScriptRoot '.env'
if ((Test-Path -LiteralPath $target) -and (Select-String -LiteralPath $target -Pattern '^\s*GEMINI_API_KEY\s*=' -Quiet)) {
 Write-Host 'File .env already exists. Edit GEMINI_API_KEY in that file to change the key.'
 exit 1
}
$secret = Read-Host 'Paste Google Gemini API key (hidden)' -AsSecureString
try {
 $value = [System.Net.NetworkCredential]::new('', $secret).Password.Trim()
 if ($value -notmatch '^[a-zA-Z0-9_./+=-]{16,512}$') {throw 'Invalid key format.'}
 $file = [IO.File]::Open($target, 'Append', 'Write', 'None')
 try {
  $bytes = [Text.Encoding]::ASCII.GetBytes("`r`nGEMINI_API_KEY=$value`r`n")
  $file.Write($bytes,0,$bytes.Length)
 } finally {$file.Dispose()}
 Write-Host 'Saved to local .env. Refresh Lingo to check configuration.'
} finally {
 $secret.Dispose()
 $value = $null
 if ($bytes) {[Array]::Clear($bytes,0,$bytes.Length)}
}
