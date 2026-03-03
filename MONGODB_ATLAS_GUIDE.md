# MongoDB Atlas Connection Guide

## Step 1: Create MongoDB Atlas Account

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register)
2. Sign up for a free account using your email
3. Verify your email address

## Step 2: Create a Free Cluster

1. After logging in, click on **"Create a Cluster"**
2. Select the **"Free"** tier (M0)
3. Choose your preferred cloud provider (AWS, Google Cloud, or Azure)
4. Select a region closest to you
5. Click **"Create Cluster"**
6. Wait a few minutes for the cluster to be created

## Step 3: Configure Network Access

1. In the left sidebar, click **"Network Access"** under Security
2. Click **"Add IP Address"**
3. For local development, click **"Allow Access from Anywhere"** (0.0.0.0/0)
4. Click **"Confirm"**

> ⚠️ **Security Note**: For production, restrict this to your specific IP address.

## Step 4: Create Database User

1. In the left sidebar, click **"Database Access"** under Security
2. Click **"Add New Database User"**
3. Enter a username (e.g., `learning_user`)
4. Enter a strong password
5. Select **"Read and Write to any database"** privilege
6. Click **"Add User"**

## Step 5: Get Connection String

1. Click **"Database"** in the left sidebar
2. Click **"Connect"** button on your cluster
3. Select **"Drivers"** option
4. Copy the connection string. It will look like:
   ```
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```

## Step 6: Update Your .env File

Replace the placeholders in [`backend/.env`](backend/.env):

```
PORT=5000
MONGO_URI=mongodb+srv://your_username:your_password@cluster0.xxxxx.mongodb.net/learning_platform?retryWrites=true&w=majority
JWT_SECRET=your_very_secure_jwt_secret_key_min_32_chars
```

> ⚠️ **Important**: 
> - Replace `<username>` and `<password>` with your database user credentials
> - If your password contains special characters, URL-encode them (e.g., `@` becomes `%40`)
> - The database name `learning_platform` will be created automatically

## Step 7: Test the Connection

Run the backend server:
```bash
cd backend
npm install
npm start
```

If successful, you should see:
```
MongoDB Connected Successfully
Server running on port 5000
```

## Troubleshooting

### Common Issues:

1. **"Authentication failed"**: Double-check your username and password in the connection string

2. **"Network access is denied"**: Make sure you've added your IP to the Network Access whitelist

3. **"Connection timed out"**: Check if your firewall allows outbound connections to MongoDB Atlas

4. **"SSL/TLS error"**: Ensure you're using `mongodb+srv://` (not `mongodb://`)

### Connection String Format:
```
mongodb+srv://username:password@cluster-name.region.mongodb.net/database-name?retryWrites=true&w=majority
```

## Security Best Practices

1. **Never commit `.env` files** - Add `.env` to your `.gitignore`
2. **Use strong passwords** - At least 12 characters with mixed case, numbers, and symbols
3. **Restrict network access** - Only allow IPs that need access
4. **Use separate users** - Create different users for development and production
5. **Enable 2FA** - Add two-factor authentication to your MongoDB Atlas account
