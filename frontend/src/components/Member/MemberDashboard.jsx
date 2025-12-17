import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../Shared/LoadingSpinner';
import api from '../../utils/api';

const MemberDashboard = () => {
    const { user } = useAuth();
    const [memberData, setMemberData] = useState(null);
    const [attendance, setAttendance] = useState([]);
    const [payments, setPayments] = useState([]);
    const [workoutPlans, setWorkoutPlans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchMemberData();
    }, []);

    const fetchMemberData = async () => {
        try {
            const profileRes = await api.get('/auth/me');

            if (profileRes.data.success && profileRes.data.data.profile) {
                const profile = profileRes.data.data.profile;
                setMemberData(profile);

                try {
                    const [attendanceRes, paymentsRes, plansRes] = await Promise.all([
                        api.get(`/attendance/member/${profile._id}?limit=5`).catch(() => ({ data: { success: false, data: [] } })),
                        api.get(`/payments/member/${profile._id}`).catch(() => ({ data: { success: false, data: [] } })),
                        api.get(`/workout-plans/member/${profile._id}`).catch(() => ({ data: { success: false, data: [] } }))
                    ]);

                    if (attendanceRes.data.success) setAttendance(attendanceRes.data.data || []);
                    if (paymentsRes.data.success) setPayments(paymentsRes.data.data || []);
                    if (plansRes.data.success) setWorkoutPlans(plansRes.data.data || []);

                } catch (additionalDataError) {
                    console.error('Error fetching additional data:', additionalDataError);
                }
            } else {
                setError('Member profile not found. Please contact administrator.');
            }
        } catch (error) {
            console.error('Error fetching member data:', error);
            setError('Failed to load member data. Please try refreshing the page.');
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <LoadingSpinner />;

    if (error) {
        return (
            <div className="container" style={{ padding: '2rem 1rem' }}>
                <div className="alert alert-error">{error}</div>
            </div>
        );
    }

    if (!memberData) {
        return (
            <div className="container" style={{ padding: '2rem 1rem' }}>
                <h1>Member Dashboard</h1>
                <div className="card">
                    <h3>Welcome!</h3>
                    <p className="text-muted">Profile setup in progress.</p>
                </div>
            </div>
        );
    }

    const daysUntilExpiry = memberData?.membershipExpiryDate
        ? Math.ceil((new Date(memberData.membershipExpiryDate) - new Date()) / (1000 * 60 * 60 * 24))
        : 0;

    const getPlanName = () => {
        if (!memberData?.membershipPlan) return null;
        if (memberData.membershipPlan.name) return memberData.membershipPlan.name;
        if (typeof memberData.membershipPlan === 'string') return 'Active Plan'; // Fallback if populate failed
        return 'Unknown Plan';
    };

    const planName = getPlanName();

    return (
        <div>
            <div className="container" style={{ padding: '2rem 1rem' }}>
                <h1 className="mb-2">Member Dashboard</h1>

                {/* Profile Card */}
                <div className="card mb-3">
                    <div className="flex-between mb-2">
                        <div>
                            <h2>{memberData?.name || 'Member'}</h2>
                            <p className="text-muted">Member ID: {memberData?.memberId || 'Pending'}</p>
                        </div>
                        <span className={`badge badge-${memberData?.status === 'Active' ? 'success' :
                            memberData?.status === 'Expired' ? 'danger' : 'warning'
                            }`} style={{ fontSize: '1rem', padding: '0.5rem 1rem' }}>
                            {memberData?.status || 'Pending'}
                        </span>
                    </div>

                    <div className="grid grid-3 gap-md">
                        <div>
                            <p className="text-muted">Age</p>
                            <p><strong>{memberData?.age || 'N/A'} years</strong></p>
                        </div>
                        <div>
                            <p className="text-muted">Gender</p>
                            <p><strong>{memberData?.gender || 'N/A'}</strong></p>
                        </div>
                        <div>
                            <p className="text-muted">Contact</p>
                            <p><strong>{memberData?.contact?.phone || 'N/A'}</strong></p>
                        </div>
                    </div>

                    {memberData?.membershipPlan ? (
                        <div className="mt-2" style={{
                            padding: '1rem',
                            background: 'var(--bg-tertiary)',
                            borderRadius: 'var(--radius-md)'
                        }}>
                            <h4>Current Plan: {planName}</h4>
                            <p className="text-muted">
                                Expires in <strong style={{ color: daysUntilExpiry < 7 ? 'var(--danger)' : 'var(--success)' }}>
                                    {daysUntilExpiry} days
                                </strong>
                            </p>
                        </div>
                    ) : (
                        <div className="mt-2" style={{
                            padding: '1rem',
                            background: 'rgba(255, 193, 7, 0.1)',
                            borderRadius: 'var(--radius-md)',
                            border: '1px solid rgba(255, 193, 7, 0.3)'
                        }}>
                            <p className="text-muted" style={{ margin: 0 }}>
                                ⚠️ No active membership plan. Please contact administrator to activate a plan.
                            </p>
                        </div>
                    )}
                </div>

                {/* Stats */}
                <div className="grid grid-3 mb-3">
                    <div className="card">
                        <h3 style={{ color: 'var(--primary-light)' }}>{attendance.length}</h3>
                        <p className="text-muted">Recent Visits</p>
                    </div>
                    <div className="card">
                        <h3 style={{ color: 'var(--success)' }}>
                            {payments.filter(p => p.status === 'Paid').length}
                        </h3>
                        <p className="text-muted">Payments Made</p>
                    </div>
                    <div className="card">
                        <h3 style={{ color: 'var(--accent)' }}>{workoutPlans.length}</h3>
                        <p className="text-muted">Workout Plans</p>
                    </div>
                </div>

                {/* Recent Attendance */}
                <div className="card mb-3">
                    <h3 className="mb-2">Recent Attendance</h3>
                    {attendance.length > 0 ? (
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Date</th>
                                    <th>Check In</th>
                                    <th>Check Out</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {attendance.map(record => (
                                    <tr key={record._id}>
                                        <td>{new Date(record.date).toLocaleDateString()}</td>
                                        <td>{new Date(record.checkIn).toLocaleTimeString()}</td>
                                        <td>{record.checkOut ? new Date(record.checkOut).toLocaleTimeString() : '-'}</td>
                                        <td><span className="badge badge-success">{record.status}</span></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <p className="text-muted">No attendance records yet. Visit the gym to start tracking!</p>
                    )}
                </div>

                {/* Workout Plans */}
                {workoutPlans.length > 0 ? (
                    <div className="card">
                        <h3 className="mb-2">My Workout Plans</h3>
                        <div className="grid grid-2 gap-md">
                            {workoutPlans.map(plan => (
                                <div key={plan._id} className="card">
                                    <h4>{plan.title}</h4>
                                    <p className="text-muted">By {plan.trainer?.name || 'Trainer'}</p>
                                    <p style={{ fontSize: '0.875rem' }}>{plan.description || 'No description'}</p>
                                    <span className={`badge badge-${plan.isActive ? 'success' : 'warning'}`}>
                                        {plan.isActive ? 'Active' : 'Inactive'}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                ) : (
                    <div className="card">
                        <h3 className="mb-2">My Workout Plans</h3>
                        <p className="text-muted">No workout plans assigned yet. Your trainer will create one for you soon!</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MemberDashboard;
