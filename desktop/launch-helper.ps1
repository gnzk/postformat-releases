# PostFormat - lançador fixo do helper elevado.
# 1) A invocação não elevada apenas coleta os caminhos internos, codifica em
#    Base64 e pede elevação para uma segunda execução deste MESMO script.
# 2) A execução elevada inicia o helper Node sem shell, com as variáveis de
#    ambiente necessárias, e encerra. O helper continua como processo separado.
#
# Este script não recebe entrada do usuário/renderer. O token fica no arquivo
# de sessão, nunca na linha de comando.

param(
  [string]$HelperExe,
  [string]$HelperScript,
  [string]$SessionFile,
  [string]$EncodedLaunch
)

$ErrorActionPreference = 'Stop'

function Fail([int]$code) {
  exit $code
}

function Assert-LaunchPaths([string]$Exe, [string]$Script, [string]$Session) {
  if (-not [IO.Path]::IsPathRooted($Exe)) { Fail 4 }
  if (-not [IO.Path]::IsPathRooted($Script)) { Fail 4 }
  if (-not [IO.Path]::IsPathRooted($Session)) { Fail 4 }

  if ([IO.Path]::GetFileName($Exe) -notin @('PostFormat.exe', 'electron.exe')) { Fail 4 }
  if ([IO.Path]::GetFileName($Script) -ne 'helper.cjs') { Fail 4 }

  $sessionDirectory = [IO.Path]::GetDirectoryName($Session)
  if ([IO.Path]::GetFileName($sessionDirectory) -ne 'helper-sessions') { Fail 4 }
  if ([IO.Path]::GetFileName($Session) -notmatch '^session-[a-f0-9]{32}\.json$') { Fail 4 }
}

if ([string]::IsNullOrWhiteSpace($EncodedLaunch)) {
  if ([string]::IsNullOrWhiteSpace($HelperExe)) { Fail 3 }
  if ([string]::IsNullOrWhiteSpace($HelperScript)) { Fail 3 }
  if ([string]::IsNullOrWhiteSpace($SessionFile)) { Fail 3 }

  Assert-LaunchPaths $HelperExe $HelperScript $SessionFile

  if (-not (Test-Path -LiteralPath $HelperExe -PathType Leaf)) { Fail 3 }
  if (-not (Test-Path -LiteralPath $HelperScript -PathType Leaf)) { Fail 3 }
  if (-not (Test-Path -LiteralPath $SessionFile -PathType Leaf)) { Fail 3 }

  $payload = [ordered]@{
    helperExe = [System.IO.Path]::GetFullPath($HelperExe)
    helperScript = [System.IO.Path]::GetFullPath($HelperScript)
    sessionFile = [System.IO.Path]::GetFullPath($SessionFile)
  } | ConvertTo-Json -Compress

  $encoded = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($payload))

  # Escapa apenas o necessário para o parser do PowerShell elevado. Caminhos
  # do Windows não contêm aspas duplas.
  $escapedScriptPath = $PSCommandPath.Replace('`', '``').Replace('$', '`$')
  $quotedScriptPath = '"' + $escapedScriptPath + '"'
  $argumentString = '-NoProfile -NonInteractive -ExecutionPolicy Bypass -File ' +
    $quotedScriptPath + ' -EncodedLaunch ' + $encoded

  # Usa o MESMO executável PowerShell do diretório de instalação, não o PATH.
  $trustedPowerShell = Join-Path $PSHOME 'powershell.exe'

  try {
    Start-Process -FilePath $trustedPowerShell -ArgumentList $argumentString -Verb RunAs -WindowStyle Hidden | Out-Null
    exit 0
  } catch {
    # 5 = UAC cancelado ou falha ao elevar.
    Fail 5
  }
}

try {
  $decoded = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($EncodedLaunch))
  $launch = $decoded | ConvertFrom-Json

  $exe = [string]$launch.helperExe
  $script = [string]$launch.helperScript
  $session = [string]$launch.sessionFile

  Assert-LaunchPaths $exe $script $session

  if (-not (Test-Path -LiteralPath $exe -PathType Leaf)) { Fail 6 }
  if (-not (Test-Path -LiteralPath $script -PathType Leaf)) { Fail 6 }
  if (-not (Test-Path -LiteralPath $session -PathType Leaf)) { Fail 6 }

  $startInfo = New-Object System.Diagnostics.ProcessStartInfo
  $startInfo.FileName = $exe
  $startInfo.Arguments = '"' + $script.Replace('"', '') + '"'
  $startInfo.WorkingDirectory = [System.IO.Path]::GetDirectoryName($script)
  $startInfo.UseShellExecute = $false
  $startInfo.CreateNoWindow = $true
  $startInfo.WindowStyle = [System.Diagnostics.ProcessWindowStyle]::Hidden
  $startInfo.EnvironmentVariables['ELECTRON_RUN_AS_NODE'] = '1'
  $startInfo.EnvironmentVariables['PF_HELPER_SESSION_FILE'] = $session

  [System.Diagnostics.Process]::Start($startInfo) | Out-Null
  exit 0
} catch {
  Fail 6
}
