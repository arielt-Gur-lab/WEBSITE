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
    call :finish 1
)

REM --- Show current branch ---
for /f "delims=" %%B in ('git branch --show-current 2^>nul') do set "CURRENT_BRANCH=%%B"
if not defined CURRENT_BRANCH set "CURRENT_BRANCH=^(detached HEAD^)"
echo %CYN%Current branch:%RST% !CURRENT_BRANCH!
echo.

REM --- Prepare worktree (committext.txt drafts, other local changes) ---
set "STASHED=0"
call :prepare_worktree
if errorlevel 1 call :finish 0
echo.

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
    call :finish 1
)

echo.
set /p BRANCH_CHOICE=Enter choice [1-!COUNT!]: 

if not defined BRANCH_CHOICE (
    echo.
    echo %RED%No choice entered.%RST%
    call :finish 1
)

set "MERGE_BRANCH=!BRANCH_%BRANCH_CHOICE%!"
if not defined MERGE_BRANCH (
    echo.
    echo %RED%Invalid choice.%RST%
    call :finish 1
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
    call :finish 0
)

echo.

call :step 1 4 "git checkout main"
git checkout main
if errorlevel 1 (
    if "!STASHED!"=="1" (
        echo %YEL%Restoring stashed changes...%RST%
        git stash pop >nul 2>&1
    )
    goto :fail_checkout
)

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
    call :finish 1
)

call :step 4 4 "git push origin main"
git push origin main
if errorlevel 1 goto :fail

echo.
echo %GRN%----------------------------------------%RST%
echo %GRN%SUCCESS:%RST% merged !MERGE_BRANCH! into main and pushed
echo %GRN%----------------------------------------%RST%
echo.
echo %CYN%Press any key for cleanup options...%RST%
call :wait_key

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

if "!STASHED!"=="1" (
    echo.
    echo %YEL%Note:%RST% your pre-merge work was stashed.
    echo   Run %CYN%git stash pop%RST% when you want those changes back.
)

call :finish 0

:fail_checkout
echo.
echo %RED%----------------------------------------%RST%
echo %RED%ERROR:%RST% could not switch to main.
echo.
echo   Local file changes blocked checkout. Run %CYN%git status%RST% to inspect.
echo   If you stashed earlier, run %CYN%git stash pop%RST% to restore.
echo %RED%----------------------------------------%RST%
call :finish 1

:fail
echo.
echo %RED%----------------------------------------%RST%
echo %RED%ERROR:%RST% command failed. Merge was not completed.
echo %RED%----------------------------------------%RST%
call :finish 1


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

:wait_key
REM Avoid Enter from a prior set /p skipping the next pause
timeout /t 1 >nul 2>&1
pause >nul
if errorlevel 1 pause
goto :eof

:finish
echo.
echo %YEL%=========================================%RST%
echo %GRN%  Press any key to close this window.%RST%
echo %YEL%=========================================%RST%
call :wait_key
exit /b %~1

:prepare_worktree
set "HAS_DIRTY=0"
set "ONLY_COMMITTEXT=1"

for /f "delims=" %%F in ('git diff --name-only 2^>nul') do (
    set "HAS_DIRTY=1"
    if /i not "%%F"=="committext.txt" set "ONLY_COMMITTEXT=0"
)
for /f "delims=" %%F in ('git diff --cached --name-only 2^>nul') do (
    set "HAS_DIRTY=1"
    if /i not "%%F"=="committext.txt" set "ONLY_COMMITTEXT=0"
)

if "!HAS_DIRTY!"=="0" goto :eof

if "!ONLY_COMMITTEXT!"=="1" (
    echo %CYN%Note:%RST% committext.txt has a draft commit message ^(not unpushed code^).
    echo       Clearing it so checkout can proceed...
    git restore --staged committext.txt >nul 2>&1
    git restore committext.txt >nul 2>&1
    goto :eof
)

echo %YEL%Local changes detected:%RST%
git status --short
echo.
echo %YEL%These are not unpushed commits — they are uncommitted file edits.%RST%
echo %YEL%Git must stash or commit them before switching to main.%RST%
echo.
set /p STASH_CHOICE=Stash changes and continue? [Y/n]: 
if /i "!STASH_CHOICE!"=="n" (
    echo.
    echo %YEL%Cancelled.%RST% Commit or stash manually, then run merge.bat again.
    exit /b 1
)

echo %CYN%Stashing local changes...%RST%
git stash push -m "merge.bat auto-stash" -- . ":(exclude)merge.bat"
if errorlevel 1 (
    echo %RED%Could not stash changes.%RST%
    exit /b 1
)
set "STASHED=1"
echo %GRN%Changes stashed.%RST%
goto :eof
