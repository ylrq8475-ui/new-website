@echo off
REM ============================================================
REM  鼎升网站图片下载脚本
REM  双击运行即可，自动下载所有图片到对应分类文件夹
REM  需要电脑已安装 curl（Windows 10 1803+ 自带）
REM ============================================================

set BASE=%~dp0

echo ===== 下载工厂图片 (factory) =====

curl -sL --max-time 30 -A "Mozilla/5.0" ^
  "https://plastic-dingsheng.com/wp-content/uploads/2024/01/41-4.jpg" ^
  -o "%BASE%factory\silicone-press.jpg"
echo silicone-press.jpg done

curl -sL --max-time 30 -A "Mozilla/5.0" ^
  "https://plastic-dingsheng.com/wp-content/uploads/2024/01/IMG_20240103_1009521-4-1024x575.jpg" ^
  -o "%BASE%factory\injection-machines.jpg"
echo injection-machines.jpg done

curl -sL --max-time 30 -A "Mozilla/5.0" ^
  "https://plastic-dingsheng.com/wp-content/uploads/2024/01/%E4%B8%80%E6%A5%BC%E6%B2%B9%E5%8E%8B%E8%BD%A6%E9%97%B4-1-7.jpg" ^
  -o "%BASE%factory\hydraulic-press.jpg"
echo hydraulic-press.jpg done

curl -sL --max-time 30 -A "Mozilla/5.0" ^
  "https://plastic-dingsheng.com/wp-content/uploads/2024/01/IMG_20240103_094943-1024x523.jpg" ^
  -o "%BASE%factory\factory-floor.jpg"
echo factory-floor.jpg done

curl -sL --max-time 30 -A "Mozilla/5.0" ^
  "https://plastic-dingsheng.com/wp-content/uploads/2024/01/%E4%B8%80%E6%A5%BC%E7%82%BC%E8%83%B6%E6%88%BF-2-3.jpg" ^
  -o "%BASE%factory\mixing-room.jpg"
echo mixing-room.jpg done

curl -sL --max-time 30 -A "Mozilla/5.0" ^
  "https://plastic-dingsheng.com/wp-content/uploads/2024/01/%E4%BA%8C%E6%A5%BC%E5%8D%B0%E5%88%B7%E9%83%A8-2-4.jpg" ^
  -o "%BASE%factory\printing-dept.jpg"
echo printing-dept.jpg done

echo.
echo ===== 下载产品图片 (products) =====

curl -sL --max-time 30 -A "Mozilla/5.0" ^
  "https://plastic-dingsheng.com/wp-content/uploads/2024/03/0307_%E5%89%AF%E6%9C%AC-1-1024x686.jpg" ^
  -o "%BASE%products\product-hero.jpg"
echo product-hero.jpg done

curl -sL --max-time 30 -A "Mozilla/5.0" ^
  "https://plastic-dingsheng.com/wp-content/uploads/2024/01/IMG_2024_01_19_135802664-4-1024x576.jpg" ^
  -o "%BASE%products\workers.jpg"
echo workers.jpg done

echo.
echo ===== 下载证书图片 (certs) =====

curl -sL --max-time 30 -A "Mozilla/5.0" ^
  "https://plastic-dingsheng.com/wp-content/uploads/2023/12/ISO-%E8%8B%B1%E6%96%87_%E5%89%AF%E6%9C%AC23-1024x881.jpg" ^
  -o "%BASE%certs\iso-9001.jpg"
echo iso-9001.jpg done

echo.
echo ============================================================
echo  全部下载完成！文件存放在：
echo  factory\  - 6张工厂车间图
echo  products\ - 2张产品图
echo  certs\    - 1张ISO证书图
echo ============================================================
pause
