@echo off
setlocal
title Studio
cd /d "%~dp0"
rem STUDIO.bat ouvre l'accueil ; STUDIO.bat boss ouvre directement /boss (les raccourcis du dossier « Raccourcis du Studio »).
set "PAGE=%~1"
set "NODE=node"
where node >nul 2>nul || set "NODE=C:\Program Files\nodejs\node.exe"
if not exist "%NODE%" where node >nul 2>nul || (
  echo Node.js est introuvable. Installe-le depuis https://nodejs.org puis relance STUDIO.bat.
  pause
  exit /b 1
)
rem STUDIO.bat partager : le Studio, puis Tailscale Funnel (le Studio ouvert a d'autres ordinateurs, avec les comptes)
if /i "%PAGE%"=="partager" (
  "%NODE%" -e "require('http').get('http://localhost:8765/',function(){process.exit(0)}).on('error',function(){process.exit(1)})"
  if errorlevel 1 start "Studio" "%NODE%" "studio\serveur.js"
  "%NODE%" "studio\partager.js" ouvrir
  start "" "http://localhost:8765/comptes"
  pause
  exit /b 0
)
if /i "%PAGE%"=="fermer-partage" (
  "%NODE%" "studio\partager.js" fermer
  pause
  exit /b 0
)
rem le Studio tourne deja : on ouvre seulement la page
"%NODE%" -e "require('http').get('http://localhost:8765/',function(){process.exit(0)}).on('error',function(){process.exit(1)})"
if not errorlevel 1 (
  start "" "http://localhost:8765/%PAGE%"
  exit /b 0
)
start "" "http://localhost:8765/%PAGE%"
"%NODE%" "studio\serveur.js"
pause
