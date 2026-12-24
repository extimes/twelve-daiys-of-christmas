Local verification infrastructure (D11-004)
=========================================

No packages or browser downloads are required. Windows PowerShell 5.1, existing
Node with the built-in WebSocket API, and existing Chrome/Edge are expected.
The authoritative invocation is from day-11, with an already existing run stage:

```powershell
./orchestration/runtime/verify.ps1 -Deadline ([datetime]'2026-12-23T10:03:17.4584591Z') -EvidenceDirectory (Join-Path (Get-Location) 'evidence/runs/20261223T040317458Z-174683c8/01-devops-setup-c0')
```

That deadline belongs to the recorded run and must not be extended for that run.
Future separately authorized runs require their own shared deadline and fresh
evidence directory. Do not overwrite historical logs. All child invocations use
the existing process.ps1 Windows kill-on-close job runner and a maximum of 120
seconds each, limited further by the shared deadline. A timeout stops the runner.
Authentication, permission or spending errors require stopping without retry.

Inventory checks only module resolution and conventional browser/cache paths.
It does not search personal browser profiles, credentials or authentication.
The existing logic and balance tests run unchanged, with separate command metadata,
stdout and stderr. Balance output is simulated, not manual browser play.

The dependency-free browser adapter uses Chromium DevTools Protocol over loopback.
Its static server binds only 127.0.0.1 on an ephemeral port and serves the game at
/day-11/ to exercise relative assets. The fresh browser profile stays in the run
stage. Default sandbox and certificate protections remain enabled. Background
network features are disabled, external DNS is blocked, and page requests outside
the loopback origin are refused. No production assets or scripts are rewritten.
Browser and server cleanup runs on failure; the outer process job reaps descendants.

Intended smoke coverage: desktop 1280x900 and mobile 360x800, introductory Enter
activation on desktop, touch taps on mobile, manual make/wrap/load and earned
coins, images, overflow, console errors and network failures, plus screenshots.
No full browser win/loss, restart, visibility pause, real-time ten minute check,
touch hold/cancel, visual accessibility or real-device pass is implied. Firefox
and WebKit require separately available engines/adapters; absent engines are
blocked coverage. Playwright is inventoried but never downloaded. WebKit automation
would not establish real Safari or iPhone compatibility.

Current recorded setup: inventory, logic (27/27) and all six simulated balance
strategies completed. Chrome emitted a registry diagnostic (result 5) during
startup. The harness stopped that attempt, recorded blocked desktop/mobile
coverage, and cleaned up without retrying or launching Edge. Firefox, WebKit,
Playwright packages and standard Playwright caches were unavailable at the
inventoried paths. No browser scenario ran. These are coverage gaps; bounded
setup is complete. The diagnostic does not establish the cause of the prior
run's DevTools timeout. Browser startup diagnostics are now retained even on
failure; infrastructure unavailability returns zero with explicit blocked matrix
entries, while gameplay assertion failures return nonzero. A zero harness exit
code alone never establishes browser coverage. Read browser-report.json.

ci/verify.yml is an inactive template outside .github/workflows, with its job
also disabled. It uses only a pre-provisioned self-hosted Windows environment;
there are no checkout, install, deployment or publication steps. No CI ran.
