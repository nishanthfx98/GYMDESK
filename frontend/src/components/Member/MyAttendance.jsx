import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import Api from '../../utils/api';
import LoadingSpinner from '../Shared/LoadingSpinner';

const MyAttendance = () => {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState(null);
    const [history, setHistory] = useState([]);
    const [streak, setStreak] = useState(0);

    useEffect(() => {
        const fetchData = async () => {
            if (!user?.id) return;
            setLoading(true);
            try {
                // Fetch Stats (includes dates)
                const statsRes = await Api.get(`/attendance/stats/${user.id}`);
                if (statsRes.data.success) {
                    setStats(statsRes.data.data);
                    calculateStreak(statsRes.data.data.attendanceDates || []);
                }

                // Fetch History
                const historyRes = await Api.get(`/attendance/member/${user.id}?limit=10`);
                if (historyRes.data.success) {
                    setHistory(historyRes.data.data);
                }
            } catch (error) {
                console.error("Error loading attendance:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [user?.id]);

    const calculateStreak = (dates) => {
        if (!dates.length) return setStreak(0);

        // Convert to unique sorted date strings (YYYY-MM-DD)
        const uniqueDates = [...new Set(dates.map(d => new Date(d).toISOString().split('T')[0]))].sort().reverse();

        let currentStreak = 0;
        const today = new Date().toISOString().split('T')[0];
        const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

        // Check if user attended today or yesterday to start streak
        if (uniqueDates[0] !== today && uniqueDates[0] !== yesterday) {
            setStreak(0);
            return;
        }

        // Count consecutive days
        // Note: This matches simple consecutive days. 
        // For accurate streak accounting with gaps, we'd need more complex logic.
        // Assuming consecutive dates for now.

        // Simplified Logic: Just count consecutive days backwards
        let lastDate = new Date(uniqueDates[0]);
        currentStreak = 1;

        for (let i = 1; i < uniqueDates.length; i++) {
            const prevDate = new Date(uniqueDates[i]);
            const diffTime = Math.abs(lastDate - prevDate);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

            if (diffDays === 1) {
                currentStreak++;
                lastDate = prevDate;
            } else {
                break;
            }
        }
        setStreak(currentStreak);
    };

    const renderHeatmap = () => {
        const days = [];
        const today = new Date();
        const oneYearAgo = new Date();
        oneYearAgo.setFullYear(today.getFullYear() - 1);

        // Generate map of dates present
        const presentMap = new Set(
            (stats?.attendanceDates || []).map(d => new Date(d).toISOString().split('T')[0])
        );

        for (let d = new Date(oneYearAgo); d <= today; d.setDate(d.getDate() + 1)) {
            const dateStr = d.toISOString().split('T')[0];
            days.push({
                date: dateStr,
                present: presentMap.has(dateStr)
            });
        }

        return (
            <div className="heatmap-grid" style={{
                display: 'grid',
                gridTemplateRows: 'repeat(7, 1fr)',
                gridAutoFlow: 'column',
                gap: '4px',
                height: '120px', // Restrict height to force columns
                marginTop: '1rem'
            }}>
                {days.map((day, i) => (
                    <div
                        key={i}
                        title={`Visited on ${day.date}`}
                        style={{
                            width: '10px',
                            height: '10px',
                            borderRadius: '2px',
                            backgroundColor: day.present ? 'var(--success)' : 'var(--border)',
                            opacity: day.present ? 1 : 0.3
                        }}
                    />
                ))}
            </div>
        );
    };

    if (loading) return <LoadingSpinner />;

    return (
        <div className="container" style={{ padding: '2rem' }}>
            <h1 className="mb-2">My Attendance</h1>

            {/* Stats */}
            <div className="grid grid-3 gap-md mb-2">
                <div className="card flex-between" style={{ background: 'rgba(255, 152, 0, 0.1)', borderLeft: '4px solid orange' }}>
                    <div>
                        <h2>{streak} Days</h2>
                        <p className="text-muted">Current Streak 🔥</p>
                    </div>
                    <span style={{ fontSize: '2.5rem' }}>🔥</span>
                </div>
                <div className="card flex-between" style={{ background: 'rgba(33, 150, 243, 0.1)', borderLeft: '4px solid #2196F3' }}>
                    <div>
                        <h2>{stats?.totalDays || 0}</h2>
                        <p className="text-muted">Total Visits</p>
                    </div>
                    <span style={{ fontSize: '2.5rem' }}>📍</span>
                </div>
                <div className="card flex-between" style={{ background: 'rgba(76, 175, 80, 0.1)', borderLeft: '4px solid #4CAF50' }}>
                    <div>
                        <h2>{stats?.averageDurationMinutes || 0} min</h2>
                        <p className="text-muted">Avg. Session</p>
                    </div>
                    <span style={{ fontSize: '2.5rem' }}>⏱️</span>
                </div>
            </div>

            {/* Heatmap Section */}
            <div className="card mb-2">
                <h3>Activity Log</h3>
                <p className="text-muted" style={{ fontSize: '0.9rem' }}>Last 365 Days</p>
                <div style={{ overflowX: 'auto' }}>
                    {renderHeatmap()}
                </div>
                <div className="flex gap-sm mt-1" style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', alignItems: 'center' }}>
                    <span>Less</span>
                    <div style={{ width: '10px', height: '10px', borderRadius: '2px', backgroundColor: 'var(--border)', opacity: 0.3 }}></div>
                    <div style={{ width: '10px', height: '10px', borderRadius: '2px', backgroundColor: 'var(--success)' }}></div>
                    <span>More</span>
                </div>
            </div>

            {/* History Table */}
            <div className="card">
                <h3>Recent History</h3>
                <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem' }}>
                    <thead>
                        <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--border)' }}>
                            <th style={{ padding: '0.5rem' }}>Date</th>
                            <th style={{ padding: '0.5rem' }}>Check In</th>
                            <th style={{ padding: '0.5rem' }}>Check Out</th>
                            <th style={{ padding: '0.5rem' }}>Duration</th>
                        </tr>
                    </thead>
                    <tbody>
                        {history.map(record => (
                            <tr key={record._id} style={{ borderBottom: '1px solid var(--border)' }}>
                                <td style={{ padding: '0.5rem' }}>{new Date(record.date).toLocaleDateString()}</td>
                                <td style={{ padding: '0.5rem' }}>{new Date(record.checkIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
                                <td style={{ padding: '0.5rem' }}>
                                    {record.checkOut ? new Date(record.checkOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-'}
                                </td>
                                <td style={{ padding: '0.5rem' }}>
                                    {record.checkOut ?
                                        `${Math.round((new Date(record.checkOut) - new Date(record.checkIn)) / 60000)} min`
                                        : 'Active'}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default MyAttendance;
