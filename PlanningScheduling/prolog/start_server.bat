@echo off
cd /d "%~dp0"
echo Starting Prolog HTTP Server...
swipl -s http_server.pl -g start_server
