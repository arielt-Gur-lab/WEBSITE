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

REM --- Verify git repo ---
git rev-parse --git-dir >nul 2>&1
if errorlevel 1 (
    echo %RED%Not a git repository.%RST%
    echo.
    pause
    exit /b 1
)

REM --- Show current branch ---
for /f "delims=" %%B in ('git branch --show-current 2^>nul') do set "CURRENT_BRANCH=%%B"
if not defined CURRENT_BRANCH set "CURRENT_BRANCH=^(detached HEAD^)"
echo %CYN%Current branch:%RST% !CURRENT_BRANCH!
echo.

REM --- Warn about uncommitted changes ---
git diff --quiet 2>nul
set "DIRTY=0"
if errorlevel 1 set "DIRTY=1"
git diff --cached --quiet 2>nul
if errorlevel 1 set "DIRTY=1"
if "!DIRTY!"=="1" (
    echo %YEL%Warning:%RST% you have uncommitted changes. Stash or commit them before merging.
    echo.
    set /p CONTINUE_ANYWAY=Continue anyway? [y/N]: 
    if /i not "!CONTINUE_ANYWAY!"=="y" (
        echo.
        echo %YEL%Cancelled.%RST%
        echo.
        pause
        exit /b 0
    )
    echo.
)

REM --- List branches (exclude main / master) ---
echo %YEL%Choose a branch to merge into main:%RST%
echo.
set "COUNT=0"
for /f "delims=" %%B in ('git for-each-ref --format="%%(refname:short)" refs/heads/') do (
    if /i not "%%B"=="main" if /i not "%%B"=="master" (
        set /a COUNT+=1
        set "BRANCH_!COUNT!=%%B"
        if /i "%%B"=="!CURRENT_BRANCH!" (
            echo   !COUNT!^) %%B %CYN%^(current^)%RST%
        ) else (
            echo   !COUNT!^) %%B
        )
    )
)

if "!COUNT!"=="0" (
    echo %RED%No local branches to merge ^(only main/master exist^).%RST%
    echo.
    pause
    exit /b 1
)

echo.
set /p BRANCH_CHOICE=Enter choice [1-!COUNT!]: 

if not defined BRANCH_CHOICE (
    echo.
    echo %RED%No choice entered.%RST%
    echo.
    pause
    exit /b 1
)

set "MERGE_BRANCH=!BRANCH_%BRANCH_CHOICE%!"
if not defined MERGE_BRANCH (
    echo.
    echo %RED%Invalid choice.%RST%
    echo.
    pause
    exit /b 1
)

REM --- Pre-flight summary ---
echo.
echo %MAG%=========================================%RST%
echo %BOLD%%YEL%  MERGE PLAN%RST%
echo %MAG%=========================================%RST%
echo   %CYN%Source:%RST%  !MERGE_BRANCH!
echo   %CYN%Target:%RST%  main
echo.
echo   1. checkout main
echo   2. pull origin main
echo   3. merge !MERGE_BRANCH!
echo   4. push origin main
echo %MAG%=========================================%RST%
echo.
set /p CONFIRM=Proceed with merge? [Y/n]: 
if /i "!CONFIRM!"=="n" (
    echo.
    echo %YEL%Cancelled.%RST%
    echo.
    pause
    exit /b 0
)

echo.

call :step 1 4 "git checkout main"
git checkout main
if errorlevel 1 goto :fail

call :step 2 4 "git pull origin main"
git pull origin main
if errorlevel 1 goto :fail

call :step 3 4 "git merge !MERGE_BRANCH!"
git merge "!MERGE_BRANCH!" --no-edit
if errorlevel 1 (
    echo.
    echo %RED%----------------------------------------%RST%
    echo %RED%MERGE CONFLICT%RST%
    echo.
    echo   Resolve conflicts, then run:
    echo     git add -A
    echo     git commit
    echo     git push origin main
    echo.
    echo   Or abort with:
    echo     git merge --abort
    echo %RED%----------------------------------------%RST%
    echo.
    pause
    exit /b 1
)

call :step 4 4 "git push origin main"
git push origin main
if errorlevel 1 goto :fail

echo.
echo %GRN%----------------------------------------%RST%
echo %GRN%SUCCESS:%RST% merged !MERGE_BRANCH! into main and pushed
echo %GRN%----------------------------------------%RST%
echo.

REM --- Delete branch? ---
set /p DELETE_LOCAL=Delete local branch '!MERGE_BRANCH!'? [y/N]: 
if /i "!DELETE_LOCAL!"=="y" (
    echo.
    echo %CYN%Deleting local branch...%RST%
    git branch -d "!MERGE_BRANCH!"
    if errorlevel 1 (
        echo %YEL%Could not delete locally ^(branch may not be fully merged^).%RST%
        echo %YEL%Use: git branch -D "!MERGE_BRANCH!" to force delete.%RST%
    ) else (
        echo %GRN%Local branch deleted.%RST%
    )
    echo.
    set /p DELETE_REMOTE=Delete remote branch 'origin/!MERGE_BRANCH!' too? [y/N]: 
    if /i "!DELETE_REMOTE!"=="y" (
        echo %CYN%Deleting remote branch...%RST%
        git push origin --delete "!MERGE_BRANCH!"
        if errorlevel 1 (
            echo %YEL%Could not delete remote branch.%RST%
        ) else (
            echo %GRN%Remote branch deleted.%RST%
        )
    )
) else (
    echo %CYN%Local branch kept:%RST% !MERGE_BRANCH!
)

echo.
pause
exit /b 0

:fail
echo.
echo %RED%----------------------------------------%RST%
echo %RED%ERROR:%RST% command failed. Merge was not completed.
echo %RED%----------------------------------------%RST%
echo.
pause
exit /b 1


:banner
echo %YEL%=========================================%RST%
echo %GRN%      G I T   B R A N C H   M E R G E%RST%
echo %CYN%     pick branch ^> merge ^> push ^> cleanup%RST%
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
