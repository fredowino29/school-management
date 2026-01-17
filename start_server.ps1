# Simple PowerShell HTTP Server
$port = 8080
$server = New-Object System.Net.HttpListener
$server.Prefixes.Add("http://localhost:$port/")

try {
    $server.Start()
    Write-Host "Server started at http://localhost:$port/"
    
    while ($server.IsListening) {
        $context = $server.GetContext()
        $request = $context.Request
        $response = $context.Response
        
        Write-Host "Request: $($request.Url)"
        
        # Determine file path
        $filePath = "." + $request.Url.LocalPath
        if ($filePath -eq ".\" -or $filePath -eq "./") {
            $filePath = "./finance.html"
        }
        
        # Check if file exists
        if (Test-Path $filePath) {
            $buffer = [System.IO.File]::ReadAllBytes($filePath)
            $response.ContentLength64 = $buffer.Length
            $response.OutputStream.Write($buffer, 0, $buffer.Length)
        } else {
            $response.StatusCode = 404
            $buffer = [System.Text.Encoding]::UTF8.GetBytes("404 - File not found")
            $response.ContentLength64 = $buffer.Length
            $response.OutputStream.Write($buffer, 0, $buffer.Length)
        }
        
        $response.Close()
    }
} finally {
    $server.Stop()
}