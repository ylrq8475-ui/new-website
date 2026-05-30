param(
    [Parameter(Mandatory = $true)]
    [string]$RemoteHost,

    [Parameter(Mandatory = $true)]
    [string]$KeyPath,

    [string]$User = "ubuntu",
    [string]$Domain = "plastic-dingsheng.com www.plastic-dingsheng.com",
    [string]$SiteDir = "/var/www/dingsheng",
    [string]$RemoteTempDir = "/tmp/dingsheng-deploy"
)

$ErrorActionPreference = "Stop"

$sshExe = "C:\Windows\System32\OpenSSH\ssh.exe"
$scpExe = "C:\Windows\System32\OpenSSH\scp.exe"
$sshCommonArgs = @(
    "-o", "StrictHostKeyChecking=no"
)

if (-not (Test-Path -LiteralPath $KeyPath)) {
    throw "SSH key not found: $KeyPath"
}

$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$stagingDir = Join-Path $projectRoot (".deploy-staging-" + (Get-Date -Format "yyyyMMddHHmmss"))

New-Item -ItemType Directory -Path $stagingDir | Out-Null
Copy-Item -Path (Join-Path $projectRoot "*.html") -Destination $stagingDir
Copy-Item -LiteralPath (Join-Path $projectRoot "shared") -Destination $stagingDir -Recurse

if (Test-Path -LiteralPath (Join-Path $projectRoot "uploads")) {
    Copy-Item -LiteralPath (Join-Path $projectRoot "uploads") -Destination $stagingDir -Recurse
}

$nginxTemplatePath = Join-Path $projectRoot "nginx.conf"
$nginxContent = Get-Content -LiteralPath $nginxTemplatePath -Raw
$nginxContent = $nginxContent -replace "server_name\s+example\.com www\.example\.com;", "server_name $Domain;"
$nginxOutPath = Join-Path $stagingDir "nginx.conf"
[System.IO.File]::WriteAllText(
    $nginxOutPath,
    $nginxContent,
    [System.Text.UTF8Encoding]::new($false)
)

& $sshExe @sshCommonArgs -i $KeyPath "$User@$RemoteHost" "mkdir -p $RemoteTempDir"

$itemsToUpload = @(
    (Join-Path $stagingDir "*.html"),
    (Join-Path $stagingDir "shared"),
    (Join-Path $stagingDir "nginx.conf")
)

if (Test-Path -LiteralPath (Join-Path $stagingDir "uploads")) {
    $itemsToUpload += (Join-Path $stagingDir "uploads")
}

foreach ($item in $itemsToUpload) {
    & $scpExe @sshCommonArgs -i $KeyPath -r $item "${User}@${RemoteHost}:${RemoteTempDir}/"
}

$remoteScript = @"
set -e
if ! command -v nginx >/dev/null 2>&1; then
  export DEBIAN_FRONTEND=noninteractive
  sudo apt-get update
  sudo apt-get install -y nginx
fi
sudo systemctl stop apache2 2>/dev/null || true
sudo systemctl disable apache2 2>/dev/null || true
sudo mkdir -p '$SiteDir'
sudo cp -r '$RemoteTempDir'/*.html '$SiteDir'/ 2>/dev/null || true
sudo rm -rf '$SiteDir/shared'
sudo cp -r '$RemoteTempDir/shared' '$SiteDir/'
if [ -d '$RemoteTempDir/uploads' ]; then
  sudo rm -rf '$SiteDir/uploads'
  sudo cp -r '$RemoteTempDir/uploads' '$SiteDir/'
fi
sudo chown -R www-data:www-data '$SiteDir'
sudo chmod -R 755 '$SiteDir'
sudo cp '$RemoteTempDir/nginx.conf' /etc/nginx/sites-available/dingsheng
if [ ! -L /etc/nginx/sites-enabled/dingsheng ]; then
  sudo ln -s /etc/nginx/sites-available/dingsheng /etc/nginx/sites-enabled/dingsheng
fi
if [ -L /etc/nginx/sites-enabled/default ]; then
  sudo rm /etc/nginx/sites-enabled/default
fi
sudo nginx -t
sudo systemctl enable nginx
sudo systemctl restart nginx
"@

$remoteScript | & $sshExe @sshCommonArgs -i $KeyPath "$User@$RemoteHost" "bash -s"

Write-Host ""
Write-Host "Deploy complete."
Write-Host "Host: $RemoteHost"
Write-Host "Domain: $Domain"
Write-Host "SiteDir: $SiteDir"
