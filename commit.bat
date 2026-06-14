@echo off
setlocal EnableExtensions EnableDelayedExpansion
chcp 65001 >nul

REM --- ANSI colors (Windows Terminal / modern CMD) ---
for /f %%A in ('echo prompt $E ^| cmd') do set "ESC=%%A"
set "RST=%ESC%[0m"
set "GRN=%ESC%[32m"
set "CYN=%ESC%[36m"
set "YEL=%ESC%[33m"
set "RED=%ESC%[31m"
set "MAG=%ESC%[35m"
set "BOLD=%ESC%[1m"
set "MSG=%ESC%[1;96m"

cd /d "%~dp0"

call :banner

REM --- Choose branch ---
echo %YEL%Choose branch:%RST%
echo   1^) main
echo   2^) v1.12
echo.
set /p BRANCH_CHOICE=Enter choice [1-2]: 

if "%BRANCH_CHOICE%"=="1" (
    set "BRANCH_NAME=main"
) else if "%BRANCH_CHOICE%"=="2" (
    set "BRANCH_NAME=v1.12-dev"
) else (
    echo.
    echo %RED%Invalid choice.%RST%
    echo.
    pause
    exit /b 1
)

call :step 1 5 "git checkout %BRANCH_NAME%"
git checkout %BRANCH_NAME%
if errorlevel 1 goto :fail

call :step 2 5 "git add -A"
git add -A
if errorlevel 1 goto :fail

call :show_commit_message
if errorlevel 1 goto :fail

call :step 3 5 "git commit -F committext.txt"
git commit -F committext.txt
if errorlevel 1 goto :fail

call :step 4 5 "git push origin %BRANCH_NAME%"
git push origin %BRANCH_NAME%
if errorlevel 1 goto :fail

call :step 5 5 "Clearing committext.txt"
> committext.txt rem.

echo.
echo %GRN%----------------------------------------%RST%
echo %GRN%SUCCESS:%RST% pushed to %BRANCH_NAME% and cleared committext.txt
echo %GRN%----------------------------------------%RST%
echo.
pause
exit /b 0

:fail
echo.
echo %RED%----------------------------------------%RST%
echo %RED%ERROR:%RST% command failed. committext.txt was NOT cleared.
echo %RED%----------------------------------------%RST%
echo.
pause
exit /b 1


:banner
echo %YEL%=========================================%RST%
echo %GRN%      G I T   Q U I C K   P U S H%RST%
echo %CYN%        add ^> commit ^> push ^> clear%RST%
echo %YEL%=========================================%RST%
echo.
goto :eof

:spin
REM quick mini "progress bar"
<nul set /p "=%CYN%[%RST%"
for %%# in (1 2 3 4 5 6 7 8 9 10) do (
  <nul set /p "=%GRN%#%RST%"
  ping -n 1 -w 80 127.0.0.1 >nul
)
echo %CYN%]%RST%
goto :eof

:step
REM %1 = step idx, %2 = total, %3 = text
echo %CYN%[%1/%2]%RST% %~3
call :spin
goto :eof

:show_commit_message
echo.
echo %MAG%=========================================%RST%
echo %BOLD%%YEL%  COMMIT MESSAGE ^(committext.txt^)%RST%
echo %MAG%=========================================%RST%
if not exist committext.txt (
    echo %RED%  ^(file missing^)%RST%
    echo %MAG%=========================================%RST%
    echo.
    exit /b 1
)
for /f %%A in ('find /c /v "" ^< committext.txt') do set "LINE_COUNT=%%A"
if "!LINE_COUNT!"=="0" (
    echo %RED%  ^(empty — add a message before committing^)%RST%
    echo %MAG%=========================================%RST%
    echo.
    exit /b 1
)
for /f "usebackq delims=" %%L in ("committext.txt") do (
    echo   !MSG!%%L!RST!
)
echo %MAG%=========================================%RST%
echo.
goto :eof