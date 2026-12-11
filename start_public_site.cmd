@echo off
cd /d "%~dp0"
echo ==============================================================
echo   MathExplorer - PUBLIC INTERNET LINK (Cloudflare Quick Tunnel)
echo   Starting production preview server + free HTTPS public URL...
echo ==============================================================
start /B npx vite preview --host 127.0.0.1 --port 4173
timeout /t 2 /nobreak >nul
"%~dp0cloudflared.exe" tunnel --protocol http2 --url http://127.0.0.1:4173
