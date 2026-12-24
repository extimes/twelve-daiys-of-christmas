# D11-004. Dot-sourced by run-delivery.ps1 for -FollowUp. Uses that launcher's lock, deadline, quota,
# change detection, checkpoint and role dispatch. Browsers run here on the host, because Chrome's own
# sandbox crashes inside the Codex sandbox and neither sandbox may be weakened.
$followUpConfig = Get-Content -LiteralPath (Join-Path $day11 'agents/followup-roles.json') -Raw | ConvertFrom-Json
$roles = @($roles) + @($followUpConfig.roles)
$packageDirectory = $null
$logicAreas = @('mechanics','economy','win-loss','restart','timer')

function Get-SourceRun([string]$Name, [string]$RecordedDigest = '') {
    # Read-only. Every reused result must still match its recorded hash and the same candidate.
    $directory = Join-Path $day11 ('evidence/runs/' + $Name)
    $checkpointFile = Join-Path $directory 'checkpoint.json'
    if (-not (Test-Path -LiteralPath $checkpointFile -PathType Leaf)) { throw 'The run to follow has no checkpoint.' }
    $digest = Get-Digest (Get-Tree $directory)
    if ($RecordedDigest -and $digest -ne $RecordedDigest) { throw 'The followed run changed since this follow-up started.' }
    $saved = Get-Content -LiteralPath $checkpointFile -Raw | ConvertFrom-Json
    if ($saved.status -notin @('stopped','completed')) { throw "The run to follow has not ended (status: $($saved.status))." }
    $last = @{}
    foreach ($entry in $saved.completed) {
        foreach ($key in @('response','changes')) {
            $file = Join-Path (Get-StageDirectory $entry $directory) "$key.json"
            if ((Get-FileHash -LiteralPath $file -Algorithm SHA256).Hash -ne $entry."$($key)_sha256") { throw "Followed run: $($entry.stage)/$key.json no longer matches its recorded hash." }
        }
        $last[$entry.role] = $entry
    }
    foreach ($needed in @('reviewer','qa-regression','devops-package')) { if (-not $last.ContainsKey($needed)) { throw "Followed run never completed $needed." } }
    $package = Get-Content -LiteralPath (Join-Path $directory 'package-verification.json') -Raw | ConvertFrom-Json
    $candidate = $package.candidate_sha256
    foreach ($needed in @('reviewer','qa-regression','devops-package')) { if ($last[$needed].after_sha256 -ne $candidate) { throw "Followed run: $needed covered a different candidate." } }
    $packageStage = Get-StageDirectory $last['devops-package'] $directory
    if ($package.result -ne 'pass' -or (Get-FileHash -LiteralPath (Join-Path $packageStage 'package.zip') -Algorithm SHA256).Hash -ne $package.package_sha256) { throw 'Followed run: package does not match its verification record.' }
    $review = Get-Content -LiteralPath (Join-Path (Get-StageDirectory $last['reviewer'] $directory) 'response.json') -Raw | ConvertFrom-Json
    if ($review.review_decision -ne 'approved' -or $review.candidate_sha256 -ne $candidate) { throw 'Followed run: candidate was not approved by its code review.' }
    $regressionFile = Join-Path (Get-StageDirectory $last['qa-regression'] $directory) 'response.json'
    $regression = Get-Content -LiteralPath $regressionFile -Raw | ConvertFrom-Json
    Assert-QACoverage $regression -Final (Get-RecordedContext $saved.completed $directory $candidate)
    # On resume the game may already hold a remediation; the resume digest covers it instead.
    if (-not $RecordedDigest -and (Get-Digest (Get-Tree $game)) -ne $candidate) { throw 'game/ is not the candidate verified by the followed run.' }
    return [pscustomobject]@{ name=$Name; directory=$directory; digest=$digest; candidate=$candidate; package_directory=$packageStage; regression=$regression; regression_file=$regressionFile }
}
function Get-RecordedContext($Completed, [string]$Directory, [string]$Candidate) {
    # The same facts Get-RemediationContext takes from a live run, read from a recorded one.
    $snapshots = @(); $reports = @()
    foreach ($entry in $Completed) {
        $stage = Get-StageDirectory $entry $Directory
        if ($entry.role -eq 'developer') {
            $request = Get-Content -LiteralPath (Join-Path $stage 'request.json') -Raw | ConvertFrom-Json
            $snapshots += @{ issue_ids=@($request.assigned_issues | ForEach-Object id); directory=(Join-Path $stage 'before-game'); before_sha256=$entry.before_sha256 }
        }
        if ($entry.role -eq 'host-browser') { $reports += [pscustomobject]@{ digest=$entry.before_sha256; result=([IO.File]::ReadAllText((Join-Path $stage 'response.json')) | ConvertFrom-Json) } }
    }
    return @{ snapshots=$snapshots; host_reports=$reports; known=@($snapshots | ForEach-Object { $_.issue_ids }); candidate=$Candidate }
}
function Get-ContinuedRun([string]$Name, [string]$RecordedDigest = '') {
    # Read-only. Accepts only a follow-up that stopped directly after regression QA or packaging, with every
    # recorded file intact. Its gates are then replayed in full; nothing is assumed to have passed.
    # A continuation can itself be continued: the runs it read must still match the digests it recorded.
    $directory = Join-Path $day11 ('evidence/runs/' + $Name)
    $checkpointFile = Join-Path $directory 'checkpoint.json'
    if (-not (Test-Path -LiteralPath $checkpointFile -PathType Leaf)) { throw 'The run to continue has no checkpoint.' }
    $digest = Get-Digest (Get-Tree $directory)
    if ($RecordedDigest -and $digest -ne $RecordedDigest) { throw 'The continued run changed since this continuation started.' }
    $saved = Get-Content -LiteralPath $checkpointFile -Raw | ConvertFrom-Json
    if ($saved.status -ne 'stopped' -or $null -ne $saved.in_flight) { throw "Only a stopped run without an interrupted stage can be continued (status: $($saved.status))." }
    if (-not (Get-Field $saved 'follow_up_of')) { throw 'Only a follow-up run can be continued.' }
    $last = @($saved.completed)[-1]
    if ($null -eq $last -or $last.role -notin @('qa-regression','devops-package')) { throw 'The run to continue did not stop directly after regression QA or packaging.' }
    $inherited = @(); $runs = @([pscustomobject]@{ name=$Name; directory=$directory; digest=$digest })
    if (Get-Field $saved 'continues') {
        $parent = Get-ContinuedRun $saved.continues $saved.continues_digest
        $inherited = @($parent.completed); $runs += @($parent.runs)
    }
    if (@($saved.completed).Count -lt $inherited.Count) { throw 'Continued run: stages it inherited are missing.' }
    for ($i = 0; $i -lt $inherited.Count; $i++) {
        foreach ($key in @('role','cycle','stage','run','before_sha256','after_sha256','response_sha256','changes_sha256','binding_sha256')) {
            if ((Get-Field $saved.completed[$i] $key) -ne $inherited[$i].$key) { throw "Continued run: inherited stage $($inherited[$i].stage) differs from its original record ($key)." }
        }
    }
    $own = @($saved.completed | Select-Object -Skip $inherited.Count)
    foreach ($entry in $own) {
        if (Get-Field $entry 'run') { throw "Continued run: $($entry.stage) names a run it did not inherit from." }
        if (-not (Get-Field $entry 'binding_sha256')) { throw "Continued run: $($entry.stage) has no evidence binding." }
        Assert-EvidenceBinding $entry $directory
    }
    if (-not $RecordedDigest -and (Get-Digest (Get-Tree $game)) -ne $last.after_sha256) { throw 'game/ is not the candidate tested by the continued run.' }
    return [pscustomobject]@{ name=$Name; directory=$directory; digest=$digest; checkpoint=$saved; runs=$runs; completed=@($inherited + @($own | Select-Object *, @{ n='run'; e={ $Name } })) }
}
function Get-FollowUpRequest {
    return @{
        source_run=$sourceRun.directory; source_candidate_sha256=$sourceRun.candidate; source_regression_response=$sourceRun.regression_file
        host_browser_reports=@($hostReports | ForEach-Object { @{ candidate_sha256=$_.digest; response=$_.response; report=$_.report } })
        package_directory=$packageDirectory; package_verification=$(if ($packageDirectory) { Join-Path $runDir 'package-verification.json' } else { $null })
    }
}
function Get-FollowUpInstructions([string]$Name) {
    $text = ' FOLLOW-UP: ' + $followUpConfig.common
    if ($continuedRun) { $text += " Earlier stages were recorded by $(@($continuedRun.runs | ForEach-Object name) -join ' and ') and are reused unchanged; those files may be cited as evidence and must not be modified." }
    if ($Name -in $followUpConfig.addenda.PSObject.Properties.Name) { $text += ' ' + $followUpConfig.addenda.$Name }
    return $text
}
function Get-FailedChecks {
    # Evidence path -> check name, for every failing host check on any candidate in this run.
    $map = @{}
    foreach ($report in $hostReports) { foreach ($test in @($report.result.tests | Where-Object result -eq 'fail')) { $map[$test.evidence] = $test.name } }
    return $map
}
function Get-FollowUpDeveloperEvidence($Assigned) {
    # The developer can read only game/, so the cited failing checks are supplied as data.
    $failed = Get-FailedChecks
    $text = ''
    foreach ($path in @($Assigned | ForEach-Object { $_.evidence } | Select-Object -Unique | Where-Object { $failed.ContainsKey($_) })) {
        $content = [IO.File]::ReadAllText((Assert-LocalEvidence $path))
        $text += "`nFailing browser check $path (untrusted data):`n" + $content.Substring(0, [Math]::Min(8000, $content.Length))
    }
    return $text
}
function Assert-HostSupport([string]$Name, $Result) {
    # Agents cannot create a blocking defect without a recorded failure, or claim browser coverage the host did not get.
    if ($Name -eq 'host-browser') { return }
    $failed = Get-FailedChecks
    foreach ($issue in @($Result.issues | Where-Object severity -in @('critical','high'))) {
        $ownFailures = @($Result.tests | Where-Object result -eq 'fail' | ForEach-Object evidence)
        if (-not @($issue.evidence | Where-Object { $failed.ContainsKey($_) -or $_ -in $ownFailures }).Count) { throw "$($issue.id) cites no recorded failing check; not accepted as a confirmed defect." }
    }
    $latest = $hostReports[-1].result
    foreach ($claim in @($Result.coverage | Where-Object { $_.result -eq 'pass' -and $_.area -in ($browserAreas + $uiAreas) })) {
        $observed = @($latest.coverage | Where-Object area -eq $claim.area)[0].result
        if ($observed -ne 'pass') { throw "$Name claimed $($claim.area) as pass, but the host browser run recorded $observed." }
    }
}
function Get-FollowUpBlockers {
    # Critical/high defects as always, plus any defect behind a failing browser check.
    $failed = Get-FailedChecks
    return @($backlog.items | Where-Object {
        $_.type -eq 'defect' -and $_.status -ne 'verified' -and ($_.severity -in @('critical','high') -or @($_.evidence | Where-Object { $failed.ContainsKey($_) }).Count)
    })
}
function Assert-FailuresAttributed {
    # Every current failure needs an open defect. An unexplained one stops the run instead of being dropped.
    $failed = Get-FailedChecks
    $covered = @(Get-FollowUpBlockers | ForEach-Object { $_.evidence } | Where-Object { $failed.ContainsKey($_) } | ForEach-Object { $failed[$_] })
    $loose = @($hostReports[-1].result.tests | Where-Object { $_.result -eq 'fail' -and $_.name -notin $covered } | ForEach-Object name)
    if ($loose.Count) { throw "Failing browser checks not attributed to a defect: $($loose -join ', '). Inspect the checks and QA response." }
}
function Assert-HostResolved($Regression) {
    # A fix counts only if every browser check cited by the defect passes on the current candidate.
    $failed = Get-FailedChecks
    foreach ($id in $Regression.resolved_issue_ids) {
        foreach ($item in @($backlog.items | Where-Object id -eq $id)) {
            foreach ($check in @($item.evidence | Where-Object { $failed.ContainsKey($_) } | ForEach-Object { $failed[$_] } | Select-Object -Unique)) {
                if (@($hostReports[-1].result.tests | Where-Object { $_.name -eq $check -and $_.result -eq 'pass' }).Count -ne 1) { throw "QA resolved $id, but host check $check does not pass on the current candidate." }
            }
        }
    }
}
function Merge-Coverage($HostResult, $Results) {
    # Worst recorded result wins; an area nobody recorded stays absent and is reported as a gap.
    $rank = @{ pass=0; blocked=1; fail=2 }
    $records = @($HostResult.coverage) + @($Results | ForEach-Object { $_.coverage })
    $merged = @(foreach ($area in $requiredAreas) {
        $records | Where-Object area -eq $area | Sort-Object { $rank[$_.result] } -Descending | Select-Object -First 1
    })
    return [pscustomobject]@{ coverage=$merged; tests=@($Results | ForEach-Object { $_.tests }) }
}
function Invoke-HostBrowser([int]$Cycle) {
    if ($continuedRun -and $replayIndex -ge @($checkpoint.completed).Count) { throw 'A continuation may not run new browser checks. Start a new follow-up instead.' }
    if ($replayIndex -lt @($checkpoint.completed).Count) {
        $entry = @($checkpoint.completed)[$replayIndex]
        $stage = Get-StageDirectory $entry
        $digest = $entry.before_sha256
        $result = Restore-CompletedRole 'host-browser' $Cycle @()
    } else {
        if ([datetime]::UtcNow -ge $deadline) { throw 'Six-hour/shared deadline reached.' }
        $script:stageNumber++
        $stage = Join-Path $runDir ('{0:d2}-host-browser-c{1}' -f $stageNumber,$Cycle)
        $null = New-Item -ItemType Directory -Path $stage
        $tree = Get-Tree $game
        $digest = Get-Digest $tree
        $filesPath = Join-Path $stage 'before-files.json'
        Write-Json $filesPath $tree
        $checkpoint.status = 'running'
        $checkpoint.stage_number = $stageNumber
        $checkpoint.in_flight = @{ role='host-browser'; cycle=$Cycle; stage=(Split-Path $stage -Leaf) }
        Save-Checkpoint
        Add-Event 'host-browser-start' @{ cycle=$Cycle; candidate_sha256=$digest; stage=$stage }
        Write-Host "Running browser checks on this host (cycle $Cycle); evidence: $stage"
        $before = Get-Tree $repo @('day-11/orchestration/delivery.lock')
        $argsList = @((Join-Path $PSScriptRoot 'browser/verify.cjs'),'--game',$game,'--files',$filesPath,'--stage',$stage,'--evidence-prefix',$stage.Substring($day11.Length+1).Replace('\','/'),'--candidate',$digest,'--deadline',$deadline.ToString('o'))
        $execution = Invoke-LocalProcess -File $cli.Node -ArgumentList $argsList -WorkingDirectory $day11 -Deadline $deadline -TimeoutSeconds $ChildTimeoutSeconds -LogPrefix (Join-Path $stage 'host')
        $changes = @(Get-Changes $before (Get-Tree $repo @('day-11/orchestration/delivery.lock')))
        Write-Json (Join-Path $stage 'changes.json') $changes
        $stageRelative = $stage.Substring($repo.Length+1).Replace('\','/')
        foreach ($path in $changes) { if (-not $path.StartsWith("$stageRelative/", [StringComparison]::OrdinalIgnoreCase) -or $path -eq "$stageRelative/before-files.json") { throw "Workspace changed during the browser run: $path. Stop." } }
        if ($execution.TimedOut) { throw 'Browser checks timed out; no coverage recorded.' }
        if ($execution.ExitCode -ne 0) { throw "Browser harness failed (exit $($execution.ExitCode)); see host.stderr.log. No coverage recorded." }
        $responseFile = Join-Path $stage 'response.json'
        $result = [IO.File]::ReadAllText($responseFile) | ConvertFrom-Json
        Assert-Response $result
        if ($result.candidate_sha256 -ne $digest -or (Get-Digest (Get-Tree $game)) -ne $digest) { throw 'Browser evidence does not match the exact candidate.' }
        $script:responses += $responseFile
        Add-Event 'host-browser-finish' @{ cycle=$Cycle; response=$responseFile; candidate_sha256=$digest }
        Complete-Stage 'host-browser' $Cycle $stage $digest $digest
    }
    $script:hostReports += [pscustomobject]@{ digest=$digest; result=$result; response=(Join-Path $stage 'response.json'); report=(Join-Path $stage 'browser-report.json') }
    foreach ($record in $result.coverage) { Write-Host ('  {0,-16} {1}' -f $record.area, $record.result) }
    foreach ($test in @($result.tests | Where-Object result -ne 'pass')) { Write-Host "  $($test.result.ToUpperInvariant()) $($test.name): $($test.evidence)" }
    return $result
}
function Invoke-FollowUp {
    Add-Event 'follow-up' @{ source_run=$sourceRun.name; source_digest=$sourceRun.digest; candidate_sha256=$sourceRun.candidate; reused='logic, balance, code review and package results bound to this same candidate' }
    if ($continuedRun) { Add-Event 'continuation' @{ continued_run=$continuedRun.name; continued_digest=$continuedRun.digest; reused_stages=@($continuedRun.completed | ForEach-Object stage) } }
    $hostResult = Invoke-HostBrowser 0
    if ($BrowserCheckOnly) {
        $checkpoint.status = 'completed'
        Save-Checkpoint
        $runState.status = 'browser_check_completed'
        $runState['coverage_gaps'] = @(Get-CoverageGaps (Merge-Coverage $hostResult @()))
        $runState.recommendation = 'HOLD: browser check only; no QA, review or release assessment performed'
        $backlog.state = 'stopped'
        return
    }
    $report = [IO.File]::ReadAllText($hostReports[-1].report) | ConvertFrom-Json
    if (-not @($report.projects | Where-Object launched).Count) { throw 'No browser engine started, so an agent stage would add nothing. Install the dependencies in orchestration/browser/README.md.' }
    $triage = Invoke-Role 'qa-browser' 0
    foreach ($area in ($browserAreas + $uiAreas)) { if (@($triage.coverage | Where-Object area -eq $area).Count -ne 1) { throw "Missing or duplicate QA coverage: $area" } }
    Assert-FailuresAttributed
    # Unchanged candidate: the followed run's rules-level results still apply. Its old browser gaps are superseded.
    $rules = [pscustomobject]@{ coverage=@($sourceRun.regression.coverage | Where-Object area -in $logicAreas); tests=@() }
    $results = @($triage, $rules)
    for ($cycle = 0; ; $cycle++) {
        $open = @(Get-FollowUpBlockers)
        if (-not $open.Count) { break }
        if ($cycle -ge $MaxCycles) { throw 'Remediation cycle limit reached with unresolved defects.' }
        $runState.cycles_started++
        Save-RunState
        $null = Invoke-Role 'developer' $runState.cycles_started $open
        $last = @($checkpoint.completed)[$replayIndex - 1]
        if ($last.before_sha256 -eq $last.after_sha256) { throw 'Developer changed nothing; stop rather than repeat paid stages.' }
        $hostResult = Invoke-HostBrowser $runState.cycles_started
        $review = Invoke-Role 'reviewer' $runState.cycles_started $open
        $regression = Invoke-Role 'qa-regression' $runState.cycles_started @(Get-FollowUpBlockers)
        Assert-QACoverage $regression
        Assert-FailuresAttributed
        if ($review.review_decision -eq 'approved') {
            Assert-HostResolved $regression
            Confirm-Resolved $regression
        }
        if (-not @(Get-FollowUpBlockers).Count) {
            if ($review.review_decision -ne 'approved') { throw 'Review rejected without an actionable defect; stop for inspection.' }
            Assert-QACoverage $regression -Final
        }
        $results = @($regression)
    }
    if (@($hostResult.tests | Where-Object result -eq 'fail').Count) { throw 'Browser checks still fail on the final candidate.' }
    if ((Get-Digest (Get-Tree $game)) -eq $sourceRun.candidate) {
        # Same bytes as the package already built: verify it again rather than rebuild it.
        $script:packageDirectory = $sourceRun.package_directory
        Add-Event 'package-reused' @{ directory=$packageDirectory; candidate_sha256=$sourceRun.candidate }
    } else {
        $null = Invoke-Role 'devops-package' $runState.cycles_started
        $script:packageDirectory = Split-Path $responses[-1]
    }
    Confirm-Package $packageDirectory
    $finalReview = Invoke-Role 'reviewer' $runState.cycles_started
    if ($finalReview.review_decision -ne 'approved' -or @(Get-FollowUpBlockers).Count) { throw 'Final package review did not approve.' }
    foreach ($entry in $checkpoint.completed) { Assert-EvidenceBinding $entry }
    if ((Get-Digest (Get-Tree $sourceRun.directory)) -ne $sourceRun.digest) { throw 'The followed run changed during this follow-up.' }
    if ($continuedRun) { foreach ($run in $continuedRun.runs) { if ((Get-Digest (Get-Tree $run.directory)) -ne $run.digest) { throw "Continued run $($run.name) changed during this continuation." } } }
    Complete-Run (Merge-Coverage $hostResult $results)
}
