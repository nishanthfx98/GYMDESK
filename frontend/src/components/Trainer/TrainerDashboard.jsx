import { useState, useEffect } from 'react';
import LoadingSpinner from '../Shared/LoadingSpinner';
import api from '../../utils/api';

const TrainerDashboard = () => {
    const [assignedMembers, setAssignedMembers] = useState([]);
    const [workoutPlans, setWorkoutPlans] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchTrainerData();
    }, []);

    const fetchTrainerData = async () => {
        try {
            const [membersRes, plansRes] = await Promise.all([
                api.get('/auth/me'),
                api.get('/workout-plans')
            ]);

            if (membersRes.data.success && membersRes.data.data.profile) {
                setAssignedMembers(membersRes.data.data.profile.assignedMembers || []);
            }

            if (plansRes.data.success) {
                setWorkoutPlans(plansRes.data.data);
            }
        } catch (error) {
            console.error('Error fetching trainer data:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <LoadingSpinner />;

    return (
        <div>
            <div className="container" style={{ padding: '2rem 1rem' }}>
                <h1 className="mb-2">Trainer Dashboard</h1>

                {/* Stats */}
                <div className="grid grid-3 mb-3">
                    <div className="card">
                        <h3 style={{ color: 'var(--primary-light)' }}>{assignedMembers.length}</h3>
                        <p className="text-muted">Assigned Members</p>
                    </div>
                    <div className="card">
                        <h3 style={{ color: 'var(--success)' }}>{workoutPlans.length}</h3>
                        <p className="text-muted">Active Plans</p>
                    </div>
                    <div className="card">
                        <h3 style={{ color: 'var(--accent)' }}>
                            {workoutPlans.filter(p => p.isActive).length}
                        </h3>
                        <p className="text-muted">Active Workout Plans</p>
                    </div>
                </div>

                {/* Assigned Members */}
                <div className="card mb-3">
                    <h3 className="mb-2">My Assigned Members</h3>
                    {assignedMembers.length > 0 ? (
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Member ID</th>
                                    <th>Name</th>
                                    <th>Contact</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {assignedMembers.map(member => (
                                    <tr key={member._id}>
                                        <td>{member.memberId}</td>
                                        <td>{member.name}</td>
                                        <td>{member.contact?.phone}</td>
                                        <td>
                                            <span className={`badge badge-${member.status === 'Active' ? 'success' : 'danger'
                                                }`}>
                                                {member.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <p className="text-muted">No members assigned yet</p>
                    )}
                </div>

                {/* Workout Plans */}
                <div className="card">
                    <h3 className="mb-2">Workout Plans</h3>
                    {workoutPlans.length > 0 ? (
                        <div className="grid grid-2 gap-md">
                            {workoutPlans.slice(0, 6).map(plan => (
                                <div key={plan._id} className="card">
                                    <h4>{plan.title}</h4>
                                    <p className="text-muted">{plan.member?.name}</p>
                                    <p style={{ fontSize: '0.875rem' }}>
                                        {plan.description || 'No description'}
                                    </p>
                                    <span className={`badge badge-${plan.isActive ? 'success' : 'warning'}`}>
                                        {plan.isActive ? 'Active' : 'Inactive'}
                                    </span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-muted">No workout plans created yet</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default TrainerDashboard;
