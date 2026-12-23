@echo off
rem Start Endlessia locally in its own window (Windows).
rem
rem   start.bat          Express + Vite (npm run dev)            -> http://localhost:5173
rem   start.bat worker   Cloudflare Worker + local D1 (wrangler) -> http://localhost:8787
rem
rem Output goes to .local\<mode>.log; stop it with stop.bat
setlocal
cd /d "%~dp0"

set "MODE=%~1"
if "%MODE%"=="" set "MODE=dev"
if /i "%MODE%"=="dev" (
  set "CMD=npm run dev"
  set "PORT=5173"
  set "ENVFILE=.env.development"
  set "ENVEX=.env.development.example"
) else if /i "%MODE%"=="worker" (
  set "CMD=npm run dev:worker"
  set "PORT=8787"
  set "ENVFILE=.dev.vars"
  set "ENVEX=.dev.vars.example"
) else (
  echo Usage: start.bat [dev^|worker]
  exit /b 1
)

netstat -ano | findstr /r /c:":%PORT% .*LISTENING" >nul
if not errorlevel 1 (
  echo Port %PORT% is already in use. Run stop.bat first ^(or close the other server^).
  exit /b 1
)

where npm >nul 2>nul || (echo npm not found: install Node.js 20+ first. & exit /b 1)
if not exist node_modules (
  echo Installing packages ^(first run^)...
  call npm install || exit /b 1
)
if not exist "%ENVFILE%" (
  copy "%ENVEX%" "%ENVFILE%" >nul
  echo Created %ENVFILE% from %ENVEX% - fill in the values ^(see project.md^).
)

if not exist .local mkdir .local
echo Starting Endlessia (%MODE%)... log: .local\%MODE%.log
rem a minimised window of its own, so the server keeps running after this one closes
start "Endlessia %MODE%" /min cmd /c "%CMD% > .local\%MODE%.log 2>&1"

for /l %%i in (1,1,90) do (
  netstat -ano | findstr /r /c:":%PORT% .*LISTENING" >nul && (
    echo Ready: http://localhost:%PORT%
    exit /b 0
  )
  timeout /t 1 /nobreak >nul
)
echo Still starting ^(no answer on port %PORT% yet^). See .local\%MODE%.log
endlocal
