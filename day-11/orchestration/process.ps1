# D11-002. Shared Windows native-process runner. No shell command interpolation.
Set-StrictMode -Version Latest

function Initialize-ProcessJob {
    if (-not ('DeliveryProcessJobV1' -as [type])) {
        Add-Type -TypeDefinition @'
using System;
using System.ComponentModel;
using System.Diagnostics;
using System.Runtime.InteropServices;
public sealed class DeliveryProcessJobV1 : IDisposable {
    [StructLayout(LayoutKind.Sequential)] struct Basic {
        public long processTime, jobTime; public uint flags;
        public UIntPtr minWork, maxWork; public uint activeLimit;
        public UIntPtr affinity; public uint priority, scheduling;
    }
    [StructLayout(LayoutKind.Sequential)] struct IO {
        public ulong readOps, writeOps, otherOps, readBytes, writeBytes, otherBytes;
    }
    [StructLayout(LayoutKind.Sequential)] struct Extended {
        public Basic basic; public IO io;
        public UIntPtr processMemory, jobMemory, peakProcess, peakJob;
    }
    [DllImport("kernel32.dll", CharSet=CharSet.Unicode, SetLastError=true)]
    static extern IntPtr CreateJobObject(IntPtr attributes, string name);
    [DllImport("kernel32.dll", SetLastError=true)]
    static extern bool SetInformationJobObject(IntPtr job, int cls, ref Extended info, uint length);
    [DllImport("kernel32.dll", SetLastError=true)]
    static extern bool AssignProcessToJobObject(IntPtr job, IntPtr process);
    [DllImport("kernel32.dll")] static extern bool CloseHandle(IntPtr handle);
    IntPtr handle;
    public DeliveryProcessJobV1(Process process) {
        handle = CreateJobObject(IntPtr.Zero, null);
        if (handle == IntPtr.Zero) throw new Win32Exception();
        Extended info = new Extended(); info.basic.flags = 0x2000; // KILL_ON_JOB_CLOSE
        if (!SetInformationJobObject(handle, 9, ref info, (uint)Marshal.SizeOf(info))) {
            int error=Marshal.GetLastWin32Error(); Dispose(); throw new Win32Exception(error);
        }
        if (!AssignProcessToJobObject(handle, process.Handle)) {
            int error=Marshal.GetLastWin32Error(); Dispose(); throw new Win32Exception(error);
        }
    }
    public void Dispose() { if (handle != IntPtr.Zero) { CloseHandle(handle); handle=IntPtr.Zero; } }
}
'@
    }
}

function New-ProcessJob([Diagnostics.Process]$Process) {
    return New-Object DeliveryProcessJobV1($Process)
}

function ConvertTo-NativeArgument([AllowEmptyString()][string]$Value) {
    # CommandLineToArgvW / CRT quoting, including trailing slashes and embedded quotes.
    if ($Value -ne '' -and $Value -notmatch '[\s"]') { return $Value }
    $escaped = [regex]::Replace($Value, '(\\*)"', '$1$1\"')
    $escaped = [regex]::Replace($escaped, '(\\+)$', '$1$1')
    return '"' + $escaped + '"'
}

function Stop-ProcessTree([Diagnostics.Process]$Process) {
    if (-not $Process.HasExited) {
        $killer = New-Object Diagnostics.ProcessStartInfo
        $killer.FileName = Join-Path $env:SystemRoot 'System32/taskkill.exe'
        $killer.Arguments = '/PID ' + $Process.Id + ' /T /F'
        $killer.UseShellExecute = $false
        $killer.CreateNoWindow = $true
        $killer.RedirectStandardOutput = $true
        $killer.RedirectStandardError = $true
        $kill = [Diagnostics.Process]::Start($killer)
        $out = $kill.StandardOutput.ReadToEndAsync()
        $err = $kill.StandardError.ReadToEndAsync()
        if (-not $kill.WaitForExit(10000)) { throw 'Process-tree termination timed out. Inspect locally; no further dispatch.' }
        if ($kill.ExitCode -ne 0 -and -not $Process.HasExited) { throw 'Process-tree termination failed. Inspect locally; no further dispatch.' }
        $kill.Dispose()
        if (-not $Process.WaitForExit(5000)) { throw 'Child still running after termination. No further dispatch.' }
    }
}

function Invoke-LocalProcess {
    param(
        [Parameter(Mandatory)][string]$File,
        [string[]]$ArgumentList = @(),
        [Parameter(Mandatory)][string]$WorkingDirectory,
        [AllowEmptyString()][string]$InputText = '',
        [Parameter(Mandatory)][datetime]$Deadline,
        [ValidateRange(1,1200)][int]$TimeoutSeconds = 1200,
        [string]$LogPrefix
    )
    if ([datetime]::UtcNow -ge $Deadline) { throw 'Shared run deadline reached before dispatch.' }
    $info = New-Object Diagnostics.ProcessStartInfo
    $info.FileName = $File
    $info.Arguments = (($ArgumentList | ForEach-Object { ConvertTo-NativeArgument $_ }) -join ' ')
    $info.WorkingDirectory = $WorkingDirectory
    $info.UseShellExecute = $false
    $info.CreateNoWindow = $true
    $info.RedirectStandardInput = $true
    $info.RedirectStandardOutput = $true
    $info.RedirectStandardError = $true
    $info.StandardOutputEncoding = New-Object Text.UTF8Encoding($false)
    $info.StandardErrorEncoding = New-Object Text.UTF8Encoding($false)
    $process = New-Object Diagnostics.Process
    $process.StartInfo = $info
    $started = [datetime]::UtcNow
    $timedOut = $false
    $exitCode = $null
    $stdout = $null
    $stderr = $null
    $launched = $false
    $job = $null
    try {
        Initialize-ProcessJob
        if (-not $process.Start()) { throw 'Child process did not start.' }
        $launched = $true
        # Fail closed if Windows cannot assign the child to a kill-on-close job.
        # Assignment happens before supplying the model prompt.
        $job = New-ProcessJob $process
        $stdout = $process.StandardOutput.ReadToEndAsync()
        $stderr = $process.StandardError.ReadToEndAsync()
        # .NET Framework/Windows PowerShell 5.1 lacks StandardInputEncoding.
        $inputBytes = [Text.Encoding]::UTF8.GetBytes($InputText)
        $inputTask = $process.StandardInput.BaseStream.WriteAsync($inputBytes,0,$inputBytes.Length)
        $inputClosed = $false
        $childDeadline = $started.AddSeconds($TimeoutSeconds)
        if ($Deadline -lt $childDeadline) { $childDeadline = $Deadline }
        while (-not $process.WaitForExit(250)) {
            if (-not $inputClosed -and $inputTask.IsCompleted) {
                $null = $inputTask.GetAwaiter().GetResult()
                $process.StandardInput.Close()
                $inputClosed = $true
            }
            if ([datetime]::UtcNow -ge $childDeadline) {
                $timedOut = $true
                $job.Dispose()
                Stop-ProcessTree $process
                break
            }
        }
        $exitCode = $process.ExitCode
        # Also reap background descendants after a normally exiting CLI.
        $job.Dispose()
        if (-not $stdout.Wait(5000) -or -not $stderr.Wait(5000)) { throw 'Child output did not close after process-tree cleanup.' }
        return [pscustomobject]@{
            ExitCode = $exitCode
            TimedOut = $timedOut
            Stdout = $stdout.GetAwaiter().GetResult()
            Stderr = $stderr.GetAwaiter().GetResult()
        }
    } finally {
        if ($null -ne $job) { $job.Dispose() }
        if ($launched -and -not $process.HasExited) { Stop-ProcessTree $process }
        if ($LogPrefix) {
            $utf8 = New-Object Text.UTF8Encoding($false)
            # Raw local agent logs: never upload. Auth checks do not use LogPrefix.
            if ($null -ne $stdout -and $stdout.IsCompleted) { [IO.File]::WriteAllText($LogPrefix + '.stdout.log', $stdout.GetAwaiter().GetResult(), $utf8) }
            if ($null -ne $stderr -and $stderr.IsCompleted) { [IO.File]::WriteAllText($LogPrefix + '.stderr.log', $stderr.GetAwaiter().GetResult(), $utf8) }
            $meta = @{
                executable = $File; arguments = $ArgumentList; pid = $(if ($launched) { $process.Id } else { $null })
                started_at = $started.ToString('o'); ended_at = [datetime]::UtcNow.ToString('o')
                exit_code = $exitCode; timed_out = $timedOut
            }
            [IO.File]::WriteAllText($LogPrefix + '.invocation.json', ($meta | ConvertTo-Json -Depth 6), $utf8)
        }
        $process.Dispose()
    }
}

function Resolve-LocalCli {
    $shim = (Get-Command codex.cmd -ErrorAction Stop).Source
    $entry = Join-Path (Split-Path $shim) 'node_modules/@openai/codex/bin/codex.js'
    if (-not (Test-Path -LiteralPath $entry -PathType Leaf)) { throw 'Installed Codex npm entry point not found; stop rather than guess a shell command.' }
    return @{
        Node = (Get-Command node.exe -ErrorAction Stop).Source
        CodexEntry = $entry
        Claude = (Get-Command claude.exe -ErrorAction Stop).Source
    }
}
