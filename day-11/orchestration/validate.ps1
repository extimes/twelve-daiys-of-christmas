# Invoked through run-delivery.ps1 -ValidateOnly. No auth or model requests.
$ErrorActionPreference = 'Stop'
$validationRoot = Join-Path $day11 ('evidence/validation/' + [datetime]::UtcNow.ToString('yyyyMMddTHHmmssfffZ'))
$null = New-Item -ItemType Directory -Force -Path $validationRoot
$runDir = $validationRoot
$results = New-Object 'Collections.Generic.List[object]'
function Check([string]$Name, [scriptblock]$Body) {
    try { & $Body; $results.Add(@{name=$Name;result='pass'}); Write-Host "PASS $Name" }
    catch { $results.Add(@{name=$Name;result='fail';error=$_.Exception.Message}); Write-Host "FAIL ${Name}: $($_.Exception.Message)" }
}
function Require([bool]$Condition, [string]$Reason) { if (-not $Condition) { throw $Reason } }
function Reject([scriptblock]$Body) { $rejected=$false; try { & $Body } catch { $rejected=$true }; Require $rejected 'Expected rejection did not occur.' }
$cli = Resolve-LocalCli
$fixture = Join-Path $PSScriptRoot 'fixture.js'
$validationDeadline = [datetime]::UtcNow.AddMinutes(3)

Check 'PowerShell syntax for every orchestration script' {
    foreach ($file in Get-ChildItem -LiteralPath $PSScriptRoot -Filter '*.ps1') {
        $tokens=$null; $errors=$null
        $null=[Management.Automation.Language.Parser]::ParseFile($file.FullName,[ref]$tokens,[ref]$errors)
        Require ($errors.Count -eq 0) ($file.Name + ': ' + (@($errors | ForEach-Object Message) -join '; '))
    }
}
Check 'Role and schema files parse; six independently invoked role stages defined' {
    Require ($roles.Count -eq 6) 'Expected six role stages.'
    Require (@($roles.name | Sort-Object -Unique).Count -eq 6) 'Role names must be unique.'
    $schema=Get-Content -LiteralPath $schemaFile -Raw | ConvertFrom-Json
    Require ($schema.required.Count -eq 10) 'Unexpected result protocol.'
}
Check 'Installed help confirms Codex sandbox, approval and structured-output flags' {
    $globalHelp=Invoke-LocalProcess -File $cli.Node -ArgumentList @($cli.CodexEntry,'--help') -WorkingDirectory $day11 -Deadline $validationDeadline -TimeoutSeconds 30 -LogPrefix (Join-Path $validationRoot 'codex-global-help')
    $execHelp=Invoke-LocalProcess -File $cli.Node -ArgumentList @($cli.CodexEntry,'exec','--help') -WorkingDirectory $day11 -Deadline $validationDeadline -TimeoutSeconds 30 -LogPrefix (Join-Path $validationRoot 'codex-exec-help')
    Require ($globalHelp.ExitCode -eq 0 -and $execHelp.ExitCode -eq 0) 'Codex help failed.'
    foreach ($flag in @('--ask-for-approval','on-request','never')) { Require ($globalHelp.Stdout.Contains($flag)) "Missing $flag" }
    foreach ($flag in @('--sandbox','workspace-write','read-only','--approvals-reviewer','auto-review','--output-schema','--output-last-message','--no-subagents','--web-search')) { Require ($execHelp.Stdout.Contains($flag)) "Missing $flag" }
}
Check 'Installed help confirms restricted Claude and non-interactive permission controls' {
    $help=Invoke-LocalProcess -File $cli.Claude -ArgumentList @('--help') -WorkingDirectory $day11 -Deadline $validationDeadline -TimeoutSeconds 30 -LogPrefix (Join-Path $validationRoot 'claude-help')
    Require ($help.ExitCode -eq 0) 'Claude help failed.'
    foreach ($flag in @('--print','--restricted','--permission-mode','acceptEdits','--permission-prompts','none','--tools','--strict-mcp-config','--json-schema','--output-format')) { Require ($help.Stdout.Contains($flag)) "Missing $flag" }
}
Check 'Native quoting and UTF-8 stdin round-trip with metacharacters and trailing slashes' {
    $arguments=@('', 'two words', 'C:\path with spaces\', 'embedded"quote', 'literal$()&|<>`', 'Santa-é')
    $inputText=('request data; no commands' * 2000) + ' é'
    $execution=Invoke-LocalProcess -File $cli.Node -ArgumentList (@($fixture,'echo')+$arguments) -WorkingDirectory $day11 -InputText $inputText -Deadline $validationDeadline -TimeoutSeconds 10 -LogPrefix (Join-Path $validationRoot 'quoting')
    Require ($execution.ExitCode -eq 0 -and -not $execution.TimedOut) 'Echo child failed.'
    $echo=$execution.Stdout | ConvertFrom-Json
    Require ($echo.input -ceq $inputText) 'UTF-8 input corrupted.'
    Require ($echo.args.Count -eq $arguments.Count) 'Argument count corrupted.'
    for ($i=0; $i -lt $arguments.Count; $i++) { Require ($echo.args[$i] -ceq $arguments[$i]) "Argument $i corrupted." }
}
Check 'Nonzero child exit and stderr are preserved' {
    $execution=Invoke-LocalProcess -File $cli.Node -ArgumentList @($fixture,'exit7') -WorkingDirectory $day11 -Deadline $validationDeadline -TimeoutSeconds 10 -LogPrefix (Join-Path $validationRoot 'nonzero')
    Require ($execution.ExitCode -eq 7 -and $execution.Stderr.Contains('fixture expected failure')) 'Nonzero exit was lost.'
}
Check 'Timeout kills both fixture parent and descendant' {
    $pidFile=Join-Path $validationRoot 'timeout-child.pid'
    $execution=Invoke-LocalProcess -File $cli.Node -ArgumentList @($fixture,'tree',$pidFile) -WorkingDirectory $day11 -Deadline $validationDeadline -TimeoutSeconds 1 -LogPrefix (Join-Path $validationRoot 'timeout')
    Require $execution.TimedOut 'Timeout was not enforced.'
    $childPid=[int](Get-Content -LiteralPath $pidFile)
    Require ($null -eq (Get-Process -Id $childPid -ErrorAction SilentlyContinue)) 'Descendant survived timeout.'
}
Check 'Normal child exit also reaps background descendants' {
    $pidFile=Join-Path $validationRoot 'orphan-child.pid'
    $execution=Invoke-LocalProcess -File $cli.Node -ArgumentList @($fixture,'orphan',$pidFile) -WorkingDirectory $day11 -Deadline $validationDeadline -TimeoutSeconds 5 -LogPrefix (Join-Path $validationRoot 'orphan')
    Require ($execution.ExitCode -eq 0 -and -not $execution.TimedOut) 'Orphan fixture failed.'
    $childPid=[int](Get-Content -LiteralPath $pidFile)
    Require ($null -eq (Get-Process -Id $childPid -ErrorAction SilentlyContinue)) 'Background descendant survived normal exit.'
}
Check 'Expired shared deadline rejects dispatch' {
    Reject { Invoke-LocalProcess -File $cli.Node -ArgumentList @($fixture,'echo') -WorkingDirectory $day11 -Deadline ([datetime]::UtcNow.AddSeconds(-1)) -TimeoutSeconds 1 }
}
Check 'Evidence traversal and missing response fields are rejected' {
    Reject { Assert-LocalEvidence '../README.md' }
    Reject { Assert-LocalEvidence 'evidence/no-such-file.txt' }
    Reject { Assert-Response ([pscustomobject]@{status='complete'}) }
}
Check 'Candidate digest changes when file bytes or paths change' {
    $a=Get-Digest @{ 'js/game.js'='abc' }; $b=Get-Digest @{ 'js/game.js'='abd' }; $c=Get-Digest @{ 'js/ui.js'='abc' }
    Require ($a -ne $b -and $a -ne $c) 'Candidate digest failed to bind bytes and paths.'
}
Check 'Filesystem snapshots identify modified, added and deleted files' {
    $fixtureRoot=Join-Path $validationRoot 'tree-snapshot'
    $null=New-Item -ItemType Directory -Path $fixtureRoot
    [IO.File]::WriteAllText((Join-Path $fixtureRoot 'keep.txt'),'a')
    [IO.File]::WriteAllText((Join-Path $fixtureRoot 'delete.txt'),'b')
    $before=Get-Tree $fixtureRoot
    [IO.File]::WriteAllText((Join-Path $fixtureRoot 'keep.txt'),'changed')
    [IO.File]::WriteAllText((Join-Path $fixtureRoot 'new.txt'),'new')
    Remove-Item -LiteralPath (Join-Path $fixtureRoot 'delete.txt')
    $changed=Get-Changes $before (Get-Tree $fixtureRoot)
    Require ($changed.Count -eq 3) 'Filesystem change detection missed a path.'
}
Check 'Valid response protocol accepted; invalid severity rejected' {
    $script:valid=[pscustomobject]@{status='complete';summary='Fixture only';candidate_sha256='fixture';issues=@();resolved_issue_ids=@();tests=@();coverage=@();review_decision='not_applicable';blockers=@();artifacts=@()}
    Assert-Response $valid
    $invalid=$valid | ConvertTo-Json -Depth 8 | ConvertFrom-Json
    $invalid.issues=@([pscustomobject]@{id='D11-QA-001';severity='made-up';title='fixture';reproduction_steps=@('fixture');expected_behavior='fixture';actual_behavior='fixture';evidence=@('fixture')})
    Reject { Assert-Response $invalid }
}
Check 'Final QA gate requires suites and complete coverage records' {
    $qa=$valid | ConvertTo-Json -Depth 8 | ConvertFrom-Json
    $qa.tests=@([pscustomobject]@{name='logic';result='pass'},[pscustomobject]@{name='balance';result='pass'})
    $areas=@('chromium-desktop','chromium-mobile','firefox-desktop','firefox-mobile','webkit-desktop','webkit-mobile','mechanics','economy','win-loss','restart','timer','keyboard','touch','accessibility','subpath-assets','console-network')
    $qa.coverage=@($areas | ForEach-Object { [pscustomobject]@{area=$_;result='pass'} })
    Assert-QACoverage $qa -Final
    $qa.tests[0].result='fail'
    Reject { Assert-QACoverage $qa -Final }
    $qa.tests[0].result='pass'; $qa.coverage=@()
    Reject { Assert-QACoverage $qa -Final }
}

# Offline quota, integrity and resume tests against the real launcher with fake CLIs.
. (Join-Path $PSScriptRoot 'validate-quota.ps1')

$failed=@($results | Where-Object result -eq 'fail').Count
Write-Json (Join-Path $validationRoot 'results.json') @{timestamp=[datetime]::UtcNow.ToString('o');mode='validation_only';model_inference_invocations=0;authentication_checks=0;results=@($results.ToArray());passed=($results.Count-$failed);failed=$failed;limitations=@('No real agent inference or full workflow executed.','Subscription billing and actual runtime permission enforcement are not established by help/fixture tests.');evidence=$validationRoot}
Write-Host "Validation evidence: $validationRoot"
if ($failed) { throw "$failed validation checks failed." }
