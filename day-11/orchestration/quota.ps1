# D11-002. Provider-specific subscription limit detection. Pure functions: no process launch, network or inference.
# Only provider-authored records are inspected. Agent messages and tool output are untrusted text and
# may quote limit messages (for example while reviewing this file), so they are never matched.
$FiveHourCeiling = [TimeSpan]::FromMinutes(315)   # five hours plus clock/rounding slack

function Get-Field($Object, [string]$Name) {
    if ($null -ne $Object -and $Object -is [Management.Automation.PSCustomObject] -and $Name -in $Object.PSObject.Properties.Name) { return $Object.$Name }
    return $null
}
function Get-ProviderRecords([string]$Engine, [string]$Stdout) {
    $wanted = $(if ($Engine -eq 'codex') { @('error','turn.failed') } else { @('rate_limit_event','result') })
    $filter = '"type"\s*:\s*"(' + (($wanted | ForEach-Object { [regex]::Escape($_) }) -join '|') + ')"'
    foreach ($line in ($Stdout -split '\r?\n')) {
        if ($line -notmatch $filter) { continue }
        try { $record = $line | ConvertFrom-Json } catch { continue }
        # The regex is only a prefilter; the top-level type decides.
        if ((Get-Field $record 'type') -in $wanted) { $record }
    }
}
function Get-ClaudeEnvelope([string]$Stdout) {
    $found = @(Get-ProviderRecords 'claude' $Stdout | Where-Object { $_.type -eq 'result' })
    if ($found.Count -ne 1) { throw 'Claude did not return exactly one result envelope.' }
    return $found[0]
}
function Get-ProviderFailureText([string]$Engine, $Execution) {
    $messages = @(foreach ($record in @(Get-ProviderRecords $Engine $Execution.Stdout)) {
        if ($record.type -eq 'error') { Get-Field $record 'message' }
        elseif ($record.type -eq 'turn.failed') { Get-Field (Get-Field $record 'error') 'message' }
        elseif ($record.type -eq 'result' -and (Get-Field $record 'is_error')) { Get-Field $record 'result' }
    })
    return ((@($messages) + @($Execution.Stderr) | Where-Object { $_ } | Select-Object -Unique) -join "`n")
}
function Test-PlausibleReset([datetime]$Reset, [datetime]$Now) {
    return ($Reset -ge $Now.AddMinutes(-60) -and $Reset -le $Now.AddDays(32))
}
function ConvertFrom-ResetEpoch($Value, [datetime]$Now) {
    $number = 0.0
    if ($null -eq $Value -or -not [double]::TryParse([string]$Value, [Globalization.NumberStyles]::Float, [Globalization.CultureInfo]::InvariantCulture, [ref]$number)) { return $null }
    if ($number -gt 100000000000) { $number = $number / 1000 }   # tolerate milliseconds
    if ($number -le 0 -or $number -gt 100000000000) { return $null }
    $reset = (New-Object datetime(1970,1,1,0,0,0,[DateTimeKind]::Utc)).AddSeconds($number)
    if (Test-PlausibleReset $reset $Now) { return $reset }
    return $null
}
function Test-LocalZoneName([string]$Name) {
    # Windows PowerShell 5.1 cannot resolve IANA names. Accept only names known to equal this
    # machine's zone; anything else makes the reset time unknown, which stops the run.
    $known = @{
        'Eastern Standard Time'=@('America/New_York','America/Detroit','America/Toronto'); 'Central Standard Time'=@('America/Chicago')
        'Mountain Standard Time'=@('America/Denver'); 'US Mountain Standard Time'=@('America/Phoenix'); 'Pacific Standard Time'=@('America/Los_Angeles')
        'UTC'=@('UTC','Etc/UTC')
    }
    $id = [TimeZoneInfo]::Local.Id
    return ($known.ContainsKey($id) -and $Name -in $known[$id])
}
function ConvertFrom-ResetText([string]$Text, [datetime]$Now) {
    # Codex: "try again at 3:45 PM" or "try again at Dec 25th, 2026 3:45 PM" (local time).
    # Claude: "resets 3pm (America/New_York)" or "resets Dec 25 at 3pm (...)". Unrecognized text returns null.
    $time = '(?:[A-Z][a-z]{2} \d{1,2}(?:st|nd|rd|th)?,?(?: \d{4},?)?(?: at)? )?\d{1,2}(?::\d{2})? ?[AaPp][Mm]'
    $match = [regex]::Match($Text, "(?:[Tt]ry again at|resets(?: at)?) (?<when>$time)(?: \((?<zone>[A-Za-z_/+\-0-9]+)\))?")
    if (-not $match.Success) { return $null }
    if ($match.Groups['zone'].Success -and -not (Test-LocalZoneName $match.Groups['zone'].Value)) { return $null }
    $when = $match.Groups['when'].Value -replace '(?<=\d)(st|nd|rd|th)','' -replace ' at ',' ' -replace ',','' -replace ' ?([AaPp][Mm])$',' $1' -replace '\s+',' '
    $culture = [Globalization.CultureInfo]::InvariantCulture
    $style = [Globalization.DateTimeStyles]::None
    $localNow = $Now.ToLocalTime()
    $value = [datetime]::MinValue
    if ([datetime]::TryParseExact($when, [string[]]@('h tt','h:mm tt'), $culture, $style, [ref]$value)) {
        $local = $localNow.Date + $value.TimeOfDay
        # Displayed minutes are truncated, so a time just behind the clock means "now", not tomorrow.
        if ($local -lt $localNow.AddMinutes(-5)) { $local = $local.AddDays(1) }
        elseif ($local -gt $localNow.AddHours(24).AddMinutes(-5)) { $local = $local.AddDays(-1) }
    } elseif ([datetime]::TryParseExact($when, [string[]]@('MMM d yyyy h tt','MMM d yyyy h:mm tt'), $culture, $style, [ref]$value)) {
        $local = $value
    } elseif ([datetime]::TryParseExact(($when -replace '^(\w+ \d+) ', ('$1 ' + $localNow.Year + ' ')), [string[]]@('MMM d yyyy h tt','MMM d yyyy h:mm tt'), $culture, $style, [ref]$value)) {
        $local = $value
        if ($local -lt $localNow.AddDays(-1)) { $local = $local.AddYears(1) }
    } else { return $null }
    $reset = [datetime]::SpecifyKind($local, [DateTimeKind]::Local).ToUniversalTime()
    if (Test-PlausibleReset $reset $Now) { return $reset }
    return $null
}
function New-QuotaSignal([string]$Provider, [string]$Kind, [string]$Window, $ResetAt, [string]$Source) {
    return [pscustomobject]@{ provider=$Provider; kind=$Kind; window=$Window; reset_at=$ResetAt; source=$Source }
}
function Test-PaidOverage([string]$Engine, $Execution) {
    if ($Engine -ne 'claude') { return $false }
    return (@(Get-ProviderRecords 'claude' $Execution.Stdout | Where-Object { $_.type -eq 'rate_limit_event' -and (Get-Field (Get-Field $_ 'rate_limit_info') 'isUsingOverage') -eq $true }).Count -gt 0)
}
function Get-QuotaSignal([string]$Engine, $Execution, [datetime]$Now) {
    # Returns null unless the provider itself refused the request for a usage/spending limit.
    $records = @(Get-ProviderRecords $Engine $Execution.Stdout)
    $failed = $Execution.ExitCode -ne 0 -or @($records | Where-Object { $_.type -eq 'turn.failed' -or ($_.type -eq 'result' -and (Get-Field $_ 'is_error')) }).Count -gt 0
    if (-not $failed) { return $null }
    if ($Engine -eq 'claude') {
        $rejected = @($records | Where-Object { $_.type -eq 'rate_limit_event' } | ForEach-Object { Get-Field $_ 'rate_limit_info' } | Where-Object { (Get-Field $_ 'status') -eq 'rejected' })
        if ($rejected.Count) {
            # The most restrictive refused window decides: a weekly refusal is not cured by a five-hour reset.
            foreach ($info in $rejected) { $type=[string](Get-Field $info 'rateLimitType'); if ($type -eq 'overage' -or (Get-Field $info 'errorCode') -eq 'credits_required') { return New-QuotaSignal $Engine 'spending' $type $null 'rate_limit_event' } }
            foreach ($info in $rejected) { $type=[string](Get-Field $info 'rateLimitType'); if ($type -like 'seven_day*') { return New-QuotaSignal $Engine 'weekly' $type (ConvertFrom-ResetEpoch (Get-Field $info 'resetsAt') $Now) 'rate_limit_event' } }
            $last = $rejected[-1]; $type=[string](Get-Field $last 'rateLimitType')
            return New-QuotaSignal $Engine $(if ($type -eq 'five_hour') { 'temporary' } else { 'unknown' }) $type (ConvertFrom-ResetEpoch (Get-Field $last 'resetsAt') $Now) 'rate_limit_event'
        }
    }
    $text = Get-ProviderFailureText $Engine $Execution
    # Codex's ordinary limit text also offers to "purchase more credits", so match only exhaustion.
    if ($text -match '(?i)(out of (usage )?credits|out of extra usage|usage credits required|credits_required|credits_depleted|credit balance is too low|insufficient_quota|quota exceeded|quota_exceeded|spend(ing)?[ _](limit|cap))') { return New-QuotaSignal $Engine 'spending' 'credits_or_spend' $null 'message' }
    if ($text -notmatch '(?i)(hit your [a-z0-9 .\-]{0,40}limit|limit reached|usage_limit_reached|rate_limit_exceeded|rate_limit_error)') { return $null }
    $reset = ConvertFrom-ResetText $text $Now
    if ($text -match '(?i)(hit your (weekly|opus|sonnet)[a-z ]* limit|weekly (usage )?limit)') { return New-QuotaSignal $Engine 'weekly' 'named_in_message' $reset 'message' }
    if ($text -match '(?i)hit your session limit') { return New-QuotaSignal $Engine 'temporary' 'session' $reset 'message' }
    if ($null -eq $reset) { return New-QuotaSignal $Engine 'unknown' 'unspecified' $null 'message' }
    # Codex does not name the window. A reset further out than five hours cannot be the short window.
    if (($reset - $Now) -gt $FiveHourCeiling) { return New-QuotaSignal $Engine 'weekly' 'longer_than_five_hours' $reset 'message' }
    return New-QuotaSignal $Engine 'temporary' 'inferred_from_reset_time' $reset 'message'
}
function Get-QuotaDecision($Signal, [datetime]$Now, [datetime]$Deadline, [int]$BufferSeconds, [int]$WaitsUsed, [int]$MaxWaits) {
    $stop = { param($Reason) [pscustomobject]@{ action='stop'; reason=$Reason; resume_at=$null } }
    if ($Signal.kind -eq 'spending') { return & $stop "$($Signal.provider) needs paid credits or has reached a spending limit; zero incremental spend is authorized." }
    if ($Signal.kind -eq 'weekly') { return & $stop "$($Signal.provider) weekly or longer usage limit exhausted." }
    if ($Signal.kind -ne 'temporary') { return & $stop "$($Signal.provider) reported a usage limit whose type or reset time is not recognized." }
    if ($null -eq $Signal.reset_at) { return & $stop "$($Signal.provider) usage limit reset time is unknown." }
    if ($WaitsUsed -ge $MaxWaits) { return & $stop "Quota wait limit ($MaxWaits per run) reached." }
    $resume = $(if ($Signal.reset_at -gt $Now) { $Signal.reset_at } else { $Now }).AddSeconds($BufferSeconds)
    if ($resume -ge $Deadline) { return & $stop "$($Signal.provider) usage limit resets after the original run deadline." }
    return [pscustomobject]@{ action='wait'; reason="$($Signal.provider) temporary usage limit; waiting for reset."; resume_at=$resume }
}
function Wait-Until([datetime]$Until, [datetime]$Deadline) {
    # Wall-clock comparison in short sleeps: Ctrl+C stays responsive and system sleep cannot extend the deadline.
    while ([datetime]::UtcNow -lt $Until) {
        if ([datetime]::UtcNow -ge $Deadline) { break }
        $left = ($Until - [datetime]::UtcNow).TotalMilliseconds
        Start-Sleep -Milliseconds ([int][Math]::Max(50,[Math]::Min(15000,$left)))
    }
    if ([datetime]::UtcNow -ge $Deadline) { throw 'Six-hour/shared deadline reached while waiting for quota reset.' }
}
