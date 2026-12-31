@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Install Node.js 24 LTS from nodejs.org first. & pause & exit /b)
echo Local Wi-Fi demo. Use test names, unique test passwords and sample photos only.
echo Both devices must be on the same trusted network.
set "LAN_DEMO=1"
node server.cjs
pause
