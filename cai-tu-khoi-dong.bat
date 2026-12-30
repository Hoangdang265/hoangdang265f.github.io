@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Chua co Node.js. Hay cai Node.js truoc, roi bam dup file nay lai.
  pause
  exit /b
)
schtasks /create /tn "Finance-skill" /sc onlogon /tr "wscript.exe \"%~dp0chay-nen.vbs\"" /f
if errorlevel 1 (
  echo Khong tao duoc tac vu tu khoi dong.
  pause
  exit /b
)
echo Xong. Tu lan bat may sau, app tu chay ngam (khong can mo cua so). Muon go, bam dup go-tu-khoi-dong.bat.
echo Luu y: may tinh van phai bat va khong o che do ngu thi bot Zalo moi gui duoc tin.
pause
