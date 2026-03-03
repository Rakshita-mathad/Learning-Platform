# Learning Platform - Full Stack Application

A full-stack learning platform with React frontend and Node.js/Express backend.

## Project Structure

```
Learning Platform/
├── backend/
│   ├── models/
│   │   └── User.js          # User schema
│   ├── routes/
│   │   └── auth.js          # Auth routes (register, login, dashboard)
│   ├── middleware/
│   │   └── auth.js          # JWT verification middleware
│   ├── .env                 # Environment variables (secrets)
│   ├── package.json
│   └── server.js            # Express server
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Register.jsx
│   │   │   ├── Login.jsx
│   │   │   └── Dashboard.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── MONGODB_ATLAS_GUIDE.md   # MongoDB setup instructions
└── README.md
```

## Features

✅ User Registration  
✅ User Login  
✅ Password hashing with bcrypt  
✅ JWT token generation  
✅ Token stored in browser localStorage  
✅ Protected dashboard route  

## Prerequisites

- Node.js (v14 or higher)
- MongoDB Atlas account (free tier)

## Setup Instructions

### 1. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Configure environment variables
# Edit .env file with your MongoDB URI and JWT secret
```

### 2. Configure .env File

Edit [`backend/.env`](backend/.env):

```env
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_very_secure_jwt_secret_key_min_32_chars
```

See [`MONGODB_ATLAS_GUIDE.md`](MONGODB_ATLAS_GUIDE.md) for MongoDB setup.

### 3. Start Backend

```bash
cd backend
npm start
```

Server will run on `http://localhost:5000`

### 4. Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install
```

### 5. Start Frontend

```bash
cd frontend
npm run dev
```

Frontend will run on `http://localhost:3000`

## API Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/register` | Register new user | No |
| POST | `/api/auth/login` | Login user | No |
| GET | `/api/auth/dashboard` | Get user data | Yes |

### Register Request
```json
POST /api/auth/register
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

### Login Request
```json
POST /api/auth/login
{
  "email": "john@example.com",
  "password": "password123"
}
```

### Response (Login)
```json
{
  "token": "eyJhbGciOiJIUzI1...",
  "user": {
    "id": "...",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

### Protected Route Request
```
GET /api/auth/dashboard
Headers: Authorization: Bearer <token>
```

## Technology Stack

### Backend
- Node.js
- Express.js
- MongoDB (Mongoose)
- JWT (jsonwebtoken)
- Bcryptjs
- dotenv
- cors

### Frontend
- React 18
- React Router DOM 6
- Vite

## Security Notes

- Never commit `.env` files to version control
- JWT tokens expire after 1 hour
- Passwords are hashed using bcrypt with 10 salt rounds
- Tokens are verified using the secret from environment variables
