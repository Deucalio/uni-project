# MoodSync – face-api.js Model Setup Script
# Run this script ONCE before starting the app to download the required AI models.
# Usage: PowerShell -ExecutionPolicy Bypass -File setup-models.ps1

$modelsDir = Join-Path $PSScriptRoot "public\models"
New-Item -ItemType Directory -Force -Path $modelsDir | Out-Null
Write-Host "📁 Models directory: $modelsDir" -ForegroundColor Cyan

$baseUrl = "https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights"

$files = @(
  "tiny_face_detector_model-weights_manifest.json",
  "tiny_face_detector_model-shard1",
  "face_expression_recognition_model-weights_manifest.json",
  "face_expression_recognition_model-shard1"
)

Write-Host "`n🤖 Downloading face-api.js models..." -ForegroundColor Yellow

foreach ($file in $files) {
  $dest = Join-Path $modelsDir $file
  if (Test-Path $dest) {
    Write-Host "  ✅ $file (already exists, skipping)" -ForegroundColor Green
    continue
  }
  Write-Host "  ⬇️  Downloading $file..." -ForegroundColor White
  try {
    Invoke-WebRequest -Uri "$baseUrl/$file" -OutFile $dest -UseBasicParsing
    Write-Host "  ✅ $file" -ForegroundColor Green
  } catch {
    Write-Host "  ❌ Failed to download $file" -ForegroundColor Red
    Write-Host "     Error: $_" -ForegroundColor DarkRed
  }
}

Write-Host "`n✨ Setup complete! Run 'npm run dev' to start MoodSync." -ForegroundColor Cyan
Write-Host "   Then open http://localhost:3000 in your browser." -ForegroundColor Cyan
