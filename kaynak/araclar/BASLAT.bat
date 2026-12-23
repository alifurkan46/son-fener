@echo off
rem Son Fener oyunlarini guclu ekran kartiyla acar. Yanina OYNA.html gerekir.
setlocal
set "B="
for %%P in ("%ProgramFiles%\Google\Chrome\Application\chrome.exe" "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" "%LocalAppData%\Google\Chrome\Application\chrome.exe" "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe") do if not defined B if exist "%%~P" set "B=%%~P"
if not exist "%~dp0OYNA.html" (echo OYNA.html bu dosyanin yaninda olmali. & pause & exit /b 1)
if not defined B (start "" "%~dp0OYNA.html" & exit /b)
set "U=%~dp0OYNA.html"
set "U=%U:\=/%"
set "S="
if not "%~1"=="" set "S=#oyun=%~1"
start "" "%B%" --force_high_performance_gpu --disable-gpu-compositing --no-first-run --no-default-browser-check --start-maximized --user-data-dir="%LocalAppData%\SonFenerOyunlari" "--app=file:///%U%%S%"
