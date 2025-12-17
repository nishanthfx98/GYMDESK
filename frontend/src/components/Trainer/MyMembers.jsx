import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../Shared/LoadingSpinner';
import api from '../../utils/api';

const MyMembers = () => {
    const { user } = useAuth();
    const { addToast } = useToast();
    const [assignedMembers, setAssignedMembers] = useState([]);
    const [allMembers, setAllMembers] = useState([]);
    const [classes, setClasses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [searchResults, setSearchResults] = useState([]); // Store search results
    const [isSearching, setIsSearching] = useState(false); // UI state for search
    const [selectedMember, setSelectedMember] = useState(null);
    const [showWorkoutModal, setShowWorkoutModal] = useState(false);
    const [showClassModal, setShowClassModal] = useState(false);
    const [showAddMemberModal, setShowAddMemberModal] = useState(false);

    // Workout form state
    const [workoutForm, setWorkoutForm] = useState({
        title: '',
        description: '',
        duration: ''
    });

    // Class form state
    const [selectedClassId, setSelectedClassId] = useState('');

    useEffect(() => {
        fetchData();
    }, []);

    // Optimization: Debounce search to reduce API calls (300ms delay)
    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            if (searchTerm) {
                performSearch();
            } else {
                setSearchResults([]); // Clear when empty
            }
        }, 300);

        return () => clearTimeout(delayDebounceFn);
    }, [searchTerm]);

    const fetchData = async () => {
        try {
            const profileRes = await api.get('/auth/me');
            if (profileRes.data.success && profileRes.data.data.profile) {
                setAssignedMembers(profileRes.data.data.profile.assignedMembers || []);
            }
            // We no longer fetch ALL members here to improve performance

            const classesRes = await api.get('/classes');
            if (classesRes.data.success) {
                setClasses(classesRes.data.data);
            }
        } catch (error) {
            console.error('Error fetching data:', error);
            setError('Failed to load data');
        } finally {
            setLoading(false);
        }
    };

    const performSearch = async () => {
        if (!searchTerm) return;
        setIsSearching(true);
        try {
            // Server-side search for better performance on large datasets
            const response = await api.get(`/members?search=${searchTerm}`);
            if (response.data.success) {
                // Filter out already assigned members from the search results
                // This logic is moved from client-side to prevent duplicates in results
                const available = response.data.data.filter(
                    m => !assignedMembers.some(am => am._id === m._id)
                );
                setSearchResults(available);
            }
        } catch (error) {
            console.error('Search error:', error);
        } finally {
            setIsSearching(false);
        }
    };

    const handleAssignMember = async (memberId) => {
        try {
            const response = await api.post(`/trainers/${user.id}/assign-member`, { memberId });
            if (response.data.success) {
                addToast('✓ Member assigned successfully!', 'success');
                fetchData();
                setShowAddMemberModal(false);
                setSearchTerm('');
            }
        } catch (error) {
            addToast(error.response?.data?.message || 'Failed to assign member', 'error');
        }
    };

    const handleCheckIn = async (memberId) => {
        const member = assignedMembers.find(m => m._id === memberId);
        if (member && member.status !== 'Active') {
            addToast(`Cannot check in: Member is ${member.status}`, 'error');
            return;
        }

        try {
            const response = await api.post('/attendance/check-in', { memberId });
            if (response.data.success) {
                addToast('✓ Member checked in successfully!', 'success');
            }
        } catch (error) {
            addToast(error.response?.data?.message || 'Failed to check in member', 'error');
        }
    };

    const handleCheckOut = async (memberId) => {
        const member = assignedMembers.find(m => m._id === memberId);
        if (member && member.status !== 'Active') {
            addToast(`Cannot check out: Member is ${member.status}`, 'error');
            return;
        }

        try {
            const response = await api.post('/attendance/check-out', { memberId });
            if (response.data.success) {
                addToast('✓ Member checked out successfully!', 'success');
            }
        } catch (error) {
            addToast(error.response?.data?.message || 'Failed to check out member', 'error');
        }
    };

    const handleCreateWorkoutPlan = async (e) => {
        e.preventDefault();

        try {
            const response = await api.post('/workout-plans', {
                member: selectedMember._id,
                trainer: user.id,
                title: workoutForm.title,
                description: workoutForm.description,
                duration: parseInt(workoutForm.duration),
                exercises: [],
                isActive: true
            });

            if (response.data.success) {
                addToast('✓ Workout plan created successfully!', 'success');
                setShowWorkoutModal(false);
                setWorkoutForm({ title: '', description: '', duration: '' });
                setSelectedMember(null);
            }
        } catch (error) {
            addToast(error.response?.data?.message || 'Failed to create workout plan', 'error');
        }
    };

    const handleAssignClass = async (e) => {
        e.preventDefault();

        if (!selectedClassId) {
            addToast('Please select a class', 'error');
            return;
        }

        try {
            const response = await api.post(`/classes/${selectedClassId}/enroll`, {
                memberId: selectedMember._id
            });

            if (response.data.success) {
                addToast('✓ Member enrolled in class successfully!', 'success');
                setShowClassModal(false);
                setSelectedClassId('');
                setSelectedMember(null);
            }
        } catch (error) {
            addToast(error.response?.data?.message || 'Failed to enroll member in class', 'error');
        }
    };

    if (loading) return <LoadingSpinner />;

    return (
        <div className="container" style={{ padding: '2rem 1rem' }}>
            {/* Header Section */}
            <header style={{ marginBottom: '2rem' }}>
                <div className="flex-between" style={{ marginBottom: '1rem' }}>
                    <div>
                        <h1 style={{ marginBottom: '0.5rem' }}>My Members</h1>
                        <p className="text-muted">Manage your assigned members and their training</p>
                    </div>
                    <button
                        onClick={() => setShowAddMemberModal(true)}
                        className="btn btn-primary"
                        style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                    >
                        <span style={{ fontSize: '1.25rem' }}>➕</span>
                        Add Member
                    </button>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-2 gap-md">
                    <div className="card" style={{ textAlign: 'center' }}>
                        <h2 style={{ color: 'var(--primary)', marginBottom: '0.5rem' }}>
                            {assignedMembers.length}
                        </h2>
                        <p className="text-muted">Total Members</p>
                    </div>
                    <div className="card" style={{ textAlign: 'center' }}>
                        <h2 style={{ color: 'var(--success)', marginBottom: '0.5rem' }}>
                            {assignedMembers.filter(m => m.status === 'Active').length}
                        </h2>
                        <p className="text-muted">Active Members</p>
                    </div>
                </div>
            </header >

            {error && (
                <div className="alert alert-error mb-2">
                    {error}
                </div>
            )}

            {/* Members List */}
            <section>
                <h2 style={{ marginBottom: '1rem' }}>Assigned Members</h2>

                {assignedMembers.length === 0 ? (
                    <div className="card" style={{ textAlign: 'center', padding: '3rem 1rem' }}>
                        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>👥</div>
                        <h3>No Members Assigned Yet</h3>
                        <p className="text-muted" style={{ marginBottom: '1.5rem' }}>
                            Start by adding members to your roster
                        </p>
                        <button
                            onClick={() => setShowAddMemberModal(true)}
                            className="btn btn-primary"
                        >
                            ➕ Add Your First Member
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-1 gap-md">
                        {assignedMembers.map(member => (
                            <article key={member._id} className="card">
                                {/* Member Header */}
                                <div className="flex-between" style={{ marginBottom: '1rem' }}>
                                    <div>
                                        <h3 style={{ marginBottom: '0.25rem' }}>{member.name}</h3>
                                        <p className="text-muted" style={{ fontSize: '0.875rem' }}>
                                            ID: {member.memberId}
                                        </p>
                                    </div>
                                    <span className={`badge badge-${member.status === 'Active' ? 'success' :
                                        member.status === 'Expired' ? 'danger' : 'warning'
                                        }`} style={{ fontSize: '0.875rem', padding: '0.5rem 1rem' }}>
                                        {member.status}
                                    </span>
                                </div>

                                {/* Member Details */}
                                <div style={{
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                                    gap: '1rem',
                                    padding: '1rem',
                                    background: 'var(--bg-tertiary)',
                                    borderRadius: 'var(--radius-md)',
                                    marginBottom: '1rem'
                                }}>
                                    <div>
                                        <p className="text-muted" style={{ fontSize: '0.75rem', marginBottom: '0.25rem' }}>
                                            AGE & GENDER
                                        </p>
                                        <p style={{ fontWeight: 600 }}>{member.age} • {member.gender}</p>
                                    </div>
                                    <div>
                                        <p className="text-muted" style={{ fontSize: '0.75rem', marginBottom: '0.25rem' }}>
                                            CONTACT
                                        </p>
                                        <p style={{ fontWeight: 600 }}>{member.contact?.phone}</p>
                                    </div>
                                    {member.membershipPlan && (
                                        <div>
                                            <p className="text-muted" style={{ fontSize: '0.75rem', marginBottom: '0.25rem' }}>
                                                PLAN
                                            </p>
                                            <p style={{ fontWeight: 600 }}>{member.membershipPlan.name}</p>
                                        </div>
                                    )}
                                </div>

                                {/* Action Sections */}
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

                                    {/* Attendance Control */}
                                    <div style={{ paddingBottom: '1rem', borderBottom: '1px solid var(--border)' }}>
                                        <p className="text-muted" style={{ fontSize: '0.75rem', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                            Daily Attendance
                                        </p>
                                        <div className="flex gap-sm">
                                            <button
                                                onClick={() => handleCheckIn(member._id)}
                                                className="btn btn-success"
                                                style={{ flex: 1, fontSize: '0.9rem' }}
                                            >
                                                👋 Check In
                                            </button>
                                            <button
                                                onClick={() => handleCheckOut(member._id)}
                                                className="btn btn-outline"
                                                style={{ flex: 1, fontSize: '0.9rem' }}
                                            >
                                                👋 Check Out
                                            </button>
                                        </div>
                                    </div>

                                    {/* Management Control */}
                                    <div>
                                        <p className="text-muted" style={{ fontSize: '0.75rem', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                            Activity Management
                                        </p>
                                        <div className="grid grid-2 gap-sm">
                                            <button
                                                onClick={() => {
                                                    if (member.status !== 'Active') {
                                                        addToast(`Cannot assign timing: Member is ${member.status}`, 'error');
                                                        return;
                                                    }
                                                    setSelectedMember(member);
                                                    setShowClassModal(true);
                                                }}
                                                className="btn btn-secondary"
                                                style={{ fontSize: '0.9rem', justifyContent: 'center' }}
                                                title="Assign a specific time slot to avoid rush"
                                            >
                                                ⏰ Assign Timing
                                            </button>
                                            <button
                                                onClick={() => {
                                                    if (member.status !== 'Active') {
                                                        addToast(`Cannot create plan: Member is ${member.status}`, 'error');
                                                        return;
                                                    }
                                                    setSelectedMember(member);
                                                    setShowWorkoutModal(true);
                                                }}
                                                className="btn btn-secondary"
                                                style={{ fontSize: '0.9rem', justifyContent: 'center' }}
                                            >
                                                📝 Workout Plan
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </section>

            {/* Add Member Modal */}
            {
                showAddMemberModal && (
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
                        <div className="card" style={{ maxWidth: '600px', width: '100%', maxHeight: '80vh', overflow: 'auto' }}>
                            <div className="flex-between" style={{ marginBottom: '1.5rem' }}>
                                <h2 style={{ margin: 0 }}>Add Member to Your Roster</h2>
                                <button
                                    onClick={() => {
                                        setShowAddMemberModal(false);
                                        setSearchTerm('');
                                    }}
                                    style={{
                                        background: 'transparent',
                                        border: 'none',
                                        fontSize: '1.5rem',
                                        cursor: 'pointer',
                                        color: 'var(--text-secondary)'
                                    }}
                                >
                                    ✕
                                </button>
                            </div>

                            {/* Search */}
                            <div className="form-group">
                                <input
                                    type="text"
                                    className="form-input"
                                    placeholder="🔍 Search members by name or ID..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>

                            {/* Available Members List */}
                            <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                                {isSearching ? (
                                    <div style={{ textAlign: 'center', padding: '2rem' }}>
                                        <div className="spinner"></div>
                                        <p className="text-muted">Searching...</p>
                                    </div>
                                ) : searchResults.length === 0 ? (
                                    <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                                        {searchTerm ? 'No members found matching query' : 'Type to search members...'}
                                    </div>
                                ) : (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                        {searchResults.map(member => (
                                            <div
                                                key={member._id}
                                                style={{
                                                    padding: '1rem',
                                                    border: '1px solid var(--border)',
                                                    borderRadius: 'var(--radius-md)',
                                                    display: 'flex',
                                                    justifyContent: 'space-between',
                                                    alignItems: 'center',
                                                    transition: 'all 0.2s ease'
                                                }}
                                                onMouseEnter={(e) => {
                                                    e.currentTarget.style.borderColor = 'var(--primary)';
                                                    e.currentTarget.style.background = 'rgba(99, 102, 241, 0.05)';
                                                }}
                                                onMouseLeave={(e) => {
                                                    e.currentTarget.style.borderColor = 'var(--border)';
                                                    e.currentTarget.style.background = 'transparent';
                                                }}
                                            >
                                                <div>
                                                    <p style={{ fontWeight: 600, marginBottom: '0.25rem' }}>
                                                        {member.name}
                                                    </p>
                                                    <p className="text-muted" style={{ fontSize: '0.875rem' }}>
                                                        {member.memberId} • {member.age}y • {member.gender}
                                                    </p>
                                                </div>
                                                <button
                                                    onClick={() => handleAssignMember(member._id)}
                                                    className="btn btn-primary"
                                                    style={{ fontSize: '0.875rem' }}
                                                >
                                                    ➕ Add
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )
            }

            {/* Workout Plan Modal */}
            {
                showWorkoutModal && (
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
                            <h2 style={{ marginBottom: '0.5rem' }}>Create Workout Plan</h2>
                            <p className="text-muted" style={{ marginBottom: '1.5rem' }}>For: {selectedMember?.name}</p>

                            <form onSubmit={handleCreateWorkoutPlan}>
                                <div className="form-group">
                                    <label className="form-label">Plan Title *</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        placeholder="e.g., Beginner Strength Training"
                                        value={workoutForm.title}
                                        onChange={(e) => setWorkoutForm({ ...workoutForm, title: e.target.value })}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Description *</label>
                                    <textarea
                                        className="form-input"
                                        rows="3"
                                        placeholder="Describe the workout plan goals..."
                                        value={workoutForm.description}
                                        onChange={(e) => setWorkoutForm({ ...workoutForm, description: e.target.value })}
                                        required
                                    ></textarea>
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Duration (weeks) *</label>
                                    <input
                                        type="number"
                                        className="form-input"
                                        placeholder="e.g., 4"
                                        min="1"
                                        max="52"
                                        value={workoutForm.duration}
                                        onChange={(e) => setWorkoutForm({ ...workoutForm, duration: e.target.value })}
                                        required
                                    />
                                </div>

                                <div className="flex gap-sm">
                                    <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                                        Create Plan
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShowWorkoutModal(false);
                                            setSelectedMember(null);
                                            setWorkoutForm({ title: '', description: '', duration: '' });
                                        }}
                                        className="btn btn-secondary"
                                        style={{ flex: 1 }}
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )
            }

            {/* Class Assignment Modal */}
            {
                showClassModal && (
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
                            <h2 style={{ marginBottom: '0.5rem' }}>Assign Training Timings</h2>
                            <p className="text-muted" style={{ marginBottom: '1.5rem' }}>Member: {selectedMember?.name}</p>

                            <form onSubmit={handleAssignClass}>
                                <div className="form-group">
                                    <label className="form-label">Select Training Time *</label>
                                    <select
                                        className="form-input"
                                        value={selectedClassId}
                                        onChange={(e) => setSelectedClassId(e.target.value)}
                                        required
                                    >
                                        <option value="">Choose a training time...</option>
                                        {classes.map(cls => (
                                            <option key={cls._id} value={cls._id}>
                                                {cls.name} - {cls.schedule?.day} {cls.schedule?.startTime}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {classes.length === 0 && (
                                    <p className="text-muted" style={{ fontSize: '0.875rem', marginBottom: '1rem' }}>
                                        No classes available. Create classes first to enroll members.
                                    </p>
                                )}

                                <div className="flex gap-sm">
                                    <button
                                        type="submit"
                                        className="btn btn-primary"
                                        style={{ flex: 1 }}
                                        disabled={classes.length === 0}
                                    >
                                        Assign Timing
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShowClassModal(false);
                                            setSelectedMember(null);
                                            setSelectedClassId('');
                                        }}
                                        className="btn btn-secondary"
                                        style={{ flex: 1 }}
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )
            }
        </div >
    );
};

export default MyMembers;
