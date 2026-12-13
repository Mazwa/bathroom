@echo off
cd /d "%~dp0walkthrough"
start "" http://localhost:8080
node server.cjs
pause
