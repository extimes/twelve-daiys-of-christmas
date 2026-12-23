[CmdletBinding()]
param(
    [Parameter(Mandatory)][datetime]$Deadline,
    [Parameter(Mandatory)][string]$EvidenceDirectory
)
$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot '../process.ps1')
$root = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '../..'))
$evidence = [IO.Path]::GetFullPath($EvidenceDirectory)
$allowed = Join-Path $root 'evidence/runs/'
if (-not $evidence.StartsWith($allowed.Replace('/', '\'), [StringComparison]::OrdinalIgnoreCase)) { throw 'Evidence must be inside day-11/evidence/runs.' }
if (-not (Test-Path -LiteralPath $evidence -PathType Container)) { throw 'Evidence stage must already exist.' }
$node = (Get-Command node.exe -ErrorAction Stop).Source
$checks = @(
    @{Name='inventory'; Args=@('orchestration/runtime/inventory.cjs')},
    @{Name='logic'; Args=@('game/tests/run.js')},
    @{Name='balance'; Args=@('game/tests/balance.js','--log')},
    @{Name='browser'; Args=@('orchestration/runtime/browser.cjs', $evidence, $Deadline.ToUniversalTime().ToString('o'))}
)
$results = @()
foreach ($check in $checks) {
    $r = Invoke-LocalProcess -File $node -ArgumentList $check.Args -WorkingDirectory $root -Deadline $Deadline -TimeoutSeconds 120 -LogPrefix (Join-Path $evidence $check.Name)
    $results += @{name=$check.Name; exit_code=$r.ExitCode; timed_out=$r.TimedOut}
    Write-Output ($check.Name + ': exit=' + $r.ExitCode + ' timeout=' + $r.TimedOut)
    if ($r.TimedOut) { throw 'Bounded check timed out; stop without retry.' }
}
$results | ConvertTo-Json -Depth 5 | Set-Content -LiteralPath (Join-Path $evidence 'setup-results.json') -Encoding UTF8
if (@($results | Where-Object { $_.exit_code -ne 0 }).Count) { throw 'One or more checks failed; inspect stage logs.' }
