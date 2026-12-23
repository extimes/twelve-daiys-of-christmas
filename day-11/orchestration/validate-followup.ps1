# Dot-sourced by validate-quota.ps1. One fixture runs the full workflow to the recorded situation (no browsers,
# final reviewer blocked). Its records are copied into every other fixture, each of which then runs -FollowUp
# against them with fake CLIs and a fake browser.

# Historical-failure contract: the valid pair is accepted, and breaking any single condition rejects it.
$contractRoot = Join-Path $validationRoot 'contract'
$contractSnapshot = Join-Path $contractRoot 'snapshot'
$null = New-Item -ItemType Directory -Force -Path $contractSnapshot
[IO.File]::WriteAllText((Join-Path $contractSnapshot 'game.js'), '// broken')
$oldHash = Get-Digest (Get-Tree $contractSnapshot); $newHash = 'c' * 64
function New-Record([string]$File, [string]$CheckName, [string]$Result, [string]$Candidate) {
    $path = Join-Path $contractRoot $File
    Write-Json $path @{ check=$CheckName; result=$Result; candidate_sha256=$Candidate }
    return $path.Substring($day11.Length+1).Replace('\','/')
}
function New-ContractCase {
    $before = New-Record 'before.json' 'chromium-desktop.keyboard' 'fail' $oldHash
    $after = New-Record 'after.json' 'chromium-desktop.keyboard' 'pass' $newHash
    $tests = @('logic','balance' | ForEach-Object { [pscustomobject]@{ name=$_; result='pass'; evidence=$after } })
    foreach ($case in @('','-chromium-result')) {
        $tests += [pscustomobject]@{ name="D11-QA-001-before$case"; result='fail'; evidence=$before }
        $tests += [pscustomobject]@{ name="D11-QA-001-after$case"; result='pass'; evidence=$after }
    }
    $report = { param($Digest,$Result,$Evidence) [pscustomobject]@{ digest=$Digest; result=[pscustomobject]@{ tests=@([pscustomobject]@{ name='chromium-desktop.keyboard'; result=$Result; evidence=$Evidence }) } } }
    return @{
        result=[pscustomobject]@{ issues=@(); tests=$tests; coverage=@($requiredAreas | ForEach-Object { [pscustomobject]@{ area=$_; result='pass' } }) }
        context=@{ known=@('D11-QA-001'); candidate=$newHash; snapshots=@(@{ issue_ids=@('D11-QA-001'); directory=$contractSnapshot; before_sha256=$oldHash }); host_reports=@((& $report $oldHash 'fail' $before),(& $report $newHash 'pass' $after)) }
    }
}
Check 'Contract: paired historical failures with extended names are accepted' {
    $case = New-ContractCase
    Assert-QACoverage $case.result -Final $case.context
}
Check 'Contract: each broken condition makes the failure current and blocks release' {
    # Index 4 is D11-QA-001-before-chromium-result and index 5 its -after partner.
    $breaks = [ordered]@{
        'current failing check' = @(
            { param($c) $c.result.tests[4].name = 'chromium-desktop.keyboard' },
            { param($c) $c.result.tests[4].name = 'D11-QA-001-before chromium' },
            { param($c) $c.result.tests[4].name = 'x-D11-QA-001-before' },
            { param($c) $c.result.tests[5].result = 'fail' })
        'unknown issue' = @(
            { param($c) $c.context.known = @() },
            { param($c) $c.result.tests[4].name = 'D11-QA-777-before-chromium-result'; $c.result.tests[5].name = 'D11-QA-777-after-chromium-result' })
        'still open' = @({ param($c) $c.result.issues = @([pscustomobject]@{ id='D11-QA-001' }) })
        'needs exactly one passing D11-QA-001-after-chromium-result' = @(
            { param($c) $c.result.tests[5].name = 'D11-QA-001-after-other' },
            { param($c) $c.result.tests[5].result = 'blocked' },
            { param($c) $c.result.tests += $c.result.tests[5] },
            { param($c) $c.result.tests += $c.result.tests[4] })
        'not a JSON record' = @({ param($c) $file = Join-Path $contractRoot 'prose.txt'; [IO.File]::WriteAllText($file, 'it failed before'); $c.result.tests[4].evidence = $file.Substring($day11.Length+1) })
        'not the same check' = @(
            { param($c) $c.result.tests[5].evidence = New-Record 'other.json' 'chromium-desktop.touch' 'pass' $newHash },
            { param($c) $c.result.tests[4].evidence = New-Record 'passed.json' 'chromium-desktop.keyboard' 'pass' $oldHash })
        'does not cover the current candidate' = @({ param($c) $c.context.candidate = 'd' * 64 })
        'recorded on the current candidate' = @({ param($c) $c.result.tests[4].evidence = New-Record 'now.json' 'chromium-desktop.keyboard' 'fail' $newHash })
        'no pre-fix snapshot' = @(
            { param($c) $c.context.snapshots = @() },
            { param($c) $c.context.snapshots[0].issue_ids = @('D11-QA-002') },
            { param($c) $c.result.tests[4].evidence = New-Record 'elsewhere.json' 'chromium-desktop.keyboard' 'fail' ('e' * 64) })
        'snapshot does not match' = @({ param($c) $c.context.snapshots[0].directory = $contractRoot })
        'not the recorded host result' = @(
            { param($c) $path = Join-Path $contractRoot 'retold.json'; [IO.File]::WriteAllText($path, "{`"check`":`"chromium-desktop.keyboard`",`"result`":`"fail`",`"candidate_sha256`":`"$oldHash`"}"); $c.result.tests[4].evidence = $path.Substring($day11.Length+1) },
            { param($c) $c.context.host_reports[0].result.tests[0].result = 'pass' })
        'not the latest recorded host result' = @({ param($c) $c.context.host_reports[1].result.tests[0].result = 'fail' })
        'coverage keyboard' = @({ param($c) @($c.result.coverage | Where-Object area -eq 'keyboard')[0].result = 'fail' })
    }
    foreach ($reason in $breaks.Keys) {
        $number = 0
        foreach ($break in $breaks[$reason]) {
            $number++; $case = New-ContractCase; & $break $case; $message = ''
            try { Assert-QACoverage $case.result -Final $case.context } catch { $message = $_.Exception.Message }
            Require ($message -like 'Final QA contains unexpected failing checks: *' -and $message.Contains($reason)) "'$reason' case ${number}: got '$message'"
        }
    }
}
Check 'Package manifest: the recorded layout and the plain array are read; any defect is rejected' {
    $recorded = 'cff01656515170dcd3c2679d3e23c3bc46bd107ef0b079fdf99af99e8ae488f6'
    $text = [IO.File]::ReadAllText((Join-Path $PSScriptRoot 'fixture-manifest.json'))
    $file = Join-Path $contractRoot 'manifest.json'
    $read = { param($Value) Write-Json $file $Value; return Read-PackageManifest $file $recorded }
    # The recorded bytes must rebuild the recorded candidate hash.
    Require ((Get-Digest (Read-PackageManifest (Join-Path $PSScriptRoot 'fixture-manifest.json') $recorded)) -eq $recorded) 'Recorded manifest does not describe its candidate.'
    Write-Json $file @(($text | ConvertFrom-Json).files)
    Require ((Get-Digest (Read-PackageManifest $file $recorded)) -eq $recorded) 'Plain array was not read.'
    $breaks = [ordered]@{
        'neither a file array' = @({ param($m) $m.PSObject.Properties.Remove('files') }, { param($m) $m.files = $m.files[0] }, { param($m) $m.files = $null })
        'does not name the tested candidate' = @({ param($m) $m.candidate_sha256 = 'e' * 64 }, { param($m) $m.PSObject.Properties.Remove('candidate_sha256') })
        'unsupported hash algorithm' = @({ param($m) $m.algorithm = 'MD5' })
        'entry 3 needs a path' = @({ param($m) $m.files[3].PSObject.Properties.Remove('path') }, { param($m) $m.files[3].PSObject.Properties.Remove('sha256') }, { param($m) $m.files[3].sha256 = 'abc' }, { param($m) $m.files[3] = 'assets/elf.webp' })
        'Duplicate manifest path' = @({ param($m) $m.files += $m.files[0] })
    }
    foreach ($reason in $breaks.Keys) { foreach ($break in $breaks[$reason]) {
        $value = $text | ConvertFrom-Json; & $break $value; $message = ''
        try { $null = & $read $value } catch { $message = $_.Exception.Message }
        Require ($message.Contains($reason)) "Expected '$reason', got '$message'"
    } }
    foreach ($break in @({ param($m) $m.files = @($m.files | Select-Object -Skip 1) }, { param($m) $m.files[0].sha256 = 'f' * 64 }, { param($m) $m.files[0].path = 'extra.js' })) {
        $value = $text | ConvertFrom-Json; & $break $value
        Require ((Get-Digest (& $read $value)) -ne $recorded) 'A manifest that differs from the candidate went unnoticed.'
    }
}
$base = @{ 'devops-setup'=@('no-browser'); 'qa-baseline'=@('no-browser no-issue'); 'qa-regression'=@('no-browser'); reviewer=@('ok','reviewer-blocked') }
function New-FollowUpSimulation([string]$Name, [hashtable]$Extra) {
    $scenario = @{}
    foreach ($key in $base.Keys) { $scenario[$key] = @($base[$key]) }
    foreach ($key in $Extra.Keys) { $scenario[$key] = $Extra[$key] }
    return New-Simulation $Name $scenario
}
$follow = [ordered]@{
    fclean     = New-FollowUpSimulation 'fclean' @{}
    fdefect    = New-FollowUpSimulation 'fdefect' @{ browser='defect' }
    fnone      = New-FollowUpSimulation 'fnone' @{ browser='none' }
    fwebkit    = New-FollowUpSimulation 'fwebkit' @{ browser='no-webkit' }
    fclaim     = New-FollowUpSimulation 'fclaim' @{ browser='no-webkit'; 'qa-browser'=@('overclaim') }
    fignore    = New-FollowUpSimulation 'fignore' @{ browser='defect'; 'qa-browser'=@('ignore-failure') }
    fmade      = New-FollowUpSimulation 'fmade' @{ 'qa-browser'=@('manufactured') }
    fnofix     = New-FollowUpSimulation 'fnofix' @{ browser='defect'; developer=@('no-fix') }
    ftamper    = New-FollowUpSimulation 'ftamper' @{ browser='tamper' }
    fquota     = New-FollowUpSimulation 'fquota' @{ 'qa-browser'=@('codex-unknown') }
    fcheck     = New-FollowUpSimulation 'fcheck' @{ browser='defect' }
    frefuse    = New-FollowUpSimulation 'frefuse' @{}
    fextended  = New-FollowUpSimulation 'fextended' @{ browser='defect'; 'qa-regression'=@('no-browser','extended') }
    fdisguised = New-FollowUpSimulation 'fdisguised' @{ browser='defect'; 'qa-regression'=@('no-browser','extended-disguised') }
    fcontinue  = New-FollowUpSimulation 'fcontinue' @{ browser='defect'; 'qa-regression'=@('no-browser','extended'); reviewer=@('ok','reviewer-blocked','ok','codex-unknown') }
    fmanifest  = New-FollowUpSimulation 'fmanifest' @{ browser='defect'; 'qa-regression'=@('no-browser','extended'); 'devops-package'=@('ok','recorded-manifest'); reviewer=@('ok','reviewer-blocked','ok','codex-unknown') }
}
# Reintroduce the exact-name rule in one copy, to reproduce the recorded stop that -ContinueFrom recovers from.
$gateFile = Join-Path $follow.fcontinue.Day 'orchestration/run-delivery.ps1'
$fixedGate = [IO.File]::ReadAllText($gateFile)
$oldGate = $fixedGate.Replace('(?<case>(?:-[a-z0-9]+)*)', '(?<case>)')
# And the array-only manifest loop, to reproduce the stop recorded after packaging.
$manifestFile = Join-Path $follow.fmanifest.Day 'orchestration/run-delivery.ps1'
$manifestCall = '$listed = Read-PackageManifest $manifestPath (Get-Digest $expected)'
$oldManifest = $fixedGate.Replace($manifestCall, @'
$manifest = Get-Content -LiteralPath $manifestPath -Raw | ConvertFrom-Json
    $listed = @{}
    foreach ($entry in $manifest) {
        if ($listed.ContainsKey($entry.path)) { throw 'Duplicate manifest path.' }
        $listed[$entry.path] = $entry.sha256.ToLowerInvariant()
    }
'@)
function Invoke-Batch($Items, [scriptblock]$Arguments) {
    for ($i = 0; $i -lt $Items.Count; $i += $simBatch) {
        $batch = @($Items[$i..([Math]::Min($i+$simBatch-1,$Items.Count-1))])
        foreach ($sim in $batch) { Start-Simulation $sim (& $Arguments $sim) }
        foreach ($sim in $batch) { try { Wait-Simulation $sim } catch { Write-Host $_.Exception.Message } }
    }
}
$followSims = @($follow.Values)
$template = $follow.fclean
Invoke-Batch @($template) { '' }
foreach ($sim in @($followSims | Where-Object Name -ne $template.Name)) {
    Copy-Item -LiteralPath (Join-Path $template.Root 'ledger.txt') -Destination $sim.Root
    foreach ($item in @('evidence','issues','backlog.json','RELEASE-READINESS.md')) { Copy-Item -LiteralPath (Join-Path $template.Day $item) -Destination $sim.Day -Recurse -Force }
}
Check 'Follow-up tests can detect the exact-name gate' { Require ($oldGate -cne $fixedGate) 'The gate pattern was not found.' }
[IO.File]::WriteAllText($gateFile, $oldGate)
Check 'Follow-up tests can detect the array-only manifest reader' { Require ($oldManifest -cne $fixedGate) 'The manifest call was not found.' }
[IO.File]::WriteAllText($manifestFile, $oldGate)
$sourceDigests = @{}
foreach ($sim in $followSims) { $sourceDigests[$sim.Name] = Get-Digest (Get-Tree (Get-SimRun $sim)) }
function Get-FollowRun($Sim) { return @(Get-ChildItem -LiteralPath (Join-Path $Sim.Day 'evidence/runs') -Directory | Sort-Object Name)[1].FullName }
function Get-Continuation($Sim) { return @(Get-ChildItem -LiteralPath (Join-Path $Sim.Day 'evidence/runs') -Directory | Sort-Object Name)[2].FullName }
function Get-FollowState($Sim) { return Get-Content -LiteralPath (Join-Path (Get-FollowRun $Sim) 'state.json') -Raw | ConvertFrom-Json }
$sourceStages = 'devops-setup,qa-baseline,reviewer,qa-regression,devops-package,reviewer'
function Get-FollowDispatches($Sim) {
    $all = Get-Dispatches $Sim
    Require ($all.StartsWith($sourceStages)) "Fixture did not reach the recorded situation: $all"
    return $all.Substring($sourceStages.Length).TrimStart(',')
}
function Assert-FollowStop($Sim, [string]$Pattern, [string]$Dispatches) {
    $state = Get-FollowState $Sim
    Require ($Sim.ExitCode -eq 1 -and $state.status -eq 'stopped' -and $state.recommendation -eq 'HOLD') "Expected a stopped run on HOLD (exit $($Sim.ExitCode), $($state.status))."
    Require ($state.blocker -match $Pattern) "Unexpected blocker: $($state.blocker)"
    Require ((Get-FollowDispatches $Sim) -eq $Dispatches) "Unexpected dispatches: $(Get-FollowDispatches $Sim)"
}
Invoke-Batch @($followSims | Where-Object Name -ne 'frefuse') { param($Sim) "-FollowUp $(Split-Path (Get-SimRun $Sim) -Leaf)" + $(if ($Sim.Name -eq 'fcheck') { ' -BrowserCheckOnly' } else { '' }) }

Check 'Follow-up: unchanged candidate needs only browser checks, QA and final review' {
    $state = Get-FollowState $follow.fclean
    Require ($follow.fclean.ExitCode -eq 0 -and $state.status -eq 'completed') "Did not complete: $($state | ConvertTo-Json -Compress)"
    Require ((Get-FollowDispatches $follow.fclean) -eq 'host-browser,qa-browser,reviewer') "Dispatches: $(Get-FollowDispatches $follow.fclean)"
    Require ($state.recommendation -like 'Release candidate recommended*not acceptance') $state.recommendation
}
Check 'Follow-up: a browser defect is fixed, retested, reviewed and repackaged' {
    $state = Get-FollowState $follow.fdefect
    Require ($follow.fdefect.ExitCode -eq 0 -and $state.status -eq 'completed' -and $state.cycles_started -eq 1) "Did not complete: $($state | ConvertTo-Json -Compress)"
    Require ((Get-FollowDispatches $follow.fdefect) -eq 'host-browser,qa-browser,developer,host-browser,reviewer,qa-regression,devops-package,reviewer') "Dispatches: $(Get-FollowDispatches $follow.fdefect)"
    $defects = @((Get-Content -LiteralPath (Join-Path $follow.fdefect.Day 'backlog.json') -Raw | ConvertFrom-Json).items | Where-Object type -eq 'defect')
    Require ($defects.Count -eq 1 -and $defects[0].status -eq 'verified') 'Defect was not verified exactly once.'
    foreach ($entry in (Get-Content -LiteralPath (Join-Path (Get-FollowRun $follow.fdefect) 'checkpoint.json') -Raw | ConvertFrom-Json).completed) {
        $binding = Get-Content -LiteralPath (Join-Path (Get-FollowRun $follow.fdefect) "$($entry.stage)/evidence-binding.json") -Raw | ConvertFrom-Json
        Require ($binding.candidate_before_sha256 -eq $entry.before_sha256 -and $binding.candidate_after_sha256 -eq $entry.after_sha256) "Unbound evidence: $($entry.stage)"
    }
}
Check 'Follow-up: no usable browser stops before any agent request' { Assert-FollowStop $follow.fnone 'No browser engine started' 'host-browser' }
Check 'Follow-up: one missing engine completes on HOLD with that gap listed' {
    $state = Get-FollowState $follow.fwebkit
    Require ($state.status -eq 'completed' -and $state.recommendation -like 'HOLD*') $state.recommendation
    Require ((@($state.coverage_gaps | ForEach-Object area) -join ',') -eq 'webkit-desktop,webkit-mobile') "Gaps: $(@($state.coverage_gaps | ForEach-Object area) -join ',')"
}
Check 'Follow-up: overclaimed coverage, ignored failures and unsupported defects stop' {
    Assert-FollowStop $follow.fclaim 'claimed webkit-desktop as pass, but the host browser run recorded blocked' 'host-browser,qa-browser'
    Assert-FollowStop $follow.fignore 'not attributed to a defect: chromium-desktop\.keyboard' 'host-browser,qa-browser'
    Assert-FollowStop $follow.fmade 'D11-QA-009 cites no recorded failing check' 'host-browser,qa-browser'
}
Check 'Follow-up: an empty fix or a workspace change during browser checks stops' {
    Assert-FollowStop $follow.fnofix 'Developer changed nothing' 'host-browser,qa-browser,developer'
    Assert-FollowStop $follow.ftamper 'Workspace changed during the browser run: day-11/game/index\.html' 'host-browser'
}
Check 'Follow-up: browser check alone makes no agent request and stays on HOLD' {
    $state = Get-FollowState $follow.fcheck
    Require ($follow.fcheck.ExitCode -eq 0 -and $state.status -eq 'browser_check_completed' -and $state.recommendation -like 'HOLD*') "Unexpected: $($state | ConvertTo-Json -Compress)"
    Require ((Get-FollowDispatches $follow.fcheck) -eq 'host-browser') "Dispatches: $(Get-FollowDispatches $follow.fcheck)"
}
Check 'Follow-up: resume after a usage limit reuses the recorded browser run' {
    $sim = $follow.fquota
    Require ((Get-FollowState $sim).resumable -eq $true) 'Usage limit was not resumable.'
    Start-Simulation $sim "-Resume $(Split-Path (Get-FollowRun $sim) -Leaf)"; Wait-Simulation $sim
    Require ($sim.ExitCode -eq 0 -and (Get-FollowState $sim).status -eq 'completed') "Resume did not complete: $((Get-FollowState $sim) | ConvertTo-Json -Compress)"
    Require ((Get-FollowDispatches $sim) -eq 'host-browser,qa-browser,qa-browser,reviewer') "Dispatches: $(Get-FollowDispatches $sim)"
}
Check 'Follow-up: refused for a changed candidate or altered earlier evidence' {
    $sim = $follow.frefuse; $leaf = Split-Path (Get-SimRun $sim) -Leaf
    $edits = @{ 'game/index.html'='is not the candidate verified'; "evidence/runs/$leaf/04-qa-regression-c0/response.json"='no longer matches its recorded hash'; "evidence/runs/$leaf/05-devops-package-c0/package.zip"='package does not match' }
    foreach ($relative in $edits.Keys) {
        $file = Join-Path $sim.Day $relative; $bytes = [IO.File]::ReadAllBytes($file)
        [IO.File]::WriteAllBytes($file, $bytes + [byte[]]@(32))
        Start-Simulation $sim "-FollowUp $leaf"; Wait-Simulation $sim
        $refusal = [IO.File]::ReadAllText((Join-Path $sim.Root "console-$($sim.Runs)-refused.log"))
        Require ($sim.ExitCode -ne 0 -and $refusal -match $edits[$relative]) "Accepted altered $relative ($refusal)"
        [IO.File]::WriteAllBytes($file, $bytes)
    }
    Require (@(Get-ChildItem -LiteralPath (Join-Path $sim.Day 'evidence/runs') -Directory).Count -eq 1) 'A refused follow-up created a run.'
}
Check 'Follow-up: extended before/after names pass; a disguised current failure stops, also when continued' {
    $state = Get-FollowState $follow.fextended
    Require ($follow.fextended.ExitCode -eq 0 -and $state.status -eq 'completed') "Did not complete: $($state | ConvertTo-Json -Compress)"
    $sim = $follow.fdisguised; $stages = 'host-browser,qa-browser,developer,host-browser,reviewer,qa-regression'
    Assert-FollowStop $sim 'D11-QA-001-before-extra \(failure was recorded on the current candidate\)$' $stages
    Start-Simulation $sim "-ContinueFrom $(Split-Path (Get-FollowRun $sim) -Leaf)"; Wait-Simulation $sim
    $state = Get-Content -LiteralPath (Join-Path (Get-Continuation $sim) 'state.json') -Raw | ConvertFrom-Json
    Require ($sim.ExitCode -eq 1 -and $state.blocker -match 'D11-QA-001-before-extra' -and (Get-FollowDispatches $sim) -eq $stages) "Continuation bypassed the gate: $($state | ConvertTo-Json -Compress)"
}
Check 'Continuation: refused for a changed candidate, altered evidence or an unsuitable run' {
    $sim = $follow.fcontinue
    Assert-FollowStop $sim 'unexpected failing checks: D11-QA-001-before-chromium-keyboard' 'host-browser,qa-browser,developer,host-browser,reviewer,qa-regression'
    [IO.File]::WriteAllText($gateFile, $fixedGate)
    $script:continuedLeaf = Split-Path (Get-FollowRun $sim) -Leaf
    $script:continuedDigest = Get-Digest (Get-Tree (Get-FollowRun $sim))
    $refuse = { param($Leaf, $Pattern)
        Start-Simulation $sim "-ContinueFrom $Leaf"; Wait-Simulation $sim
        $refusal = [IO.File]::ReadAllText((Join-Path $sim.Root "console-$($sim.Runs)-refused.log"))
        Require ($sim.ExitCode -ne 0 -and $refusal -match $Pattern) "Expected '$Pattern', got: $refusal"
    }
    $edits = @{ 'game/index.html'='is not the candidate tested'; "evidence/runs/$continuedLeaf/01-host-browser-c0/checks/chromium-desktop.keyboard.json"='no longer matches its candidate binding' }
    foreach ($relative in $edits.Keys) {
        $file = Join-Path $sim.Day $relative; $bytes = [IO.File]::ReadAllBytes($file)
        [IO.File]::WriteAllBytes($file, $bytes + [byte[]]@(32))
        & $refuse $continuedLeaf $edits[$relative]
        [IO.File]::WriteAllBytes($file, $bytes)
    }
    & $refuse (Split-Path (Get-SimRun $sim) -Leaf) 'without an interrupted stage|Only a follow-up run'
    Require (@(Get-ChildItem -LiteralPath (Join-Path $sim.Day 'evidence/runs') -Directory).Count -eq 2) 'A refused continuation created a run.'
}
Check 'Continuation: only packaging and final review run, across a usage-limit resume' {
    $sim = $follow.fcontinue; $done = 'host-browser,qa-browser,developer,host-browser,reviewer,qa-regression'
    Start-Simulation $sim "-ContinueFrom $continuedLeaf"; Wait-Simulation $sim
    $run = Get-Continuation $sim
    Require ((Get-Content -LiteralPath (Join-Path $run 'state.json') -Raw | ConvertFrom-Json).resumable -eq $true) 'Usage limit was not resumable.'
    Start-Simulation $sim "-Resume $(Split-Path $run -Leaf)"; Wait-Simulation $sim
    $state = Get-Content -LiteralPath (Join-Path $run 'state.json') -Raw | ConvertFrom-Json
    Require ($sim.ExitCode -eq 0 -and $state.status -eq 'completed' -and $state.cycles_started -eq 1 -and $state.continues -eq $continuedLeaf) "Did not complete: $($state | ConvertTo-Json -Compress)"
    Require ((Get-FollowDispatches $sim) -eq "$done,devops-package,reviewer,reviewer") "Dispatches: $(Get-FollowDispatches $sim)"
    Require ((@(Get-ChildItem -LiteralPath $run -Directory | ForEach-Object Name) -join ',') -eq '07-devops-package-c1,08-reviewer-c1,09-reviewer-c1') 'Unexpected stage directories.'
    Require ((Get-Digest (Get-Tree (Get-FollowRun $sim))) -eq $continuedDigest) 'The continued run was modified.'
    $defects = @((Get-Content -LiteralPath (Join-Path $sim.Day 'backlog.json') -Raw | ConvertFrom-Json).items | Where-Object type -eq 'defect')
    Require ($defects.Count -eq 1 -and $defects[0].status -eq 'verified') 'Replay duplicated or lost a defect.'
}
Check 'Continuation: a run stopped on the recorded manifest layout reuses its package and runs only final review' {
    # Same history as the real runs: stop at the gate, continue, stop on the manifest, continue the continuation.
    $sim = $follow.fmanifest; $done = 'host-browser,qa-browser,developer,host-browser,reviewer,qa-regression'
    $runs = { @(Get-ChildItem -LiteralPath (Join-Path $sim.Day 'evidence/runs') -Directory | Sort-Object Name | ForEach-Object FullName) }
    $first = Get-FollowRun $sim
    [IO.File]::WriteAllText($manifestFile, $oldManifest)
    Start-Simulation $sim "-ContinueFrom $(Split-Path $first -Leaf)"; Wait-Simulation $sim
    $second = (& $runs)[2]
    $state = Get-Content -LiteralPath (Join-Path $second 'state.json') -Raw | ConvertFrom-Json
    Require ($state.status -eq 'stopped' -and $state.blocker -like "The property 'path' cannot be found*") "Recorded stop not reproduced: $($state.blocker)"
    $location = $state.blocker_location
    $number = 1 + @($oldManifest.Substring(0, $oldManifest.IndexOf('$listed.ContainsKey($entry.path)')).ToCharArray() | Where-Object { $_ -eq "`n" }).Count
    Require ($location.script -eq 'orchestration/run-delivery.ps1' -and $location.line -eq $number -and $location.statement.Contains('$entry.path') -and $location.stack -match 'Confirm-Package.*\n[\s\S]*Invoke-FollowUp') "Wrong location: $($location | ConvertTo-Json -Compress)"
    Require ([IO.File]::ReadAllText((Join-Path $sim.Root "console-$($sim.Runs).log")) -match "run-delivery\.ps1:$number") 'The console does not name the failing line.'
    Require ((Get-FollowDispatches $sim) -eq "$done,devops-package") "Dispatches: $(Get-FollowDispatches $sim)"
    [IO.File]::WriteAllText($manifestFile, $fixedGate)
    $digests = @($first,$second | ForEach-Object { Get-Digest (Get-Tree $_) }); $leaf = Split-Path $second -Leaf
    # Altered evidence is refused in either recorded run.
    foreach ($file in @((Join-Path $second '07-devops-package-c1/package.zip'), (Join-Path $first '06-qa-regression-c1/response.json'))) {
        $bytes = [IO.File]::ReadAllBytes($file); [IO.File]::WriteAllBytes($file, $bytes + [byte[]]@(32))
        Start-Simulation $sim "-ContinueFrom $leaf"; Wait-Simulation $sim
        $refusal = [IO.File]::ReadAllText((Join-Path $sim.Root "console-$($sim.Runs)-refused.log"))
        Require ($sim.ExitCode -ne 0 -and $refusal -match 'no longer matches its candidate binding|changed since this continuation') "Accepted altered evidence: $refusal"
        [IO.File]::WriteAllBytes($file, $bytes)
    }
    Require ((& $runs).Count -eq 3) 'A refused continuation created a run.'
    Start-Simulation $sim "-ContinueFrom $leaf"; Wait-Simulation $sim
    $third = (& $runs)[3]
    Start-Simulation $sim "-Resume $(Split-Path $third -Leaf)"; Wait-Simulation $sim
    $state = Get-Content -LiteralPath (Join-Path $third 'state.json') -Raw | ConvertFrom-Json
    Require ($sim.ExitCode -eq 0 -and $state.status -eq 'completed' -and $state.cycles_started -eq 1) "Did not complete: $($state | ConvertTo-Json -Compress)"
    Require ((Get-FollowDispatches $sim) -eq "$done,devops-package,reviewer,reviewer") "Dispatches: $(Get-FollowDispatches $sim)"
    $package = Get-Content -LiteralPath (Join-Path $third 'package-verification.json') -Raw | ConvertFrom-Json
    Require ($package.result -eq 'pass' -and $package.package -eq (Join-Path $second '07-devops-package-c1\package.zip')) 'The recorded package was not the one verified.'
    Require ((@($first,$second | ForEach-Object { Get-Digest (Get-Tree $_) }) -join ',') -eq ($digests -join ',')) 'A continued run was modified.'
}
Check 'Follow-up: the followed run is never modified' {
    foreach ($sim in $followSims) { Require ((Get-Digest (Get-Tree (Get-SimRun $sim))) -eq $sourceDigests[$sim.Name]) "Modified: $($sim.Name)" }
}
foreach ($sim in $followSims) {
    $target = Join-Path $validationRoot ('simulation/' + $sim.Name)
    $null = New-Item -ItemType Directory -Force -Path $target
    Get-ChildItem -LiteralPath $sim.Root -File | Where-Object Name -match '^(ledger|console|scenario)' | Copy-Item -Destination $target
    if ($sim.Name -ne 'frefuse') { Get-ChildItem -LiteralPath (Get-FollowRun $sim) -File | Copy-Item -Destination $target }
}
