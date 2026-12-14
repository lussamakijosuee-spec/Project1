@echo off
setlocal
title Studio (reseau)
cd /d "%~dp0"
rem STUDIO_RESEAU.bat : le Studio, ouvert aussi au telephone et aux autres PC de la maison (meme Wi-Fi), avec un code.
rem STUDIO_RESEAU.bat nouveau : tire un autre code (les appareils deja entres doivent le retaper).
set "NODE=node"
where node >nul 2>nul || set "NODE=C:\Program Files\nodejs\node.exe"
if not exist "%NODE%" where node >nul 2>nul || (
  echo Node.js est introuvable. Installe-le depuis https://nodejs.org puis relance STUDIO_RESEAU.bat.
  pause
  exit /b 1
)
rem un Studio tourne deja ? en reseau : on ouvre la page ; sans le reseau : il faut le fermer d'abord
"%NODE%" -e "require('http').get('http://localhost:8765/api/reseau',function(r){var d='';r.on('data',function(c){d+=c});r.on('end',function(){try{process.exit(JSON.parse(d).reseau?0:2)}catch(e){process.exit(2)}})}).on('error',function(){process.exit(1)})"
if errorlevel 2 (
  echo Le Studio tourne deja, mais sans le reseau.
  echo Ferme sa fenetre noire, puis relance STUDIO_RESEAU.bat.
  pause
  exit /b 1
)
if not errorlevel 1 (
  start "" "http://localhost:8765/"
  exit /b 0
)
set "STUDIO_RESEAU=1"
start "" "http://localhost:8765/"
"%NODE%" "studio\serveur.js" %1
pause
