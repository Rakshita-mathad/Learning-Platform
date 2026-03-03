# Deployment Guide

Deploy your Learning Platform for free using Vercel (Frontend), Render (Backend), and MongoDB Atlas (Database).

## Prerequisites

- GitHub account
- MongoDB Atlas account (already configured)

---

## Part 1: Database (MongoDB Atlas)

Your database is already set up on MongoDB Atlas free tier. Get your connection string:

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Click **Database** → **Connect** → **Drivers**
3. Copy the connection string
4. Replace `<password>` with your database user password

Format: `mongodb+srv://username:password@cluster.mongodb.net/database?retryWrites=true&w=majority`

---

## Part 2: Backend Deployment (Render)

### Step 1: Prepare Backend for Deployment

1. Create a `render.yaml` file in backend folder:

```yaml
services:
  - type: web
    name: learning-platform-backend
    env: node
    region: oregon
    buildCommand: npm install
    startCommand: npm start
    envVars:
      - key: PORT
        value: 10000
      - key: MONGO_URI
        sync: false
      - key: JWT_SECRET
        sync: false
```

2. Push your backend code to GitHub

### Step 2: Deploy on Render

1. Go to [Render Dashboard](https://dashboard.render.com)
2. Click **New** → **Web Service**
3. Connect your GitHub repository
4. Configure:
   - **Name**: learning-platform-backend
   - **Environment**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
5. Add Environment Variables:
   - `PORT`: `10000`
   - `MONGO_URI`: Your MongoDB Atlas connection string
   - `JWT_SECRET`: A strong random string (generate at least 32 characters)
6. Click **Create Web Service**

### Step 3: Get Backend URL

After deployment, you'll get a URL like:
`https://learning-platform-backend.onrender.com`

---

## Part 3: Frontend Deployment (Vercel)

### Step 1: Configure Frontend API URL

Update `frontend/src/services/api.js` to use environment variable:

```javascript
const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';
```

Or keep it simple - the API service already checks for VITE_API_URL. Just set it in Vercel.

### Step 2: Deploy on Vercel

1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Click **Add New** → **Project**
3. Import your GitHub repository
4. Configure:
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
5. Add Environment Variables:
   - `VITE_API_URL`: Your Render backend URL (e.g., `https://learning-platform-backend.onrender.com`)
6. Click **Deploy**

---

## Part 4: Update CORS on Backend

Update `backend/server.js` to allow requests from your Vercel frontend:

```javascript
const cors = require('cors');

const corsOptions = {
  origin: [
    'http://localhost:3000',
    'https://your-vercel-frontend.vercel.app' // Replace with your Vercel URL
  ],
  credentials: true
};

app.use(cors(corsOptions));
```

---

## Environment Variables Summary

### Backend (Render)
| Variable | Value |
|----------|-------|
| PORT | 10000 |
| MONGO_URI | `mongodb+srv://...` |
| JWT_SECRET | `your-secure-secret-key-min-32-chars` |

### Frontend (Vercel)
| Variable | Value |
|----------|-------|
| VITE_API_URL | `https://learning-platform-backend.onrender.com` |

---

## Deployment Checklist

- [ ] MongoDB Atlas cluster is running
- [ ] Backend deployed on Render
- [ ] CORS updated with Vercel URL
- [ ] Frontend deployed on Vercel
- [ ] Environment variables configured on both platforms
- [ ] Test login and course playback

---

## Troubleshooting

### CORS Error
- Make sure your Vercel URL is added to CORS origin in backend

### 500 Error on Backend
- Check Render logs for error details
- Verify MONGO_URI is correct

### Token Issues
- Ensure JWT_SECRET is the same across deployments
- Check token expiration settings

---

## URLs Format

After deployment:
- **Frontend**: `https://your-project.vercel.app`
- **Backend API**: `https://your-backend.onrender.com/api`
