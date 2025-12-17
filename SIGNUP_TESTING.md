# User Signup Testing & Troubleshooting Guide

## Common Issues and Solutions

### Issue 1: "Error registering user" but data is created

**Cause**: Backend creates user successfully but returns error due to validation or response handling

**Solution**: Check backend console logs for detailed error messages

**Test**:
```bash
# In backend directory
npm run dev

# Watch for console logs showing:
# - Registration attempt: {email, role, name}
# - User created: userId, email, role
# - Member/Trainer/Admin profile created: profileId
# - Registration successful for: email
```

---

### Issue 2: Validation errors not showing properly

**Cause**: Frontend not parsing backend validation errors correctly

**Solution**: Backend now returns errors in this format:
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "contact.phone",
      "message": "Phone must be 10 digits"
    }
  ]
}
```

Frontend AuthContext parses these and displays them.

---

### Issue 3: Phone number validation failing

**Cause**: Phone number must be exactly 10 digits (no spaces, dashes, or special characters)

**Solution**: 
- Enter only numbers: `1234567890` ✅
- Not: `123-456-7890` ❌
- Not: `123 456 7890` ❌

---

### Issue 4: Member profile not created

**Cause**: Registration creates User but fails to create Member/Trainer/Admin profile

**Solution**: Check backend logs for profile creation errors. Common causes:
- Missing required fields (name, age, gender, phone)
- Invalid data types
- Duplicate user reference

**Fix**: Backend now has rollback - if profile creation fails, user account is deleted

---

## Testing Registration Step-by-Step

### 1. Start Backend Server

```bash
cd e:\gym\backend
npm run dev
```

You should see:
```
Server running in development mode on port 5000
MongoDB Connected: localhost
```

### 2. Start Frontend Server

```bash
cd e:\gym\frontend
npm run dev
```

You should see:
```
VITE v5.x.x  ready in xxx ms
➜  Local:   http://localhost:5173/
```

### 3. Test Registration

Open browser to `http://localhost:5173/register`

**Test Data (Member)**:
```
Name: Test User
Email: testuser@gym.com
Age: 25
Gender: Male
Phone: 1234567890 (exactly 10 digits)
Role: Member
Address: 123 Test Street
Password: test123
Confirm Password: test123
```

**Test Data (Trainer)**:
```
Name: Test Trainer
Email: testtrainer@gym.com
Age: 30
Gender: Male
Phone: 9876543210
Role: Trainer
Address: 456 Trainer Ave
Password: trainer123
Confirm Password: trainer123
```

**Test Data (Admin)**:
```
Name: Test Admin
Email: testadmin@gym.com
Age: 35
Gender: Female
Phone: 5555555555
Role: Admin
Address: 789 Admin Blvd
Password: admin123
Confirm Password: admin123
```

### 4. Check Browser Console (F12)

You should see:
```
Registering user: {email, role, name, ...}
Registration response: {success: true, data: {...}}
Registration successful, user set: {...}
```

### 5. Check Backend Console

You should see:
```
POST /api/auth/register
Registration attempt: { email: 'testuser@gym.com', role: 'member', name: 'Test User' }
User created: 67abc123..., testuser@gym.com, member
Member profile created: 67def456...
Registration successful for: testuser@gym.com
```

### 6. Verify in MongoDB

```bash
mongosh mongodb://localhost:27017/gym-management

# Check user was created
db.users.find({email: "testuser@gym.com"})

# Check profile was created
db.members.find({"contact.email": "testuser@gym.com"})
# OR for trainers
db.trainers.find({"contact.email": "testtrainer@gym.com"})
# OR for admins
db.admins.find({"contact.email": "testadmin@gym.com"})
```

---

## Common Error Messages

### "User with this email already exists"
**Solution**: Email is already registered. Use a different email or delete the existing user:
```javascript
db.users.deleteOne({email: "testuser@gym.com"})
db.members.deleteOne({"contact.email": "testuser@gym.com"})
```

### "Phone must be 10 digits"
**Solution**: Enter exactly 10 numeric digits with no spaces or special characters

### "Password must be at least 6 characters"
**Solution**: Use a password with 6 or more characters

### "Passwords do not match"
**Solution**: Make sure Password and Confirm Password fields are identical

### "Age must be between 10 and 100"
**Solution**: Enter a valid age between 10 and 100

### "Validation failed"
**Solution**: Check the detailed error message below this. It will tell you which field has an issue.

---

## Debug Checklist

- [ ] Backend server is running on port 5000
- [ ] Frontend server is running on port 5173
- [ ] MongoDB is running
- [ ] Browser console is open (F12) to see logs
- [ ] Backend terminal is visible to see server logs
- [ ] Using exactly 10 digits for phone number
- [ ] Email is unique (not already registered)
- [ ] Password is at least 6 characters
- [ ] Passwords match

---

## Manual Testing with cURL

If you want to test the API directly:

```bash
# Test registration
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "curltest@gym.com",
    "password": "test123",
    "role": "member",
    "name": "Curl Test",
    "age": 25,
    "gender": "Male",
    "contact": {
      "phone": "1111111111",
      "address": "Test Address"
    }
  }'
```

Expected response:
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "...",
      "email": "curltest@gym.com",
      "role": "member"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

## If Issues Persist

1. **Clear MongoDB and start fresh**:
```javascript
mongosh mongodb://localhost:27017/gym-management
db.users.deleteMany({})
db.members.deleteMany({})
db.trainers.deleteMany({})
db.admins.deleteMany({})
```

2. **Clear browser localStorage**:
```javascript
// In browser console
localStorage.clear()
```

3. **Restart both servers**:
- Stop backend (Ctrl+C)
- Stop frontend (Ctrl+C)
- Start backend again
- Start frontend again

4. **Check environment variables**:
- Backend `.env` file exists
- `MONGODB_URI` is correct
- `JWT_SECRET` is set
- `FRONTEND_URL` matches frontend URL

---

## Success Indicators

✅ User redirected to dashboard after registration
✅ No error messages displayed
✅ User data visible in MongoDB
✅ Profile data visible in MongoDB
✅ Console logs show successful creation
✅ Can login with registered credentials
