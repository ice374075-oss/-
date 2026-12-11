@echo off
setlocal
cd /d "%~dp0"
if /i "%~1"=="--dev" goto development
if exist "dist\index.html" (
  start "" "%~dp0dist\index.html"
  exit /b 0
)

:development
if not exist "node_modules\vite\bin\vite.js" (
  echo Install the project dependencies with pnpm install or npm install, then open this file again.
  pause
  exit /b 1
)
where.exe node.exe >nul 2>&1
if errorlevel 1 goto bundled
node.exe "node_modules\vite\bin\vite.js" --host 127.0.0.1 --open
goto done

:bundled
powershell.exe -NoLogo -NoProfile -Command "$ErrorActionPreference='Stop'; $runtime = Get-AppxPackage -Name 'OpenAI.CodexPrimaryRuntime*' -PackageTypeFilter Framework,Main | Sort-Object Version -Descending | Select-Object -First 1; if (!$runtime) { Write-Host 'Install Node.js 22.12 or newer to run the preview.'; exit 1 }; $nodeBinary=Join-Path $runtime.InstallLocation 'dependencies/node/bin/node.exe'; & $nodeBinary 'node_modules/vite/bin/vite.js' '--host' '127.0.0.1' '--open'; exit $LASTEXITCODE"

:done
if errorlevel 1 pause
