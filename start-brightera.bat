@echo off
title Brightera Education Academy Server
echo Starting Brightera Education Academy on http://localhost:8000 ...
echo Admissions auto-save to: C:\Brightera\assets\files\2027 New Admissions.xlsx
echo Keep this window open while students submit applications.
echo.
start "" http://localhost:8000
python "%~dp0server.py"
pause
