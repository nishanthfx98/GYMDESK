# Quick Start Commands

## Start the Application

### Option 1: Using PowerShell (Recommended for Windows)

**Terminal 1 - Backend:**
```powershell
cd e:\gym\backend
powershell -ExecutionPolicy Bypass -Command "npm run dev"
```

**Terminal 2 - Frontend:**
```powershell
cd e:\gym\frontend
powershell -ExecutionPolicy Bypass -Command "npm run dev"
```

### Option 2: Using CMD

**Terminal 1 - Backend:**
```cmd
cd e:\gym\backend
npm run dev
```

**Terminal 2 - Frontend:**
```cmd
cd e:\gym\frontend
npm run dev
```

### Option 3: Using Git Bash

**Terminal 1 - Backend:**
```bash
cd /e/gym/backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd /e/gym/frontend
npm run dev
```

---

## Access the Application

Once both servers are running:

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000
- **Health Check**: http://localhost:5000/api/health

---

## Test Registration

1. Go to: http://localhost:5173/register
2. Fill in the form with test data
3. Click "Create Account"
4. You should be redirected to the dashboard

**Quick Test Credentials:**
```
Email: test@gym.com
Password: test123
Name: Test User
Age: 25
Gender: Male
Phone: 1234567890
Role: Member
```

---

## MongoDB Commands

### Start MongoDB
```bash
mongod
```

### Connect to MongoDB
```bash
mongosh mongodb://localhost:27017/gym-management
```

### View Collections
```javascript
show collections
db.users.find().pretty()
db.members.find().pretty()
```

### Clear All Data (Fresh Start)
```javascript
db.users.deleteMany({})
db.members.deleteMany({})
db.trainers.deleteMany({})
db.admins.deleteMany({})
```

---

## Troubleshooting

### Backend won't start
- Make sure MongoDB is running
- Check if port 5000 is available
- Verify `.env` file exists in backend folder

### Frontend won't start
- Check if port 5173 is available
- Verify `node_modules` exists (run `npm install` if not)

### Registration fails
- Open browser console (F12) to see error details
- Check backend terminal for error logs
- Verify MongoDB is running and accessible

---

## Stop the Servers

Press `Ctrl + C` in each terminal window
