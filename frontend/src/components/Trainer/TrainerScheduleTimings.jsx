import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../Shared/LoadingSpinner';
import api from '../../utils/api';

const TrainerScheduleTimings = () => {
    const { user } = useAuth();
    const { addToast } = useToast();
    const [schedules, setSchedules] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editingSchedule, setEditingSchedule] = useState(null);

    // Form State
    const [formData, setFormData] = useState({
        name: '',
        type: 'General',
        day: 'Monday',
        startTime: '',
        endTime: '',
        capacity: '20',
        duration: '60',
        level: 'All Levels'
    });

    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const types = ['Yoga', 'Zumba', 'CrossFit', 'Pilates', 'Boxing', 'Aerobics', 'Cardio', 'Weight Training', 'Dance', 'Martial Arts', 'General'];

    useEffect(() => {
        fetchSchedules();
    }, []);

    const fetchSchedules = async () => {
        try {
            setLoading(true);
            const response = await api.get('/classes'); // Using 'classes' endpoint for backend compatibility
            if (response.data.success) {
                setSchedules(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching schedules:', error);
            setError('Failed to load schedules');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this schedule?')) return;

        try {
            const response = await api.delete(`/classes/${id}`);
            if (response.data.success) {
                setSchedules(schedules.filter(s => s._id !== id));
                addToast('Schedule deleted successfully', 'success');
            }
        } catch (error) {
            addToast(error.response?.data?.message || 'Failed to delete schedule', 'error');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                name: formData.name,
                type: formData.type,
                trainer: user.id,
                schedule: [{
                    day: formData.day,
                    startTime: formData.startTime,
                    endTime: formData.endTime
                }],
                capacity: parseInt(formData.capacity),
                duration: parseInt(formData.duration),
                level: formData.level,
                isActive: true
            };

            const apiCall = editingSchedule
                ? api.put(`/classes/${editingSchedule._id}`, payload)
                : api.post('/classes', payload);

            const response = await apiCall;

            if (response.data.success) {
                addToast(editingSchedule ? 'Schedule updated!' : 'Schedule created!', 'success');
                setShowModal(false);
                setEditingSchedule(null);
                setFormData({
                    name: '', type: 'General', day: 'Monday',
                    startTime: '', endTime: '', capacity: '20',
                    duration: '60', level: 'All Levels'
                });
                fetchSchedules();
            }
        } catch (error) {
            console.error(error);
            addToast(error.response?.data?.message || 'Failed to save schedule', 'error');
        }
    };

    const openEditModal = (schedule) => {
        setEditingSchedule(schedule);
        const s = schedule.schedule[0] || {};
        setFormData({
            name: schedule.name,
            type: schedule.type,
            day: s.day || 'Monday',
            startTime: s.startTime || '',
            endTime: s.endTime || '',
            capacity: schedule.capacity.toString(),
            duration: schedule.duration.toString(),
            level: schedule.level
        });
        setShowModal(true);
    };

    if (loading) return <LoadingSpinner />;

    return (
        <div className="container" style={{ padding: '2rem 1rem' }}>
            <div className="flex-between mb-2">
                <div>
                    <h1>Schedule Timings</h1>
                    <p className="text-muted">Manage your training schedule and slots</p>
                </div>
                <button
                    onClick={() => {
                        setEditingSchedule(null);
                        setFormData({
                            name: '', type: 'General', day: 'Monday',
                            startTime: '', endTime: '', capacity: '20',
                            duration: '60', level: 'All Levels'
                        });
                        setShowModal(true);
                    }}
                    className="btn btn-primary"
                >
                    ➕ Add New Timing
                </button>
            </div>

            {error && <div className="alert alert-error mb-2">{error}</div>}

            <div className="grid grid-2 gap-md">
                {schedules.map(schedule => (
                    <div key={schedule._id} className="card" style={{ position: 'relative' }}>
                        <div className="flex-between mb-1">
                            <div>
                                <h3>{schedule.name}</h3>
                                <span className="badge badge-primary" style={{ fontSize: '0.7rem' }}>{schedule.type}</span>
                            </div>
                            <div className="flex gap-sm">
                                <button
                                    onClick={() => openEditModal(schedule)}
                                    className="btn-icon"
                                    title="Edit"
                                    style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem' }}
                                >
                                    ✏️
                                </button>
                                <button
                                    onClick={() => handleDelete(schedule._id)}
                                    className="btn-icon"
                                    title="Delete"
                                    style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem' }}
                                >
                                    ❌
                                </button>
                            </div>
                        </div>

                        <div className="grid grid-2 gap-sm mb-2" style={{ fontSize: '0.9rem' }}>
                            <div>
                                <p className="text-muted mb-0">Day & Time</p>
                                <p style={{ fontWeight: 600 }}>
                                    {schedule.schedule[0]?.day} <br />
                                    {schedule.schedule[0]?.startTime} - {schedule.schedule[0]?.endTime}
                                </p>
                            </div>
                            <div>
                                <p className="text-muted mb-0">Capacity</p>
                                <p style={{ fontWeight: 600 }}>
                                    {schedule.enrolledMembers?.length || 0} / {schedule.capacity} Members
                                </p>
                            </div>
                            <div>
                                <p className="text-muted mb-0">Level</p>
                                <p style={{ fontWeight: 600 }}>{schedule.level}</p>
                            </div>
                            <div>
                                <p className="text-muted mb-0">Trainer</p>
                                <p style={{ fontWeight: 600 }}>{schedule.trainer?.name || 'You'}</p>
                            </div>
                        </div>
                    </div>
                ))}

                {schedules.length === 0 && (
                    <div className="card" style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '3rem' }}>
                        <h3>No Scheduled Timings</h3>
                        <p className="text-muted">Create a new timing slot to get started.</p>
                    </div>
                )}
            </div>

            {/* Create/Edit Modal */}
            {showModal && (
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
                    zIndex: 1000
                }}>
                    <div className="card" style={{ maxWidth: '600px', width: '90%', maxHeight: '90vh', overflow: 'auto' }}>
                        <h2>{editingSchedule ? 'Edit Timing' : 'Add New Timing'}</h2>

                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label className="form-label">Timing Name *</label>
                                <input
                                    type="text"
                                    className="form-input"
                                    placeholder="e.g. Morning Yoga Session"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    required
                                />
                            </div>

                            <div className="grid grid-2 gap-sm">
                                <div className="form-group">
                                    <label className="form-label">Type</label>
                                    <select
                                        className="form-input"
                                        value={formData.type}
                                        onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                                    >
                                        {types.map(t => <option key={t}>{t}</option>)}
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Level</label>
                                    <select
                                        className="form-input"
                                        value={formData.level}
                                        onChange={(e) => setFormData({ ...formData, level: e.target.value })}
                                    >
                                        <option>All Levels</option>
                                        <option>Beginner</option>
                                        <option>Intermediate</option>
                                        <option>Advanced</option>
                                    </select>
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Day of Week *</label>
                                <select
                                    className="form-input"
                                    value={formData.day}
                                    onChange={(e) => setFormData({ ...formData, day: e.target.value })}
                                >
                                    {days.map(d => <option key={d}>{d}</option>)}
                                </select>
                            </div>

                            <div className="grid grid-2 gap-sm">
                                <div className="form-group">
                                    <label className="form-label">Start Time *</label>
                                    <input
                                        type="time"
                                        className="form-input"
                                        value={formData.startTime}
                                        onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">End Time *</label>
                                    <input
                                        type="time"
                                        className="form-input"
                                        value={formData.endTime}
                                        onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="grid grid-2 gap-sm">
                                <div className="form-group">
                                    <label className="form-label">Capacity</label>
                                    <input
                                        type="number"
                                        className="form-input"
                                        value={formData.capacity}
                                        onChange={e => setFormData({ ...formData, capacity: e.target.value })}
                                        required
                                        min="1"
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Duration (minutes)</label>
                                    <input
                                        type="number"
                                        className="form-input"
                                        value={formData.duration}
                                        onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                                        min="15"
                                    />
                                </div>
                            </div>

                            <div className="flex gap-sm mt-2">
                                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                                    {editingSchedule ? 'Save Changes' : 'Create Timing'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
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

export default TrainerScheduleTimings;
