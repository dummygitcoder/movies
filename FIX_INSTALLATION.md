# Fix Installation Issues

## Problem
The `better-sqlite3` package requires Visual Studio C++ build tools to compile native code.

## Solution Options

### Option 1: Install Visual Studio C++ Build Tools (Recommended)

1. **Open Visual Studio Installer** (search for it in Windows Start menu)

2. **Find Visual Studio 2022 Community** and click **"Modify"**

3. **Check the box for "Desktop development with C++"** workload

4. **Click "Modify"** to install (this may take 10-20 minutes)

5. **After installation completes**, restart your terminal and run:
   ```powershell
   npm install
   ```

6. **Then run the dev server:**
   ```powershell
   npm run dev
   ```

### Option 2: Use Command Line to Install Build Tools

Run this in PowerShell (as Administrator):
```powershell
# Download and install build tools
Start-Process "https://aka.ms/vs/17/release/vs_buildtools.exe" -Wait
```

Then follow the installer to select "Desktop development with C++" workload.

### Option 3: Temporary Workaround (Frontend Only)

If you just want to test the frontend while fixing the backend:

1. **Run only the frontend:**
   ```powershell
   cd client
   npm start
   ```

   Note: The backend API won't be available, so most features won't work.

### Option 4: Use Alternative Database (Advanced)

If you can't install build tools, you could temporarily replace `better-sqlite3` with a pure JavaScript SQLite library, but this would require code changes.

## Quick Check

After installing build tools, verify they're available:
```powershell
npm config get msvs_version
```

If it shows a version, you're good to go!

