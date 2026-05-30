#!/bin/bash
# ─────────────────────────────────────────────────────────────────
#  Dingsheng Website — 服务器部署脚本
#  在服务器上执行：bash deploy.sh
# ─────────────────────────────────────────────────────────────────

set -e

SITE_DIR="/var/www/dingsheng"
NGINX_CONF="/etc/nginx/sites-available/dingsheng"
NGINX_LINK="/etc/nginx/sites-enabled/dingsheng"

echo "▶  创建网站目录..."
sudo mkdir -p "$SITE_DIR"

echo "▶  复制网站文件..."
sudo cp -r ./*.html "$SITE_DIR/"
sudo cp -r ./shared "$SITE_DIR/"
# 如有 uploads 目录
[ -d ./uploads ] && sudo cp -r ./uploads "$SITE_DIR/"

echo "▶  设置文件权限..."
sudo chown -R www-data:www-data "$SITE_DIR"
sudo chmod -R 755 "$SITE_DIR"

echo "▶  安装 Nginx 配置..."
sudo cp ./nginx.conf "$NGINX_CONF"

# 启用站点
if [ ! -L "$NGINX_LINK" ]; then
    sudo ln -s "$NGINX_CONF" "$NGINX_LINK"
fi

# 如存在默认站点则禁用
[ -L "/etc/nginx/sites-enabled/default" ] && sudo rm /etc/nginx/sites-enabled/default

echo "▶  检测 Nginx 配置语法..."
sudo nginx -t

echo "▶  重启 Nginx..."
sudo systemctl reload nginx

echo ""
echo "✅  部署完成！"
echo "   网站目录: $SITE_DIR"
echo "   Nginx 配置: $NGINX_CONF"
echo ""
echo "   下一步："
echo "   1. 编辑 nginx.conf 中的 server_name，填入你的域名"
echo "   2. 用 certbot 申请免费 SSL：sudo certbot --nginx -d 你的域名"
echo ""
