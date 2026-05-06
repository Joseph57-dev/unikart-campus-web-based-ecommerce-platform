$ErrorActionPreference = "Stop"

$packageDir = "lambda_build"
$zipFile = "function.zip"

if (Test-Path $packageDir) {
  Remove-Item -Recurse -Force $packageDir
}

if (Test-Path $zipFile) {
  Remove-Item -Force $zipFile
}

New-Item -ItemType Directory -Path $packageDir | Out-Null
python -m pip install -r requirements.txt -t $packageDir
Copy-Item -Recurse app "$packageDir\app"
Copy-Item requirements.txt "$packageDir\requirements.txt"

Push-Location $packageDir
Compress-Archive -Path * -DestinationPath "..\$zipFile" -Force
Pop-Location

Write-Host "Created $zipFile. Upload this file to AWS Lambda."
Write-Host "Handler: app.main.handler"
