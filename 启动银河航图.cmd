@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>&1
if not errorlevel 1 (
  node serve.mjs --open
) else if exist "%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe" (
  "%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe" serve.mjs --open
) else (
  echo Node.js 18+ is required. Install Node.js and run this launcher again.
)
pause
