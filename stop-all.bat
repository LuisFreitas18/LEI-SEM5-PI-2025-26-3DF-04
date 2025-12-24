@echo off
REM Wrapper batch file to run stop-all.ps1
powershell -ExecutionPolicy Bypass -File "%~dp0stop-all.ps1"
pause
