@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Chua co Node.js. Dang mo trang tai ve, hay cai ban LTS roi bam dup start.bat lai.
  start https://nodejs.org/en/download
  pause
  exit /b
)
rem Neu app da chay ngam (tu khoi dong) thi chi can mo trinh duyet
curl -s http://localhost:8080/health >nul 2>nul
if not errorlevel 1 (
  start http://localhost:8080
  exit /b
)
start "" /min cmd /c "timeout /t 2 >nul & start http://localhost:8080"
node server.js
pause
