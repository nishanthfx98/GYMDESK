import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../Shared/LoadingSpinner';
import api from '../../utils/api';

const TrainerAttendance = () => {
    const { user } = useAuth();
    const { addToast } = useToast();
    const [attendance, setAttendance] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [members, setMembers] = useState([]);
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [showManualModal, setShowManualModal] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    // Manual attendance form
    const [manualForm, setManualForm] = useState({
        memberId: '',
        checkIn: '',
        checkOut: '',
        reason: ''
    });

    useEffect(() => {
        fetchData();
    }, [selectedDate]);

    const fetchData = async () => {
        setLoading(true);
        try {
            // Fetch attendance for selected date
            const attendanceRes = await api.get(`/attendance?date=${selectedDate}`);
            if (attendanceRes.data.success) {
                setAttendance(attendanceRes.data.data);
            }

            // Fetch members for dropdown
            const membersRes = await api.get('/members');
            if (membersRes.data.success) {
                setMembers(membersRes.data.data);
            }
        } catch (error) {
            console.error('Error fetching data:', error);
            setError('Failed to load attendance data');
        } finally {
            setLoading(false);
        }
    };

    const handleManualOverride = async (e) => {
        e.preventDefault();
        try {
            const response = await api.post('/attendance/override', {
                memberId: manualForm.memberId,
                date: selectedDate,
                checkIn: `${selectedDate}T${manualForm.checkIn}`,
                checkOut: manualForm.checkOut ? `${selectedDate}T${manualForm.checkOut}` : null,
                reason: manualForm.reason
            });

            if (response.data.success) {
                addToast('Attendance record added successfully', 'success');
                setShowManualModal(false);
                setManualForm({ memberId: '', checkIn: '', checkOut: '', reason: '' });
                fetchData();
            }
        } catch (error) {
            addToast(error.response?.data?.message || 'Failed to add attendance record', 'error');
        }
    };

    const formatTime = (dateString) => {
        if (!dateString) return '-';
        return new Date(dateString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const getDuration = (checkIn, checkOut) => {
        if (!checkOut) return 'Active';
        const start = new Date(checkIn);
        const end = new Date(checkOut);
        const diff = end - start;
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        return `${hours}h ${minutes}m`;
    };

    if (loading) return <LoadingSpinner />;

    return (
        <div className="container" style={{ padding: '2rem 1rem' }}>
            <div className="flex-between mb-2">
                <div>
                    <h1>Attendance Management</h1>
                    <p className="text-muted">Track and manage member attendance</p>
                </div>
                <button
                    onClick={() => setShowManualModal(true)}
                    className="btn btn-primary"
                >
                    ➕ Manual Entry
                </button>
            </div>

            {/* Filters */}
            <div className="card mb-2" style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <label style={{ fontWeight: 600 }}>Select Date:</label>
                    <input
                        type="date"
                        className="form-input"
                        style={{ width: 'auto' }}
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                    />
                </div>
                <div style={{ flex: 1, minWidth: '200px' }}>
                    <input
                        type="text"
                        className="form-input"
                        placeholder="🔍 Search by member name or ID..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {error && <div className="alert alert-error mb-2">{error}</div>}

            {/* Attendance List */}
            {attendance.length === 0 ? (
                <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
                    <h3>No Attendance Records</h3>
                    <p className="text-muted">No attendance found for this date.</p>
                </div>
            ) : (
                <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '800px' }}>
                            <thead style={{ background: 'var(--bg-tertiary)' }}>
                                <tr>
                                    <th style={{ padding: '1rem', textAlign: 'left' }}>Member</th>
                                    <th style={{ padding: '1rem', textAlign: 'left' }}>Status</th>
                                    <th style={{ padding: '1rem', textAlign: 'left' }}>Check In</th>
                                    <th style={{ padding: '1rem', textAlign: 'left' }}>Check Out</th>
                                    <th style={{ padding: '1rem', textAlign: 'left' }}>Duration</th>

                                </tr>
                            </thead>
                            <tbody>
                                {attendance.filter(record =>
                                    record.member?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                    record.member?.memberId?.toLowerCase().includes(searchTerm.toLowerCase())
                                ).map((record) => (
                                    <tr key={record._id} style={{ borderBottom: '1px solid var(--border)' }}>
                                        <td style={{ padding: '1rem' }}>
                                            <div style={{ fontWeight: 600 }}>{record.member?.name || 'Unknown'}</div>
                                            <div className="text-muted" style={{ fontSize: '0.875rem' }}>
                                                {record.member?.memberId}
                                            </div>
                                        </td>
                                        <td style={{ padding: '1rem' }}>
                                            <span className={`badge badge-${record.checkOut ? 'success' : 'warning'
                                                }`}>
                                                {record.checkOut ? 'Completed' : 'Active Now'}
                                            </span>
                                        </td>
                                        <td style={{ padding: '1rem' }}>{formatTime(record.checkIn)}</td>
                                        <td style={{ padding: '1rem' }}>{formatTime(record.checkOut)}</td>
                                        <td style={{ padding: '1rem' }}>
                                            {getDuration(record.checkIn, record.checkOut)}
                                        </td>

                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Manual Entry Modal */}
            {showManualModal && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'rgba(0, 0, 0, 0.7)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000,
                    padding: '1rem'
                }}>
                    <div className="card" style={{ maxWidth: '500px', width: '100%' }}>
                        <h2 style={{ marginBottom: '1rem' }}>Add Manual Attendance</h2>

                        <form onSubmit={handleManualOverride}>
                            <div className="form-group">
                                <label className="form-label">Member *</label>
                                <select
                                    className="form-input"
                                    value={manualForm.memberId}
                                    onChange={(e) => setManualForm({ ...manualForm, memberId: e.target.value })}
                                    required
                                >
                                    <option value="">Select Member...</option>
                                    {members.map(m => (
                                        <option key={m._id} value={m._id}>{m.name} ({m.memberId})</option>
                                    ))}
                                </select>
                            </div>

                            <div className="grid grid-2 gap-sm">
                                <div className="form-group">
                                    <label className="form-label">Check In Time *</label>
                                    <input
                                        type="time"
                                        className="form-input"
                                        value={manualForm.checkIn}
                                        onChange={(e) => setManualForm({ ...manualForm, checkIn: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Check Out Time</label>
                                    <input
                                        type="time"
                                        className="form-input"
                                        value={manualForm.checkOut}
                                        onChange={(e) => setManualForm({ ...manualForm, checkOut: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Reason for Manual Entry</label>
                                <input
                                    type="text"
                                    className="form-input"
                                    placeholder="e.g., Forgot ID card, System downtime"
                                    value={manualForm.reason}
                                    onChange={(e) => setManualForm({ ...manualForm, reason: e.target.value })}
                                />
                            </div>

                            <div className="flex gap-sm">
                                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                                    Save Record
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShowManualModal(false)}
                                    className="btn btn-secondary"
                                    style={{ flex: 1 }}
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TrainerAttendance;
