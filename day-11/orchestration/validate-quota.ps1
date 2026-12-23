# Dot-sourced by validate.ps1. Runs the real launcher in disposable fixture repositories with fake CLIs:
# PATH contains only the fakes, node and System32, so no real agent can be reached.
$quotaNow = [datetime]::UtcNow
function New-Execution([string]$Stdout, [int]$ExitCode = 1, [string]$Stderr = '') { [pscustomobject]@{ Stdout=$Stdout; Stderr=$Stderr; ExitCode=$ExitCode; TimedOut=$false } }
function New-CodexLimit([string]$Tail) { New-Execution (@{ type='turn.failed'; error=@{ message="You've hit your usage limit. Visit https://chatgpt.com/settings/usage to purchase more credits$Tail" } } | ConvertTo-Json -Compress) }
function New-ClaudeLimit([string]$Text) { New-Execution (@{ type='result'; is_error=$true; result=$Text } | ConvertTo-Json -Compress) }
function Format-Time([datetime]$Utc) { $Utc.ToLocalTime().ToString('MMM d, yyyy h:mm tt', [Globalization.CultureInfo]::InvariantCulture) }

Check 'Quota detection classifies provider refusals by window' {
    $soon = Get-QuotaSignal 'codex' (New-CodexLimit " or try again at $(Format-Time $quotaNow.AddHours(3)).") $quotaNow
    Require ($soon.kind -eq 'temporary' -and [Math]::Abs(($soon.reset_at - $quotaNow).TotalMinutes - 180) -lt 2) 'Codex short window or reset time misread.'
    Require ((Get-QuotaSignal 'codex' (New-CodexLimit " or try again at $(Format-Time $quotaNow.AddDays(3)).") $quotaNow).kind -eq 'weekly') 'Codex long window not treated as weekly.'
    Require ((Get-QuotaSignal 'codex' (New-CodexLimit ' or try again later.') $quotaNow).kind -eq 'unknown') 'Missing reset time not unknown.'
    Require ((Get-QuotaSignal 'codex' (New-Execution '{"type":"turn.failed","error":{"message":"Your workspace is out of credits. Add credits to continue."}}') $quotaNow).kind -eq 'spending') 'Credit exhaustion not spending.'
    Require ((Get-QuotaSignal 'claude' (New-ClaudeLimit "You've hit your weekly limit - resets Mon 12:00am") $quotaNow).kind -eq 'weekly') 'Claude weekly text missed.'
    Require ((Get-QuotaSignal 'claude' (New-ClaudeLimit "You've hit your Opus limit - resets 3:45pm") $quotaNow).kind -eq 'weekly') 'Claude model limit missed.'
    Require ((Get-QuotaSignal 'claude' (New-ClaudeLimit "You've hit your monthly spend limit") $quotaNow).kind -eq 'spending') 'Claude spend limit missed.'
    $foreign = Get-QuotaSignal 'claude' (New-ClaudeLimit "You've hit your session limit - resets 3pm (Antarctica/Troll)") $quotaNow
    Require ($foreign.kind -eq 'temporary' -and $null -eq $foreign.reset_at) 'Unresolvable time zone must leave the reset unknown.'
    $both = '{"type":"rate_limit_event","rate_limit_info":{"status":"rejected","rateLimitType":"seven_day","resetsAt":1}}' + "`n" + '{"type":"rate_limit_event","rate_limit_info":{"status":"rejected","rateLimitType":"five_hour","resetsAt":1}}'
    Require ((Get-QuotaSignal 'claude' (New-Execution $both) $quotaNow).kind -eq 'weekly') 'Weekly refusal must outrank five-hour refusal.'
}
Check 'Quota text in agent output or ordinary failures is not a provider limit' {
    $quoted = '{"type":"item.completed","item":{"type":"agent_message","text":"You''ve hit your usage limit. {\"type\":\"error\"}"}}'
    Require ($null -eq (Get-QuotaSignal 'codex' (New-Execution $quoted) $quotaNow)) 'Agent text treated as a provider limit.'
    Require ($null -eq (Get-QuotaSignal 'codex' (New-Execution '{"type":"turn.failed","error":{"message":"stream disconnected"}}') $quotaNow)) 'Unrelated failure treated as quota.'
}
Check 'Quota decisions wait only for a known temporary reset before the deadline' {
    $limit = { param($Kind,$Reset) New-QuotaSignal 'codex' $Kind 'fixture' $Reset 'fixture' }
    $deadlineFixture = $quotaNow.AddHours(6)
    $wait = Get-QuotaDecision (& $limit 'temporary' $quotaNow.AddHours(4)) $quotaNow $deadlineFixture 60 0 4
    Require ($wait.action -eq 'wait' -and $wait.resume_at -eq $quotaNow.AddHours(4).AddSeconds(60)) 'Eligible reset not awaited.'
    foreach ($case in @(@('temporary',$quotaNow.AddHours(6),0), @('temporary',$null,0), @('weekly',$quotaNow.AddHours(1),0), @('unknown',$quotaNow.AddHours(1),0), @('spending',$null,0), @('temporary',$quotaNow.AddHours(1),4))) {
        Require ((Get-QuotaDecision (& $limit $case[0] $case[1]) $quotaNow $deadlineFixture 60 $case[2] 4).action -eq 'stop') "Expected stop for $($case[0])."
    }
}

$simRoot = Join-Path ([IO.Path]::GetTempPath()) ('d11sim-' + [guid]::NewGuid().ToString('N').Substring(0,8))
$fakeBin = Join-Path $simRoot 'bin'
$null = New-Item -ItemType Directory -Force -Path (Join-Path $fakeBin 'node_modules/@openai/codex/bin')
Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'fake-cli.js') -Destination (Join-Path $fakeBin 'node_modules/@openai/codex/bin/codex.js')
[IO.File]::WriteAllText((Join-Path $fakeBin 'codex.cmd'), '@exit /b 99')
Add-Type -OutputAssembly (Join-Path $fakeBin 'claude.exe') -OutputType ConsoleApplication -TypeDefinition @'
using System; using System.Diagnostics;
public static class FakeClaude { public static int Main(string[] a) {
    var i = new ProcessStartInfo(Environment.GetEnvironmentVariable("SIM_NODE"), "\"" + Environment.GetEnvironmentVariable("SIM_FAKE") + "\" --claude " + (a.Length > 0 ? a[0] : ""));
    i.UseShellExecute = false; var p = Process.Start(i); p.WaitForExit(); return p.ExitCode; } }
'@
function New-Simulation([string]$Name, [hashtable]$Scenario) {
    $root = Join-Path $simRoot $Name
    $repoRoot = Join-Path $root 'repo'   # simulator logs stay outside the monitored tree
    $day = Join-Path $repoRoot 'day-11'
    foreach ($dir in @('day-10','day-11/orchestration/browser','day-11/agents','day-11/issues','day-11/evidence/runs','day-11/game/js','day-11/game/tests')) { $null = New-Item -ItemType Directory -Force -Path (Join-Path $repoRoot $dir) }
    Get-ChildItem -LiteralPath $PSScriptRoot -File | Where-Object Name -ne 'delivery.lock' | Copy-Item -Destination (Join-Path $day 'orchestration')
    Copy-Item -LiteralPath (Join-Path $day11 'agents/roles.json'),(Join-Path $day11 'agents/followup-roles.json'),$reviewSchemaFile,$schemaFile -Destination (Join-Path $day 'agents')
    [IO.File]::WriteAllText((Join-Path $repoRoot 'day-10/CLAUDE.md'), 'fixture specification')
    [IO.File]::WriteAllText((Join-Path $day 'game/index.html'), 'fixture')
    [IO.File]::WriteAllText((Join-Path $day 'game/js/game.js'), '// broken')
    [IO.File]::WriteAllText((Join-Path $day 'game/tests/run.js'), '// fixture')
    Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'fake-browser.js') -Destination (Join-Path $day 'orchestration/browser/verify.cjs')
    $tasks = @('D11-002','D11-003','D11-004' | ForEach-Object { @{ id=$_; type='delivery_task'; title=$_; severity='high'; status='pending'; verification=''; evidence=@(); changes=@() } })
    Write-Json (Join-Path $day 'backlog.json') @{ state='fixture'; items=$tasks }
    Write-Json (Join-Path $root 'scenario.json') $Scenario
    return [pscustomobject]@{ Name=$Name; Root=$root; Day=$day; Process=$null; Runs=0; ExitCode=$null }
}
function Start-Simulation($Sim, [string]$Extra = '') {
    $Sim.Runs++
    $info = New-Object Diagnostics.ProcessStartInfo
    $info.FileName = Join-Path $PSHOME 'powershell.exe'
    $info.Arguments = "-NoProfile -NonInteractive -ExecutionPolicy Bypass -Command `"try { & '$($Sim.Day)\orchestration\run-delivery.ps1' -MaxMinutes 10 -QuotaResetBufferSeconds 1 $Extra *> '$($Sim.Root)\console-$($Sim.Runs).log'; exit `$LASTEXITCODE } catch { [IO.File]::WriteAllText('$($Sim.Root)\console-$($Sim.Runs)-refused.log', `$_.Exception.Message); exit 1 }`""
    $info.UseShellExecute = $false; $info.CreateNoWindow = $true
    foreach ($key in @($info.EnvironmentVariables.Keys)) { if ($key -match '^(OPENAI|ANTHROPIC|CLAUDE|AWS)_') { $info.EnvironmentVariables.Remove($key) } }
    $info.EnvironmentVariables['PATH'] = "$fakeBin;$(Split-Path $cli.Node);$env:SystemRoot\System32"
    $info.EnvironmentVariables['SIM_DIR'] = $Sim.Root
    $info.EnvironmentVariables['SIM_NODE'] = $cli.Node
    $info.EnvironmentVariables['SIM_FAKE'] = Join-Path $fakeBin 'node_modules/@openai/codex/bin/codex.js'
    $Sim.Process = [Diagnostics.Process]::Start($info)
}
function Wait-Simulation($Sim) {
    if (-not $Sim.Process.WaitForExit(150000)) { Stop-ProcessTree $Sim.Process; throw "$($Sim.Name) simulation timed out." }
    $Sim.ExitCode = $Sim.Process.ExitCode; $Sim.Process.Dispose()
}
function Get-SimRun($Sim) { return @(Get-ChildItem -LiteralPath (Join-Path $Sim.Day 'evidence/runs') -Directory | Sort-Object Name)[0].FullName }
function Get-SimJson($Sim, [string]$File) { return Get-Content -LiteralPath (Join-Path (Get-SimRun $Sim) $File) -Raw | ConvertFrom-Json }
function Get-Dispatches($Sim) { return (@(Get-Content -LiteralPath (Join-Path $Sim.Root 'ledger.txt')) -join ',') }
function Assert-SimStop($Sim, [string]$Pattern, [string]$Dispatches, [bool]$Resumable) {
    $state = Get-SimJson $Sim 'state.json'
    Require ($Sim.ExitCode -eq 1 -and $state.status -eq 'stopped') "Expected a stopped run (exit $($Sim.ExitCode), $($state.status))."
    Require ($state.blocker -match $Pattern) "Unexpected blocker: $($state.blocker)"
    Require ((Get-Dispatches $Sim) -eq $Dispatches) "Unexpected dispatches: $(Get-Dispatches $Sim)"
    Require ($state.resumable -eq $Resumable) "resumable should be $Resumable."
}

$fullRun = 'devops-setup,qa-baseline,developer,reviewer,qa-regression,devops-package,reviewer'
$sims = [ordered]@{
    clean      = New-Simulation 'clean' @{}
    waits      = New-Simulation 'waits' @{ 'qa-baseline'=@('codex-now'); developer=@('claude-session') }
    unknown    = New-Simulation 'unknown' @{ developer=@('claude-session'); reviewer=@('codex-unknown') }
    cweekly    = New-Simulation 'cweekly' @{ 'qa-baseline'=@('codex-weekly') }
    late       = New-Simulation 'late' @{ 'qa-baseline'=@('codex-late') }
    weekly     = New-Simulation 'weekly' @{ developer=@('claude-weekly') }
    overage    = New-Simulation 'overage' @{ developer=@('claude-overage') }
    events     = New-Simulation 'events' @{ 'devops-setup'=@('tamper-events') }
    checkpoint = New-Simulation 'checkpoint' @{ 'devops-setup'=@('tamper-checkpoint') }
    day10      = New-Simulation 'day10' @{ 'devops-setup'=@('tamper-day10') }
    combined   = New-Simulation 'combined' @{ 'devops-setup'=@('tamper-events codex-now') }
    oldorder   = New-Simulation 'oldorder' @{}
    nobrowser  = New-Simulation 'nobrowser' @{ 'devops-setup'=@('no-browser'); 'qa-baseline'=@('no-browser'); 'qa-regression'=@('no-browser') }
    falseui    = New-Simulation 'falseui' @{ 'qa-regression'=@('false-ui-pass') }
    noaccess   = New-Simulation 'noaccess' @{ 'qa-regression'=@('no-accessibility') }
    nologic    = New-Simulation 'nologic' @{ 'qa-regression'=@('logic-blocked') }
    badid      = New-Simulation 'badid' @{ 'devops-setup'=@('bad-id') }
    prose      = New-Simulation 'prose' @{ 'devops-setup'=@('prose-evidence') }
    blocker    = New-Simulation 'blocker' @{ 'devops-setup'=@('real-blocker') }
    revwrites  = New-Simulation 'revwrites' @{ reviewer=@('reviewer-writes') }
    revname    = New-Simulation 'revname' @{ reviewer=@('bad-record-name') }
}
# Reintroduce the original defect in one disposable copy to prove these tests can detect it.
$oldLauncher = Join-Path $sims.oldorder.Day 'orchestration/run-delivery.ps1'
$baselineLine = "    `$before = Get-Tree `$repo @('day-11/orchestration/delivery.lock')`n"
$source = [IO.File]::ReadAllText($oldLauncher).Replace("`r`n","`n")
$source = $source.Replace($baselineLine,'').Replace("    Add-Event 'agent-start'", $baselineLine + "    Add-Event 'agent-start'")
[IO.File]::WriteAllText($oldLauncher, $source)
$queue = @($sims.Values)
$simBatch = [Math]::Max(6, [int]([Environment]::ProcessorCount / 2))
for ($i = 0; $i -lt $queue.Count; $i += $simBatch) {
    $batch = @($queue[$i..([Math]::Min($i+$simBatch-1,$queue.Count-1))])
    foreach ($sim in $batch) { Start-Simulation $sim }
    foreach ($sim in $batch) { try { Wait-Simulation $sim } catch { Write-Host $_.Exception.Message } }
}

Check 'Integrity: orchestrator event logging does not trigger a violation across a full run' {
    $state = Get-SimJson $sims.clean 'state.json'
    Require ($sims.clean.ExitCode -eq 0 -and $state.status -eq 'completed') "Clean run did not complete: $($state | ConvertTo-Json -Compress)"
    Require ((Get-Dispatches $sims.clean) -eq $fullRun) 'Clean run dispatched unexpected stages.'
}
Check 'Integrity: original snapshot ordering reproduces the overnight failure' {
    Assert-SimStop $sims.oldorder 'Unauthorized file change by devops-setup: .*/events\.jsonl' 'devops-setup' $false
}
Check 'Integrity: agent edits to the event log, checkpoint and Day 10 are still detected' {
    Assert-SimStop $sims.events 'Unauthorized file change by devops-setup: .*/events\.jsonl' 'devops-setup' $false
    Assert-SimStop $sims.checkpoint 'Unauthorized file change by devops-setup: .*/checkpoint\.json' 'devops-setup' $false
    Assert-SimStop $sims.day10 'Unauthorized file change by devops-setup: day-10/CLAUDE\.md' 'devops-setup' $false
}
Check 'Integrity: a usage limit does not excuse an unauthorized change' {
    Assert-SimStop $sims.combined 'Unauthorized file change by devops-setup: .*/events\.jsonl' 'devops-setup' $false
}
Check 'Coverage: unusable browsers do not stop the run, and the recommendation is HOLD' {
    $state = Get-SimJson $sims.nobrowser 'state.json'
    Require ($sims.nobrowser.ExitCode -eq 0 -and $state.status -eq 'completed') "Run did not complete: $($state | ConvertTo-Json -Compress)"
    Require ((Get-Dispatches $sims.nobrowser) -eq $fullRun) 'Not every stage ran.'
    Require ($state.recommendation -like 'HOLD*' -and @($state.coverage_gaps).Count -eq 11) "Expected 11 gaps on HOLD: $(@($state.coverage_gaps).Count), $($state.recommendation)"
    Require ([IO.File]::ReadAllText((Join-Path $sims.nobrowser.Day 'RELEASE-READINESS.md')) -match '- accessibility: recorded as blocked') 'Handoff report omits the gaps.'
    $items = (Get-Content -LiteralPath (Join-Path $sims.nobrowser.Day 'backlog.json') -Raw | ConvertFrom-Json).items
    Require (@($items | Where-Object id -eq 'D11-003')[0].status -eq 'completed_with_coverage_gaps') 'QA task marked verified despite gaps.'
}
Check 'Coverage: UI passes claimed without a browser, or accessibility alone missing, also HOLD' {
    $state = Get-SimJson $sims.falseui 'state.json'
    Require ($state.status -eq 'completed' -and $state.recommendation -like 'HOLD*' -and @($state.coverage_gaps).Count -eq 11) 'Unsupported UI passes were accepted.'
    $state = Get-SimJson $sims.noaccess 'state.json'
    Require ($state.status -eq 'completed' -and $state.recommendation -like 'HOLD*' -and @($state.coverage_gaps).Count -eq 1) 'Missing accessibility did not HOLD.'
}
Check 'Coverage: full verification still yields a candidate for John, not acceptance' {
    $state = Get-SimJson $sims.clean 'state.json'
    Require ($state.recommendation -like 'Release candidate recommended*not acceptance' -and @($state.coverage_gaps).Count -eq 0) $state.recommendation
}
Check 'Strictness: unexecuted logic suite, invalid IDs, prose evidence and real blockers still stop' {
    Assert-SimStop $sims.nologic 'Required logic suite did not pass' 'devops-setup,qa-baseline,developer,reviewer,qa-regression' $false
    Assert-SimStop $sims.badid 'Invalid defect ID' 'devops-setup' $false
    Assert-SimStop $sims.prose 'Evidence|path' 'devops-setup' $false
    Assert-SimStop $sims.blocker 'reported a blocker' 'devops-setup' $false
}
Check 'Every role prompt states the gap, ID and evidence rules' {
    foreach ($file in Get-ChildItem -LiteralPath (Get-SimRun $sims.clean) -Recurse -Filter 'prompt.txt') {
        $text = [IO.File]::ReadAllText($file.FullName); $leaf = Split-Path (Split-Path $file.FullName) -Leaf
        $example = "evidence/runs/$(Split-Path (Get-SimRun $sims.clean) -Leaf)/$leaf/" + $(if ($leaf -like '*reviewer*') { 'reviewer-evidence/' } else { '' }) + 'logic.stdout.log'
        foreach ($needle in @('is a coverage gap, not a blocker','D11-QA-NNN','are task references, never issue IDs',$example,'accessibility, subpath-assets')) { Require ($text.Contains($needle)) "$leaf prompt lacks: $needle" }
    }
}
Check 'Quota: temporary Codex and Claude limits are awaited, then only the interrupted stage repeats' {
    $state = Get-SimJson $sims.waits 'state.json'; $saved = Get-SimJson $sims.waits 'checkpoint.json'
    Require ($sims.waits.ExitCode -eq 0 -and $state.status -eq 'completed') "Run did not complete: $($state | ConvertTo-Json -Compress)"
    Require ((Get-Dispatches $sims.waits) -eq 'devops-setup,qa-baseline,qa-baseline,developer,developer,reviewer,qa-regression,devops-package,reviewer') "Dispatches: $(Get-Dispatches $sims.waits)"
    Require ($state.cycles_started -eq 1 -and $saved.quota_waits -eq 2) 'A quota retry must not consume a remediation cycle.'
    Require (([datetime]$saved.deadline - [datetime]$saved.started_at).TotalMinutes -eq 10) 'Waiting changed the deadline.'
    $partial = @(Get-ChildItem -LiteralPath (Get-SimRun $sims.waits) -Recurse -Directory -Filter 'interrupted-game')
    Require ($partial.Count -eq 2) 'Interrupted partial work was not preserved.'
    Require (-not (Test-Path -LiteralPath (Join-Path $sims.waits.Day 'game/tests/partial.js'))) 'Partial edit leaked into the candidate.'
}
Check 'Quota: weekly, late-reset and paid-overage conditions stop without further dispatch' {
    Assert-SimStop $sims.cweekly 'weekly or longer' 'devops-setup,qa-baseline' $false
    Assert-SimStop $sims.late 'resets after the original run deadline' 'devops-setup,qa-baseline' $false
    Assert-SimStop $sims.weekly 'weekly or longer' 'devops-setup,qa-baseline,developer' $true
    Assert-SimStop $sims.overage 'paid extra usage' 'devops-setup,qa-baseline,developer' $false
}
Check 'Resume: refused while locked, after tampering, past the deadline, or after a non-quota stop' {
    $sim = $sims.unknown
    Assert-SimStop $sim 'not recognized|unknown' 'devops-setup,qa-baseline,developer,developer,reviewer' $true
    $run = Get-SimRun $sim; $leaf = Split-Path $run -Leaf
    $dispatches = Get-Dispatches $sim; $stateHash = (Get-FileHash -LiteralPath (Join-Path $run 'state.json')).Hash
    $hold = [IO.File]::Open((Join-Path $sim.Day 'orchestration/delivery.lock'),[IO.FileMode]::OpenOrCreate,[IO.FileAccess]::ReadWrite,[IO.FileShare]::None)
    try { Start-Simulation $sim "-Resume $leaf"; Wait-Simulation $sim } finally { $hold.Dispose() }
    Require ($sim.ExitCode -ne 0) 'Resume ignored an active lock.'
    $file = Join-Path $run 'checkpoint.json'; $original = [IO.File]::ReadAllText($file)
    $saved = $original | ConvertFrom-Json
    [IO.File]::WriteAllText($file, $original.Replace($saved.deadline, ([datetime]$saved.started_at).ToUniversalTime().AddMilliseconds(1).ToString('o')))
    Start-Simulation $sim "-Resume $leaf"; Wait-Simulation $sim
    Require ($sim.ExitCode -ne 0) 'Resume accepted an expired deadline.'
    [IO.File]::WriteAllText($file, $original)
    $gameFile = Join-Path $sim.Day 'game/js/game.js'; $bytes = [IO.File]::ReadAllText($gameFile)
    [IO.File]::WriteAllText($gameFile, 'changed while stopped')
    Start-Simulation $sim "-Resume $leaf"; Wait-Simulation $sim
    Require ($sim.ExitCode -ne 0) 'Resume accepted a changed candidate.'
    [IO.File]::WriteAllText($gameFile, $bytes)
    Require ((Get-Dispatches $sim) -eq $dispatches -and (Get-FileHash -LiteralPath (Join-Path $run 'state.json')).Hash -eq $stateHash) 'A refused resume dispatched work or altered the run record.'
    $other = $sims.events; Start-Simulation $other "-Resume $(Split-Path (Get-SimRun $other) -Leaf)"; Wait-Simulation $other
    Require ($other.ExitCode -ne 0 -and (Get-Dispatches $other) -eq 'devops-setup') 'Resume accepted a non-quota stop.'
}
Check 'Resume: completed stages are reused, the remainder runs, and the deadline is unchanged' {
    $sim = $sims.unknown; $before = Get-SimJson $sim 'state.json'
    Start-Simulation $sim "-Resume $(Split-Path (Get-SimRun $sim) -Leaf)"; Wait-Simulation $sim
    $state = Get-SimJson $sim 'state.json'
    Require ($sim.ExitCode -eq 0 -and $state.status -eq 'completed') "Resume did not complete: $($state | ConvertTo-Json -Compress)"
    Require ((Get-Dispatches $sim) -eq 'devops-setup,qa-baseline,developer,developer,reviewer,reviewer,qa-regression,devops-package,reviewer') "Dispatches: $(Get-Dispatches $sim)"
    Require ($state.deadline -eq $before.deadline -and $state.cycles_started -eq 1) 'Resume changed the deadline or cycle count.'
    $defects = @((Get-Content -LiteralPath (Join-Path $sim.Day 'backlog.json') -Raw | ConvertFrom-Json).items | Where-Object type -eq 'defect')
    Require ($defects.Count -eq 1 -and $defects[0].status -eq 'verified') 'Replay duplicated or lost a defect.'
}
Check 'Reviewer: stays read-only, host writes its evidence after exit, violations stop the run' {
    $stage = (Get-ChildItem -LiteralPath (Get-SimRun $sims.clean) -Directory -Filter '*-reviewer-*')[0].FullName
    $index = Get-Content -LiteralPath (Join-Path $stage 'reviewer-evidence/index.json') -Raw | ConvertFrom-Json
    $request = Get-Content -LiteralPath (Join-Path $stage 'request.json') -Raw | ConvertFrom-Json
    Require ($index.candidate_sha256 -eq $request.candidate_sha256) 'Reviewer evidence is not bound to the candidate.'
    Require ([IO.File]::ReadAllText((Join-Path $stage 'reviewer-evidence/notes.txt')) -ceq "Simulated review of $($request.candidate_sha256) $([char]0x2713)") 'Reviewer evidence was altered in transcription.'
    Require (Test-Path -LiteralPath (Join-Path $stage 'evidence-binding.json')) 'Stage has no candidate binding.'
    Assert-SimStop $sims.revwrites 'Read-only reviewer changed a file: .*/notes\.txt' 'devops-setup,qa-baseline,developer,reviewer' $false
    Assert-SimStop $sims.revname 'Invalid or duplicate reviewer evidence name' 'devops-setup,qa-baseline,developer,reviewer' $false
}
. (Join-Path $PSScriptRoot 'validate-followup.ps1')
foreach ($sim in $sims.Values) {
    $target = Join-Path $validationRoot ('simulation/' + $sim.Name)
    $null = New-Item -ItemType Directory -Force -Path $target
    $sources = @(Get-ChildItem -LiteralPath $sim.Root -File | Where-Object Name -match '^(ledger|console|scenario)') + @(Get-ChildItem -LiteralPath (Get-SimRun $sim) -File)
    $sources | Copy-Item -Destination $target
}
Remove-Item -LiteralPath $simRoot -Recurse -Force
