@echo off
REM Wrapper batch file to run start-all.ps1
powershell -ExecutionPolicy Bypass -File "%~dp0start-all.ps1"
