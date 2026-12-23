# D11-002. Status checks only; run under John's authenticated parent session.
[CmdletBinding()]
param([ValidateRange(1,60)][int]$TimeoutSeconds = 30, [datetime]$Deadline = ([datetime]::UtcNow.AddMinutes(2)))
$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'process.ps1')
$routing = Get-ChildItem Env: | Where-Object {
    $_.Name -match '^(OPENAI_API_KEY|OPENAI_BASE_URL|OPENAI_API_BASE|ANTHROPIC_API_KEY|ANTHROPIC_AUTH_TOKEN|ANTHROPIC_BASE_URL|CLAUDE_CODE_USE_BEDROCK|CLAUDE_CODE_USE_VERTEX|CLAUDE_CODE_USE_FOUNDRY|AWS_BEARER_TOKEN_BEDROCK)$'
}
if ($routing) { throw 'API/provider routing variables present; values not logged. Stop and establish subscription-only routing separately.' }
$cli = Resolve-LocalCli
$cwd = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$codexCheck = Invoke-LocalProcess -File $cli.Node -ArgumentList @($cli.CodexEntry,'login','status') -WorkingDirectory $cwd -Deadline $Deadline -TimeoutSeconds $TimeoutSeconds
if ($codexCheck.TimedOut -or $codexCheck.ExitCode -ne 0 -or (($codexCheck.Stdout + $codexCheck.Stderr) -notmatch 'Logged in using ChatGPT')) {
    throw 'Codex subscription authentication unavailable or unrecognized in this parent session. Stop; do not change login.'
}
$claudeCheck = Invoke-LocalProcess -File $cli.Claude -ArgumentList @('auth','status') -WorkingDirectory $cwd -Deadline $Deadline -TimeoutSeconds $TimeoutSeconds
if ($claudeCheck.TimedOut -or $claudeCheck.ExitCode -ne 0) { throw 'Claude authentication status failed. Stop.' }
try { $account = $claudeCheck.Stdout | ConvertFrom-Json } catch { throw 'Claude authentication output unrecognized. Stop.' }
if (-not $account.loggedIn -or $account.authMethod -ne 'claude.ai' -or $account.subscriptionType -notin @('pro','max')) {
    throw 'Claude subscription authentication unavailable or unrecognized. Stop.'
}
Write-Host 'Subscription status checks passed. No inference requested by preflight.'
