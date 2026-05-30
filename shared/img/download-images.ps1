# Dingsheng - Download all images
# Right-click this file and choose "Run with PowerShell"

$base = Split-Path -Parent $MyInvocation.MyCommand.Path

$images = @(
    @{ url = "https://plastic-dingsheng.com/wp-content/uploads/2024/01/41-4.jpg";                                           dest = "factory\silicone-press.jpg" },
    @{ url = "https://plastic-dingsheng.com/wp-content/uploads/2024/01/IMG_20240103_1009521-4-1024x575.jpg";                dest = "factory\injection-machines.jpg" },
    @{ url = "https://plastic-dingsheng.com/wp-content/uploads/2024/01/%E4%B8%80%E6%A5%BC%E6%B2%B9%E5%8E%8B%E8%BD%A6%E9%97%B4-1-7.jpg"; dest = "factory\hydraulic-press.jpg" },
    @{ url = "https://plastic-dingsheng.com/wp-content/uploads/2024/01/IMG_20240103_094943-1024x523.jpg";                   dest = "factory\factory-floor.jpg" },
    @{ url = "https://plastic-dingsheng.com/wp-content/uploads/2024/01/%E4%B8%80%E6%A5%BC%E7%82%BC%E8%83%B6%E6%88%BF-2-3.jpg"; dest = "factory\mixing-room.jpg" },
    @{ url = "https://plastic-dingsheng.com/wp-content/uploads/2024/01/%E4%BA%8C%E6%A5%BC%E5%8D%B0%E5%88%B7%E9%83%A8-2-4.jpg"; dest = "factory\printing-dept.jpg" },
    @{ url = "https://plastic-dingsheng.com/wp-content/uploads/2024/03/0307_%E5%89%AF%E6%9C%AC-1-1024x686.jpg";             dest = "products\product-hero.jpg" },
    @{ url = "https://plastic-dingsheng.com/wp-content/uploads/2024/01/IMG_2024_01_19_135802664-4-1024x576.jpg";            dest = "products\workers.jpg" },
    @{ url = "https://plastic-dingsheng.com/wp-content/uploads/2023/12/ISO-%E8%8B%B1%E6%96%87_%E5%89%AF%E6%9C%AC23-1024x881.jpg"; dest = "certs\iso-9001.jpg" }
)

$headers = @{ "User-Agent" = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36" }

foreach ($img in $images) {
    $dest = Join-Path $base $img.dest
    $name = Split-Path $dest -Leaf
    Write-Host "Downloading $name ..." -NoNewline
    try {
        Invoke-WebRequest -Uri $img.url -OutFile $dest -Headers $headers -TimeoutSec 30
        $size = (Get-Item $dest).Length
        Write-Host "  OK ($size bytes)" -ForegroundColor Green
    } catch {
        Write-Host "  FAILED: $_" -ForegroundColor Red
    }
}

Write-Host ""
Write-Host "Done! Press any key to close..." -ForegroundColor Cyan
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
