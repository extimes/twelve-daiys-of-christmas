# Minimal static server for this folder. Needs nothing beyond Windows PowerShell.
#   powershell -ExecutionPolicy Bypass -File serve.ps1 [-Port 8010]
param([int]$Port = 8010, [string]$Root = $PSScriptRoot)
$Root = [IO.Path]::GetFullPath($Root).TrimEnd('\') + '\'
$types = @{ '.html'='text/html; charset=utf-8'; '.css'='text/css; charset=utf-8'; '.js'='text/javascript; charset=utf-8'; '.webp'='image/webp' }
$listener = New-Object Net.HttpListener
$listener.Prefixes.Add("http://localhost:$Port/")
$listener.Start()
Write-Host "Santa's Workshop: http://localhost:$Port/   (Ctrl+C to stop)"
try {
  while ($listener.IsListening) {
    $wait = $listener.GetContextAsync()
    while (-not $wait.AsyncWaitHandle.WaitOne(200)) { }   # short waits keep Ctrl+C responsive
    $context = $wait.Result
    $response = $context.Response
    try {
      $relative = [Uri]::UnescapeDataString($context.Request.Url.AbsolutePath).TrimStart('/')
      $file = [IO.Path]::GetFullPath((Join-Path $Root $relative))
      if (Test-Path -LiteralPath $file -PathType Container) { $file = Join-Path $file 'index.html' }
      $inside = $file.StartsWith($Root, [StringComparison]::OrdinalIgnoreCase)
      if ($inside -and (Test-Path -LiteralPath $file -PathType Leaf)) {
        $bytes = [IO.File]::ReadAllBytes($file)
        $type = $types[[IO.Path]::GetExtension($file).ToLower()]
        $response.ContentType = $(if ($type) { $type } else { 'application/octet-stream' })
        $response.Headers.Add('Cache-Control', 'no-store')
        $response.ContentLength64 = $bytes.Length
        $response.OutputStream.Write($bytes, 0, $bytes.Length)
      } else { $response.StatusCode = 404 }
    } catch { Write-Host "Request failed: $_" }
    finally { $response.Close() }
  }
} finally { $listener.Close() }
