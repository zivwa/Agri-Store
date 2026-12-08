[CmdletBinding()]
param([ValidateRange(1, 65535)][int]$Port = 8081)

$ErrorActionPreference = "Stop"
Push-Location $PSScriptRoot
try {
    $jar = "target/agristore-backend-0.1.0.jar"
    if (!(Test-Path -LiteralPath $jar)) {
        throw "Build the backend with mvn package using JDK 25 before starting it."
    }

    if (!$env:GOOGLE_APPLICATION_CREDENTIALS) {
        $env:GOOGLE_APPLICATION_CREDENTIALS = (Resolve-Path -LiteralPath "data/firebase-service-account.json").Path
    }
    $env:PORT = "$Port"
    $env:BIND_ADDRESS = "127.0.0.1"
    $env:AUTH_MODE = "firebase-commerce"
    $env:FIREBASE_ENABLED = "true"
    $env:FIREBASE_PROJECT_ID = "agristore-dev"
    $env:FIRESTORE_DATABASE_ID = "default"
    $env:FIRESTORE_STORE = "storefront-v2"
    $env:FIREBASE_STORAGE_BUCKET = "agristore-dev"
    $env:CATALOG_SOURCE = "local"
    $env:TEST_PAYMENTS = "false"
    $env:SEED_STOREFRONT = "false"

    $java = if ($env:JAVA_HOME) { Join-Path $env:JAVA_HOME "bin\java.exe" } else { "java.exe" }
    & $java -jar $jar --logging.level.org.springframework.boot.autoconfigure.security=ERROR
    exit $LASTEXITCODE
} finally {
    Pop-Location
}
