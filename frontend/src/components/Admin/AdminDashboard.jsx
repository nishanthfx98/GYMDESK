import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import LoadingSpinner from '../Shared/LoadingSpinner';
import api from '../../utils/api';

const AdminDashboard = () => {
    const [stats, setStats] = useState({
        totalMembers: 0,
        activeMembers: 0,
        totalTrainers: 0,
        totalRevenue: 0
    });
    const [recentMembers, setRecentMembers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const [membersRes, trainersRes, paymentsRes] = await Promise.all([
                api.get('/members?limit=5'),
                api.get('/trainers'),
                api.get('/payments/stats/summary')
            ]);

            if (membersRes.data.success) {
                setRecentMembers(membersRes.data.data);
                setStats(prev => ({
                    ...prev,
                    totalMembers: membersRes.data.total,
                    activeMembers: membersRes.data.data.filter(m => m.status === 'Active').length
                }));
            }

            if (trainersRes.data.success) {
                setStats(prev => ({
                    ...prev,
                    totalTrainers: trainersRes.data.count
                }));
            }

            if (paymentsRes.data.success) {
                const paidStats = paymentsRes.data.data.statusStats.find(s => s._id === 'Paid');
                setStats(prev => ({
                    ...prev,
                    totalRevenue: paidStats?.totalAmount || 0
                }));
            }
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <LoadingSpinner />;

    return (
        <div>
            <div className="container" style={{ padding: '2rem 1rem' }}>
                <h1 className="mb-2">Admin Dashboard</h1>

                {/* Quick Actions */}
                <div className="card mb-3" style={{ borderLeft: '5px solid var(--primary)' }}>
                    <h2 className="mb-2">⚡ Quick Actions</h2>
                    <div className="grid grid-4 gap-md">
                        <Link to="/members" className="btn btn-primary" style={{ justifyContent: 'center', padding: '1rem' }}>
                            👥 Manage Members
                        </Link>
                        <Link to="/trainers" className="btn btn-primary" style={{ justifyContent: 'center', padding: '1rem' }}>
                            💪 Manage Trainers
                        </Link>
                        <Link to="/membership-plans" className="btn btn-secondary" style={{ justifyContent: 'center', padding: '1rem' }}>
                            📋 Membership Plans
                        </Link>
                        <Link to="/payments" className="btn btn-secondary" style={{ justifyContent: 'center', padding: '1rem' }}>
                            💰 Payments
                        </Link>
                        <Link to="/classes" className="btn btn-secondary" style={{ justifyContent: 'center', padding: '1rem' }}>
                            📅 Classes
                        </Link>
                        <Link to="/attendance" className="btn btn-secondary" style={{ justifyContent: 'center', padding: '1rem' }}>
                            📍 Attendance
                        </Link>
                        <Link to="/workout-plans" className="btn btn-secondary" style={{ justifyContent: 'center', padding: '1rem' }}>
                            📝 Workout Plans
                        </Link>
                    </div>
                </div>

                {/* Stats Grid */}
                <h3 className="mb-1">Overview</h3>
                <div className="grid grid-4 mb-3">
                    <div className="card">
                        <h3 style={{ color: 'var(--primary-light)' }}>{stats.totalMembers}</h3>
                        <p className="text-muted">Total Members</p>
                    </div>
                    <div className="card">
                        <h3 style={{ color: 'var(--success)' }}>{stats.activeMembers}</h3>
                        <p className="text-muted">Active Members</p>
                    </div>
                    <div className="card">
                        <h3 style={{ color: 'var(--accent)' }}>{stats.totalTrainers}</h3>
                        <p className="text-muted">Total Trainers</p>
                    </div>
                    <div className="card">
                        <h3 style={{ color: 'var(--success)' }}>₹{stats.totalRevenue.toLocaleString()}</h3>
                        <p className="text-muted">Total Revenue</p>
                    </div>
                </div>

                {/* Recent Members */}
                <div className="card">
                    <div className="flex-between mb-2">
                        <h3>Recent Members</h3>
                        <Link to="/members" className="btn btn-sm btn-outline">View All</Link>
                    </div>
                    {recentMembers.length > 0 ? (
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Member ID</th>
                                    <th>Name</th>
                                    <th>Contact</th>
                                    <th>Status</th>
                                    <th>Joined</th>
                                </tr>
                            </thead>
                            <tbody>
                                {recentMembers.map(member => (
                                    <tr key={member._id}>
                                        <td>{member.memberId}</td>
                                        <td>{member.name}</td>
                                        <td>{member.contact.phone}</td>
                                        <td>
                                            <span className={`badge badge-${member.status === 'Active' ? 'success' :
                                                member.status === 'Expired' ? 'danger' : 'warning'
                                                }`}>
                                                {member.status}
                                            </span>
                                        </td>
                                        <td>{new Date(member.createdAt).toLocaleDateString()}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <p className="text-muted">No members found</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
