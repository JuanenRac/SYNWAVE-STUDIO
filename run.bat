@echo off
REM SYNWAVE-STUDIO - written by SYNWAVE-DOCS/tools/sync_ci_tools.py
cd /d "%~dp0"
call npm run dev
if errorlevel 1 exit /b 1
