import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import GlobalNavbar from './components/Shared/GlobalNavbar';
import DashboardNavbar from './components/Shared/DashboardNavbar';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import ProtectedRoute from './components/Auth/ProtectedRoute';
import AdminDashboard from './components/Admin/AdminDashboard';
import MembersManagement from './components/Admin/MembersManagement';
import TrainersManagement from './components/Admin/TrainersManagement';
import PaymentsManagement from './components/Admin/PaymentsManagement';
import MembershipPlansManagement from './components/Admin/MembershipPlansManagement';
import TrainerDashboard from './components/Trainer/TrainerDashboard';
import MemberDashboard from './components/Member/MemberDashboard';
import MyMembers from './components/Trainer/MyMembers';
import TrainerAttendance from './components/Trainer/TrainerAttendance';
import TrainerWorkoutPlans from './components/Trainer/TrainerWorkoutPlans';
import TrainerScheduleTimings from './components/Trainer/TrainerScheduleTimings';
import MemberPayments from './components/Member/MemberPayments';
import MyAttendance from './components/Member/MyAttendance';
import MyTimings from './components/Member/MyTimings';
import MyWorkouts from './components/Member/MyWorkouts';
import LatencyMonitor from './components/Shared/LatencyMonitor';

const DashboardLayout = ({ children }) => {
  return (
    <>
      <DashboardNavbar />
      {children}
    </>
  );
};

const DashboardRouter = () => {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;

  const dashboardContent = () => {
    switch (user.role) {
      case 'admin':
        return <AdminDashboard />;
      case 'trainer':
        return <TrainerDashboard />;
      case 'member':
        return <MemberDashboard />;
      default:
        return <Navigate to="/login" replace />;
    }
  };

  return <DashboardLayout>{dashboardContent()}</DashboardLayout>;
};

function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <Router>
          <GlobalNavbar />
          <LatencyMonitor />
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Protected Dashboard Routes */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardRouter />
                </ProtectedRoute>
              }
            />

            {/* Admin Only Routes */}
            <Route
              path="/members"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <DashboardLayout>
                    <MembersManagement />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/trainers"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <DashboardLayout>
                    <TrainersManagement />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/membership-plans"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <DashboardLayout>
                    <MembershipPlansManagement />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/payments"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <DashboardLayout>
                    <PaymentsManagement />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />

            {/* Admin & Trainer Routes */}
            <Route
              path="/attendance"
              element={
                <ProtectedRoute allowedRoles={['admin', 'trainer']}>
                  <DashboardLayout>
                    <TrainerAttendance />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/classes"
              element={
                <ProtectedRoute allowedRoles={['admin', 'trainer']}>
                  <DashboardLayout>
                    <TrainerScheduleTimings />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/workout-plans"
              element={
                <ProtectedRoute allowedRoles={['admin', 'trainer']}>
                  <DashboardLayout>
                    <TrainerWorkoutPlans />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />

            {/* Trainer Routes */}
            <Route
              path="/my-members"
              element={
                <ProtectedRoute allowedRoles={['trainer']}>
                  <DashboardLayout>
                    <MyMembers />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />

            {/* Member Routes */}
            <Route
              path="/my-attendance"
              element={
                <ProtectedRoute allowedRoles={['member']}>
                  <DashboardLayout>
                    <MyAttendance />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-payments"
              element={
                <ProtectedRoute allowedRoles={['member']}>
                  <DashboardLayout>
                    <MemberPayments />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-classes"
              element={
                <ProtectedRoute allowedRoles={['member']}>
                  <DashboardLayout>
                    <MyTimings />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-workouts"
              element={
                <ProtectedRoute allowedRoles={['member']}>
                  <DashboardLayout>
                    <MyWorkouts />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            />

            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </Router>
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;
