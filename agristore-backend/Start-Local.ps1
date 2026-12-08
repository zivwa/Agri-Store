$ErrorActionPreference = "Stop"
Push-Location $PSScriptRoot
try {
    $jar = "target/agristore-backend-0.1.0.jar"
    if (!(Test-Path -LiteralPath $jar)) {
        throw "Build the backend with mvn package using JDK 25 before starting it."
    }

    $env:PORT = "8081"
    $env:BIND_ADDRESS = "127.0.0.1"
    $env:AUTH_MODE = "local"
    $env:FIREBASE_ENABLED = "false"
    $env:CATALOG_SOURCE = "local"
    $env:TEST_PAYMENTS = "false"
    $env:SEED_STOREFRONT = "true"

    if (!$env:ADMIN_EMAIL -and !$env:ADMIN_PASSWORD) {
        $credentialsPath = "data/local-admin.json"
        if (!(Test-Path -LiteralPath $credentialsPath)) {
            New-Item -ItemType Directory -Force "data" | Out-Null
            $random = New-Object byte[] 24
            $generator = [Security.Cryptography.RandomNumberGenerator]::Create()
            try { $generator.GetBytes($random) } finally { $generator.Dispose() }
            @{
                email = "admin@agristore.local"
                password = [Convert]::ToBase64String($random)
            } | ConvertTo-Json | Set-Content -LiteralPath $credentialsPath
        }
        $credentials = Get-Content -LiteralPath $credentialsPath -Raw | ConvertFrom-Json
        $env:ADMIN_EMAIL = $credentials.email
        $env:ADMIN_PASSWORD = $credentials.password
    }

    Write-Host "AgriStore local API at http://127.0.0.1:8081/api/v1"
    $java = if ($env:JAVA_HOME) { Join-Path $env:JAVA_HOME "bin\java.exe" } else { "java.exe" }
    & $java -jar $jar --logging.level.org.springframework.boot.autoconfigure.security=ERROR
} finally {
    Pop-Location
}
