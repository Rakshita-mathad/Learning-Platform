# Troubleshooting: localhost Refused to Connect

This error means the backend server isn't running or hasn't started properly.

## Step 1: Configure Environment Variables

You MUST update the `.env` file before starting the server.

### Get MongoDB Connection String:
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Click **Database** → **Connect** → **Drivers**
3. Copy the connection string
4. Replace `<password>` with your database user password

Example:
```
mongodb+srv://myuser:mypassword@cluster0.abc123.mongodb.net/learning_platform?retryWrites=true&w=majority
```

### Update backend/.env file:

```env
PORT=5000
MONGO_URI=mongodb+srv://your_username:your_password@cluster.mongodb.net/learning_platform?retryWrites=true&w=majority
JWT_SECRET=my_super_secret_key_12345
```

**Important:** Replace `your_username`, `your_password`, and `cluster.mongodb.net` with your actual MongoDB Atlas credentials.

---

## Step 2: Install Dependencies & Start Backend

Open **Command Prompt** (not PowerShell) and run:

```cmd
cd c:\Users\user\Downloads\Learning Platform\backend
npm install
npm start
```

**Expected output:**
```
> learning-platform-backend@1.0.0 start
> node server.js

MongoDB Connected Successfully
Server running on port 5000
```

If you see "MongoDB Connection Error", your MONGO_URI is incorrect.

---

## Step 3: Start Frontend

Open a **new** Command Prompt window:

```cmd
cd c:\Users\user\Downloads\Learning Platform\frontend
npm install
npm run dev
```

**Expected output:**
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:3000/
  ➜  Press h + Enter to show help
```

---

## Step 4: Test

1. Open browser to **http://localhost:3000**
2. You should see the Login page

---

## Common Issues

### Issue 1: "MongoDB Connection Error"
- Your MONGO_URI in `.env` is wrong
- Check username/password contain no special characters, or URL-encode them (@ → %40)

### Issue 2: "Port 5000 already in use"
- Another process is using port 5000
- Change PORT=5000 to PORT=5001 in `.env`

### Issue 3: "npm is not recognized"
- Node.js not installed
- Download from https://nodejs.org and install

### Issue 4: Commands not working in PowerShell
- Use **Command Prompt** (cmd.exe) instead of PowerShell
- Or prepend commands with `cmd /c` in PowerShell: `cmd /c cd backend && npm install`
