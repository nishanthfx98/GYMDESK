# Gym Management System - MERN Stack

A comprehensive gym management system built with the MERN stack (MongoDB, Express.js, React, Node.js) featuring member management, trainer assignment, attendance tracking, payment processing, class scheduling, and workout/diet plan management with role-based access control.

## 🚀 Features

### Core Features
- **Member Management**: Registration with auto-generated unique IDs, profile CRUD, membership status tracking
- **Membership Plans**: Monthly/Quarterly/Yearly plans with auto-expiry handling
- **Trainer Management**: Profile management, specializations, availability scheduling, member assignment
- **Attendance Tracking**: Check-in/check-out system, history, auto-block for expired members
- **Payment & Billing**: Multiple payment modes, invoice generation, payment history

### Intermediate Features
- **Class Scheduling**: Create classes with time slots, capacity management, member enrollment
- **Workout & Diet Plans**: Custom plans, progress tracking with measurements, trainer feedback

### Security & Scalability
- JWT-based authentication with bcrypt password hashing
- Role-based authorization (Admin, Trainer, Member)
- Input validation with express-validator
- RESTful API design with pagination
- Responsive UI with modern dark theme

## 📋 Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or MongoDB Atlas)
- npm or yarn

## 🛠️ Installation

### 1. Clone or navigate to the project directory
```bash
cd e:\gym
```

### 2. Backend Setup
```bash
cd backend
npm install

# Configure environment variables
# Edit .env file with your MongoDB URI and JWT secret
```

### 3. Frontend Setup
```bash
cd ../frontend
npm install
```

## ⚙️ Configuration

### Backend (.env)
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/gym-management
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d
FRONTEND_URL=http://localhost:5173
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:5000/api
```

## 🚀 Running the Application

### Start MongoDB
Make sure MongoDB is running on your system.

### Start Backend Server
```bash
cd backend
npm run dev
```
Server will run on http://localhost:5000

### Start Frontend Development Server
```bash
cd frontend
npm run dev
```
Frontend will run on http://localhost:5173

## 👥 Default User Roles

After setting up, you can register users with different roles:
- **Admin**: Full system access
- **Trainer**: Manage assigned members, create workout plans
- **Member**: View profile, attendance, payments, workout plans

## 📚 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user profile
- `POST /api/auth/logout` - Logout user

### Members
- `GET /api/members` - Get all members (Admin, Trainer)
- `GET /api/members/:id` - Get single member
- `POST /api/members` - Create member (Admin)
- `PUT /api/members/:id` - Update member (Admin, Member)
- `DELETE /api/members/:id` - Delete member (Admin)
- `PATCH /api/members/:id/status` - Update member status (Admin)
- `GET /api/members/check-expiry` - Check expired memberships (Admin)

### Membership Plans
- `GET /api/membership-plans` - Get all plans
- `GET /api/membership-plans/:id` - Get single plan
- `POST /api/membership-plans` - Create plan (Admin)
- `PUT /api/membership-plans/:id` - Update plan (Admin)
- `DELETE /api/membership-plans/:id` - Delete plan (Admin)

### Trainers
- `GET /api/trainers` - Get all trainers
- `GET /api/trainers/:id` - Get single trainer
- `POST /api/trainers` - Create trainer (Admin)
- `PUT /api/trainers/:id` - Update trainer (Admin, Trainer)
- `DELETE /api/trainers/:id` - Delete trainer (Admin)
- `POST /api/trainers/:id/assign-member` - Assign member (Admin)
- `POST /api/trainers/:id/remove-member` - Remove member (Admin)

### Attendance
- `POST /api/attendance/check-in` - Check-in member
- `POST /api/attendance/check-out` - Check-out member
- `GET /api/attendance` - Get all attendance (Admin, Trainer)
- `GET /api/attendance/member/:memberId` - Get member attendance
- `GET /api/attendance/stats/:memberId` - Get attendance statistics
- `POST /api/attendance/override` - Manual attendance (Admin)

### Payments
- `GET /api/payments` - Get all payments (Admin)
- `GET /api/payments/:id` - Get single payment
- `GET /api/payments/member/:memberId` - Get member payments
- `POST /api/payments` - Create payment (Admin)
- `PATCH /api/payments/:id/status` - Update payment status (Admin)
- `GET /api/payments/stats/summary` - Get payment statistics (Admin)

### Classes
- `GET /api/classes` - Get all classes
- `GET /api/classes/:id` - Get single class
- `POST /api/classes` - Create class (Admin)
- `PUT /api/classes/:id` - Update class (Admin)
- `DELETE /api/classes/:id` - Delete class (Admin)
- `POST /api/classes/:id/enroll` - Enroll member
- `POST /api/classes/:id/unenroll` - Unenroll member

### Workout Plans
- `GET /api/workout-plans` - Get all plans (Admin, Trainer)
- `GET /api/workout-plans/:id` - Get single plan
- `GET /api/workout-plans/member/:memberId` - Get member plans
- `POST /api/workout-plans` - Create plan (Admin, Trainer)
- `PUT /api/workout-plans/:id` - Update plan (Admin, Trainer)
- `DELETE /api/workout-plans/:id` - Delete plan (Admin)
- `POST /api/workout-plans/:id/progress` - Add progress
- `POST /api/workout-plans/:id/feedback` - Add feedback (Trainer)

## 🏗️ Project Structure

```
gym/
├── backend/
│   ├── controllers/      # Request handlers
│   ├── models/          # Database models
│   ├── routes/          # API routes
│   ├── middleware/      # Auth & validation
│   ├── server.js        # Entry point
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/  # React components
│   │   ├── context/     # Context providers
│   │   ├── utils/       # Utilities
│   │   ├── App.jsx      # Main app
│   │   └── main.jsx     # Entry point
│   └── package.json
└── README.md
```

## 🎨 Tech Stack

**Frontend:**
- React 18
- React Router v6
- Axios
- Modern CSS with CSS Variables

**Backend:**
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT for authentication
- bcrypt for password hashing
- express-validator for input validation

## 📝 License

This project is open source and available for educational purposes.

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

## 📧 Contact

For any queries or support, please contact the development team.
