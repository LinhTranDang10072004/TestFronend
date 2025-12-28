# Script tự động tạo index.html từ index.csr.html sau khi build
# Chạy sau mỗi lần ng build --configuration production

$browserPath = "dist\baitapfronend\browser"
$csrHtml = "$browserPath\index.csr.html"
$html = "$browserPath\index.html"

if (Test-Path $csrHtml) {
    if (-not (Test-Path $html)) {
        Copy-Item $csrHtml $html
        Write-Host "✓ Created index.html from index.csr.html" -ForegroundColor Green
    } else {
        Write-Host "✓ index.html already exists" -ForegroundColor Yellow
    }
} else {
    Write-Host "✗ index.csr.html not found!" -ForegroundColor Red
}

