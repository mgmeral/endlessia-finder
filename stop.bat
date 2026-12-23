@echo off
rem Stop the local Endlessia servers started with start.bat (Windows).
rem
rem   stop.bat           stops everything (Express + Vite and the local Worker)
rem   stop.bat dev       only Express + Vite (ports 5173, 3001)
rem   stop.bat worker    only the local Worker (port 8787)
setlocal enabledelayedexpansion
cd /d "%~dp0"

set "MODE=%~1"
if "%MODE%"=="" set "MODE=all"
if /i "%MODE%"=="dev" (set "PORTS=5173 3001") else if /i "%MODE%"=="worker" (set "PORTS=8787") else if /i "%MODE%"=="all" (set "PORTS=5173 3001 8787") else (
  echo Usage: stop.bat [dev^|worker]
  exit /b 1
)

set "STOPPED=0"
for %%p in (%PORTS%) do (
  for /f "tokens=5" %%a in ('netstat -ano ^| findstr /r /c:":%%p .*LISTENING"') do (
    rem /T also ends the npm / concurrently processes that started the server
    taskkill /PID %%a /T /F >nul 2>nul && set "STOPPED=1"
  )
)
rem the minimised window opened by start.bat
taskkill /FI "WINDOWTITLE eq Endlessia*" /T /F >nul 2>nul

if "%STOPPED%"=="1" (echo Endlessia stopped ^(%MODE%^).) else (echo Nothing was running ^(%MODE%^).)
endlocal
