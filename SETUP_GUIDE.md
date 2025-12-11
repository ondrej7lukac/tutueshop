# Complete Setup Guide - Git & Dependencies

## Step 1: Check What's Installed

Open PowerShell or Command Prompt and run these commands to check what you have:

```powershell
# Check if Git is installed
git --version

# Check if Node.js is installed
node --version

# Check if npm is installed
npm --version
```

### What to do based on results:

**If Git is NOT installed:**
- Download Git from: https://git-scm.com/download/win
- Run the installer (use default settings)
- Restart your terminal after installation

**If Node.js/npm is NOT installed:**
- Download Node.js from: https://nodejs.org/
- Choose the LTS (Long Term Support) version
- Run the installer (npm comes with Node.js)
- Restart your terminal after installation

---

## Step 2: Navigate to Your Project

Open PowerShell or Command Prompt and navigate to your project folder:

```powershell
cd "c:\Users\Ondrej's laptop\OneDrive\Počítač\Esho"
```

**Note:** If you have issues with the path containing an apostrophe, you can:
- Use quotes around the path (as shown above)
- Or navigate step by step:
  ```powershell
  cd "c:\Users\Ondrej's laptop"
  cd OneDrive
  cd Počítač
  cd Esho
  ```

---

## Step 3: Install Project Dependencies

Once you're in the project folder, install all required packages:

```powershell
npm install
```

This will:
- Read `package.json`
- Download all dependencies (express, multer, cors, body-parser, nodemon)
- Create a `node_modules` folder (this is normal and will be ignored by git)

**Expected output:** You should see npm downloading packages and creating the `node_modules` directory.

---

## Step 4: Initialize Git Repository

Initialize a new git repository in your project:

```powershell
git init
```

This creates a hidden `.git` folder that tracks all your changes.

---

## Step 5: Configure Git (First Time Only)

If this is your first time using git on this computer, set your name and email:

```powershell
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"
```

Replace with your actual name and email. This is used for commit history.

---

## Step 6: Check What Will Be Tracked

See what files git will track:

```powershell
git status
```

You should see a list of files. Files in red are "untracked" (not yet added to git).

---

## Step 7: Add All Files to Git

Add all your project files to git:

```powershell
git add .
```

The `.` means "all files in current directory". This stages files for commit.

---

## Step 8: Create Your First Commit

Create your initial commit (a snapshot of your project):

```powershell
git commit -m "Initial commit: TUTU Shop full-stack application"
```

This saves all your files as the first version in git history.

---

## Step 9: Set Up Remote Repository (Optional but Recommended)

### Option A: GitHub (Most Popular)

1. Go to https://github.com and create an account (if you don't have one)
2. Click the "+" icon → "New repository"
3. Name it (e.g., "tutu-shop" or "esho")
4. **DO NOT** initialize with README, .gitignore, or license (you already have files)
5. Click "Create repository"
6. Copy the repository URL (looks like: `https://github.com/yourusername/tutu-shop.git`)

Then in your terminal:

```powershell
git remote add origin https://github.com/yourusername/tutu-shop.git
git branch -M main
git push -u origin main
```

### Option B: GitLab or Bitbucket

Similar process, just use their website instead.

---

## Step 10: Daily Workflow (After Setup)

Once everything is set up, here's your daily workflow:

### Check what changed:
```powershell
git status
```

### See what files changed:
```powershell
git diff
```

### Add specific files:
```powershell
git add filename.js
```

### Add all changed files:
```powershell
git add .
```

### Commit your changes:
```powershell
git commit -m "Description of what you changed"
```

### Push to remote (if you set one up):
```powershell
git push
```

### Pull latest changes (if working on multiple computers):
```powershell
git pull
```

---

## Troubleshooting

### "git is not recognized"
- Git is not installed or not in your PATH
- Reinstall Git and make sure to check "Add to PATH" during installation

### "npm is not recognized"
- Node.js is not installed or not in your PATH
- Reinstall Node.js

### "Permission denied" errors
- You might need to run PowerShell as Administrator
- Or check file permissions

### Path issues with apostrophe
- Use quotes around paths: `cd "path with ' apostrophe"`
- Or navigate step by step through folders

---

## What Files Are Tracked?

Git will track:
- ✅ All your code files (`.js`, `.html`, `.css`)
- ✅ Configuration files (`package.json`, `package-lock.json`)
- ✅ Media files (images, fonts, audio)
- ✅ Documentation files

Git will NOT track (thanks to `.gitignore`):
- ❌ `node_modules/` (dependencies - can be reinstalled)
- ❌ `data/` (runtime data)
- ❌ `uploads/` (user uploads)
- ❌ `.env` (sensitive environment variables)
- ❌ Log files

---

## Need Help?

If you get stuck at any step, note:
1. What command you ran
2. What error message you saw
3. What step you're on

Then we can troubleshoot together!
