# 🛠️ Setup Instructions

## Important: Where to Run Commands

The project has **two separate package.json files**:

1. **Root `package.json`** - Backend dependencies and scripts
2. **`client/package.json`** - Frontend dependencies and scripts

## Step-by-Step Setup

### 1. Navigate to Project Root

Make sure you're in the **root directory** of the project (where you see both `package.json` and the `client` folder):

```bash
cd C:\path\to\movie-streaming-app
```

### 2. Install Root Dependencies

```bash
npm install
```

This installs:
- Fastify (backend server)
- SQLite database
- Other backend dependencies

### 3. Install Client Dependencies

```bash
cd client
npm install
cd ..
```

This installs:
- React
- React Router
- Other frontend dependencies

### 4. Run the Application

**Option A: Run both backend and frontend together (Recommended)**

From the **root directory**:

```bash
npm run dev
```

This will start:
- Backend server on `http://localhost:3001`
- Frontend dev server on `http://localhost:3000`

**Option B: Run them separately**

Terminal 1 (root directory):
```bash
npm run dev:server
```

Terminal 2 (root directory):
```bash
npm run dev:client
```

**Option C: Run only frontend (for testing)**

From the `client` directory:
```bash
cd client
npm start
# or
npm run dev
```

⚠️ **Note**: If you only run the frontend, the backend API won't be available, so most features won't work.

## Common Issues

### "Missing script: dev" Error

**Problem**: You're running `npm run dev` from the `client` directory.

**Solution**: 
- Go back to the **root directory** (one level up)
- Run `npm run dev` from there

Or from `client` directory, just run:
```bash
npm start
```
(This only starts the frontend)

### "Cannot find module" Errors

Make sure you've installed dependencies in **both** locations:
1. Root: `npm install`
2. Client: `cd client && npm install`

### Port Already in Use

If port 3000 or 3001 is already in use:
- Kill the process using that port
- Or change the port in the configuration files

## Directory Structure

```
movie-streaming-app/
├── package.json          ← Run "npm run dev" from here
├── server/
│   └── index.js
├── client/
│   ├── package.json      ← Frontend dependencies
│   └── src/
└── Movies/               ← Your movie files go here
```

## Quick Commands Reference

| Command | Location | What it does |
|---------|----------|--------------|
| `npm run dev` | Root | Starts both backend + frontend |
| `npm run dev:server` | Root | Starts only backend |
| `npm run dev:client` | Root | Starts only frontend |
| `npm start` | Client | Starts only frontend |
| `npm start` | Root | Starts backend (production) |

