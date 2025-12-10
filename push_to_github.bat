@echo off
echo ========================================
echo   Push LessonAI_backend to GitHub
echo ========================================
echo.

cd /d "%~dp0"

echo [1/5] Checking Git installation...
git --version
if %errorlevel% neq 0 (
    echo ERROR: Git is not installed or not in PATH!
    echo Please install Git from: https://git-scm.com/download/win
    pause
    exit /b 1
)
echo.

echo [2/5] Initializing Git repository (if needed)...
if not exist .git (
    git init
    echo Git repository initialized.
) else (
    echo Git repository already exists.
)
echo.

echo [3/5] Adding all files...
git add .
echo Files added.
echo.

echo [4/5] Committing changes...
git commit -m "Initial commit: GiaoAnAI Backend - Fullstack React + Express application"
if %errorlevel% neq 0 (
    echo WARNING: No changes to commit or commit failed.
    echo This is OK if you've already committed before.
)
echo.

echo [5/5] Connecting to GitHub and pushing...
echo.
echo Repository URL: https://github.com/Anh21-Hoang/-LessonAI_backend.git
echo.

REM Check if remote already exists
git remote get-url origin >nul 2>&1
if %errorlevel% neq 0 (
    echo Adding remote origin...
    git remote add origin https://github.com/Anh21-Hoang/-LessonAI_backend.git
) else (
    echo Remote origin already exists.
    echo Updating remote URL...
    git remote set-url origin https://github.com/Anh21-Hoang/-LessonAI_backend.git
)

echo.
echo Setting branch to main...
git branch -M main

echo.
echo Pushing to GitHub...
echo (You may be prompted for GitHub credentials)
git push -u origin main

if %errorlevel% equ 0 (
    echo.
    echo ========================================
    echo   SUCCESS! Code pushed to GitHub!
    echo ========================================
    echo.
    echo View your repository at:
    echo https://github.com/Anh21-Hoang/-LessonAI_backend
) else (
    echo.
    echo ========================================
    echo   ERROR: Push failed!
    echo ========================================
    echo.
    echo Possible reasons:
    echo - GitHub credentials not configured
    echo - Need to authenticate (use Personal Access Token)
    echo - Network connection issue
    echo.
    echo For authentication, you may need to:
    echo 1. Create Personal Access Token at: https://github.com/settings/tokens
    echo 2. Use token as password when prompted
)

echo.
pause

