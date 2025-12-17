import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../Shared/LoadingSpinner';
import api from '../../utils/api';

const TrainerWorkoutPlans = () => {
    const { user } = useAuth();
    const { addToast } = useToast();
    const [plans, setPlans] = useState([]);
    const [members, setMembers] = useState([]);
    const [exercises, setExercises] = useState([]); // Library of exercises
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editingPlan, setEditingPlan] = useState(null);

    // Form State
    const [formData, setFormData] = useState({
        memberId: '',
        title: '',
        description: '',
        duration: '',
        difficulty: 'Intermediate',
        workoutPlanData: [] // The actual structured plan
    });

    const [showExerciseModal, setShowExerciseModal] = useState(false);
    const [newExercise, setNewExercise] = useState({ name: '', muscleGroup: 'Chest' });

    // Assign Modal State
    const [showAssignModal, setShowAssignModal] = useState(false);
    const [assignData, setAssignData] = useState({
        originalPlan: null,
        targetMemberId: '',
        newTitle: ''
    });

    // Temporary state for adding an exercise to the plan
    const [exerciseForm, setExerciseForm] = useState({
        day: 'Monday',
        exerciseId: '', // Selected from library
        sets: '',
        reps: '',
        notes: ''
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [plansRes, profileRes, exercisesRes] = await Promise.all([
                api.get('/workout-plans'),
                api.get('/auth/me'),
                api.get('/exercises')
            ]);

            if (plansRes.data.success) {
                setPlans(plansRes.data.data);
            }

            if (profileRes.data.success && profileRes.data.data.profile) {
                setMembers(profileRes.data.data.profile.assignedMembers || []);
            }

            if (exercisesRes.data.success) {
                setExercises(exercisesRes.data.data);
            }
        } catch (error) {
            console.error('Error fetching data:', error);
            setError('Failed to load data');
        } finally {
            setLoading(false);
        }
    };

    const handleCreateExercise = async (e) => {
        e.preventDefault();
        try {
            const res = await api.post('/exercises', newExercise);
            if (res.data.success) {
                setExercises(prev => [...prev, res.data.data].sort((a, b) => a.name.localeCompare(b.name)));
                setExerciseForm(prev => ({ ...prev, exerciseId: res.data.data._id }));
                setShowExerciseModal(false);
                setNewExercise({ name: '', muscleGroup: 'Chest' });
                addToast('Exercise added to library!', 'success');
            }
        } catch (error) {
            addToast(error.response?.data?.message || 'Failed to create exercise', 'error');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this workout plan?')) return;

        try {
            const response = await api.delete(`/workout-plans/${id}`);
            if (response.data.success) {
                setPlans(plans.filter(p => p._id !== id));
                addToast('Workout plan deleted successfully', 'success');
            }
        } catch (error) {
            addToast(error.response?.data?.message || 'Failed to delete plan', 'error');
        }
    };

    const handleAssignClick = (plan) => {
        setAssignData({
            originalPlan: plan,
            targetMemberId: '',
            newTitle: plan.title
        });
        setShowAssignModal(true);
    };

    const handleAssignSubmit = async (e) => {
        e.preventDefault();
        if (!assignData.targetMemberId) {
            addToast('Please select a member', 'error');
            return;
        }

        try {
            const payload = {
                member: assignData.targetMemberId,
                trainer: user.id,
                title: assignData.newTitle,
                description: assignData.assignData?.originalPlan?.description || '',
                workoutPlan: assignData.originalPlan.workoutPlan || [], // Copy the exercises
                isActive: true
            };

            const response = await api.post('/workout-plans', payload);

            if (response.data.success) {
                addToast('✓ Plan assigned to member successfully!', 'success');
                setShowAssignModal(false);
                fetchData();
            }
        } catch (error) {
            console.error(error);
            addToast(error.response?.data?.message || 'Failed to assign plan', 'error');
        }
    };

    const addExerciseToPlan = () => {
        if (!exerciseForm.exerciseId || !exerciseForm.sets || !exerciseForm.reps) {
            addToast('Please fill in Exercise, Sets, and Reps', 'error');
            return;
        }

        const selectedExerciseObj = exercises.find(e => e._id === exerciseForm.exerciseId);
        if (!selectedExerciseObj) return;

        setFormData(prev => {
            const newData = [...prev.workoutPlanData];
            const dayIndex = newData.findIndex(d => d.day === exerciseForm.day);

            const newExercise = {
                name: selectedExerciseObj.name,
                sets: parseInt(exerciseForm.sets),
                reps: exerciseForm.reps,
                notes: exerciseForm.notes
            };

            if (dayIndex >= 0) {
                newData[dayIndex].exercises.push(newExercise);
            } else {
                newData.push({
                    day: exerciseForm.day,
                    exercises: [newExercise]
                });
            }
            return { ...prev, workoutPlanData: newData };
        });

        // Reset partial form
        setExerciseForm(prev => ({
            ...prev,
            sets: '',
            reps: '',
            notes: ''
        }));
    };

    const removeExerciseFromPlan = (dayName, exerciseIndex) => {
        setFormData(prev => {
            const newData = prev.workoutPlanData.map(dayGroup => {
                if (dayGroup.day === dayName) {
                    const newExercises = dayGroup.exercises.filter((_, idx) => idx !== exerciseIndex);
                    return { ...dayGroup, exercises: newExercises };
                }
                return dayGroup;
            }).filter(dayGroup => dayGroup.exercises.length > 0); // Remove day if empty

            return { ...prev, workoutPlanData: newData };
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                member: formData.memberId,
                trainer: user.id,
                title: formData.title,
                description: formData.description,
                workoutPlan: formData.workoutPlanData, // The constructed plan
                isActive: true
            };

            let response;
            if (editingPlan) {
                response = await api.put(`/workout-plans/${editingPlan._id}`, payload);
            } else {
                response = await api.post('/workout-plans', payload);
            }

            if (response.data.success) {
                addToast(editingPlan ? 'Plan updated!' : 'Plan created!', 'success');
                setShowModal(false);
                setEditingPlan(null);
                setFormData({ memberId: '', title: '', description: '', duration: '', difficulty: 'Intermediate', workoutPlanData: [] });
                fetchData();
            }
        } catch (error) {
            console.error(error);
            addToast(error.response?.data?.message || 'Failed to save plan', 'error');
        }
    };

    const openEditModal = (plan) => {
        setEditingPlan(plan);
        setFormData({
            memberId: plan.member?._id,
            title: plan.title,
            description: plan.description || '',
            duration: '4',
            difficulty: 'Intermediate',
            workoutPlanData: plan.workoutPlan || []
        });
        setShowModal(true);
    };

    if (loading) return <LoadingSpinner />;

    return (
        <div className="container" style={{ padding: '2rem 1rem' }}>
            <div className="flex-between mb-2">
                <div>
                    <h1>Workout Plans</h1>
                    <p className="text-muted">Create unique plans or clone existing ones</p>
                </div>
                <button
                    onClick={() => {
                        setEditingPlan(null);
                        setFormData({ memberId: '', title: '', description: '', duration: '', difficulty: 'Intermediate', workoutPlanData: [] });
                        setShowModal(true);
                    }}
                    className="btn btn-primary"
                >
                    ➕ Create New Plan
                </button>
            </div>

            {error && <div className="alert alert-error mb-2">{error}</div>}

            <div className="grid grid-2 gap-md">
                {plans.map(plan => (
                    <div key={plan._id} className="card" style={{ position: 'relative' }}>
                        <div className="flex-between mb-1">
                            <h3>{plan.title}</h3>
                            <button
                                onClick={() => handleDelete(plan._id)}
                                style={{
                                    background: 'var(--danger)',
                                    color: 'white',
                                    border: 'none',
                                    borderRadius: '50%',
                                    width: '24px',
                                    height: '24px',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}
                                title="Delete Plan"
                            >
                                ×
                            </button>
                        </div>

                        <div className="mb-2">
                            <p className="text-muted" style={{ fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                                Assigned to: <strong>{plan.member?.name || 'Unknown Member'}</strong>
                            </p>
                            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                                {plan.description || 'No description provided.'}
                            </p>
                            <div className="flex gap-sm mt-1 mb-1">
                                <span className="badge badge-primary">{plan.workoutPlan?.length || 0} Days</span>
                            </div>

                            {/* Exercises Preview */}
                            <div style={{ background: 'var(--bg-secondary)', padding: '0.5rem', borderRadius: '4px', fontSize: '0.85rem' }}>
                                {plan.workoutPlan && plan.workoutPlan.length > 0 ? (
                                    plan.workoutPlan.slice(0, 3).map((day, idx) => (
                                        <div key={idx} className="mb-1">
                                            <strong style={{ display: 'block', color: 'var(--primary)' }}>{day.day}:</strong>
                                            <span className="text-muted">
                                                {day.exercises?.map(e => e.name).join(', ') || 'No exercises'}
                                            </span>
                                        </div>
                                    ))
                                ) : (
                                    <span className="text-muted">No exercises added yet.</span>
                                )}
                                {plan.workoutPlan?.length > 3 && <div className="text-muted fs-sm">...and {plan.workoutPlan.length - 3} more days</div>}
                            </div>
                        </div>

                        <div className="flex gap-sm">
                            <button
                                onClick={() => openEditModal(plan)}
                                className="btn btn-secondary"
                                style={{ flex: 1, padding: '0.5rem' }}
                            >
                                ✏️ Edit Details
                            </button>
                            <button
                                onClick={() => handleAssignClick(plan)}
                                className="btn btn-outline"
                                style={{ flex: 1, padding: '0.5rem' }}
                                title="Assign this plan to another member"
                            >
                                📋 Assign to...
                            </button>
                        </div>
                    </div>
                ))}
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
                    <div className="card" style={{ maxWidth: '800px', width: '90%', maxHeight: '90vh', overflow: 'auto' }}>
                        <h2>{editingPlan ? 'Edit Workout Plan' : 'Create Workout Plan'}</h2>

                        <form onSubmit={handleSubmit}>
                            {/* Basic Details */}
                            <div className="grid grid-2 gap-sm">
                                <div className="form-group">
                                    <label className="form-label">Plan Title *</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        value={formData.title}
                                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Assign to Member *</label>
                                    <select
                                        className="form-input"
                                        value={formData.memberId}
                                        onChange={(e) => setFormData({ ...formData, memberId: e.target.value })}
                                        required
                                        disabled={!!editingPlan}
                                    >
                                        <option value="">Select a member...</option>
                                        {members.map(m => (
                                            <option key={m._id} value={m._id}>{m.name} ({m.memberId})</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Description</label>
                                <textarea
                                    className="form-input"
                                    rows="2"
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                ></textarea>
                            </div>

                            <hr style={{ margin: '1.5rem 0', borderColor: 'var(--border)' }} />

                            {/* Plan Builder */}
                            <h3 className="mb-2">Plan Builder</h3>

                            <div style={{ background: 'var(--bg-tertiary)', padding: '1.5rem', borderRadius: 'var(--radius-md)', marginBottom: '1rem' }}>
                                <h4 className="mb-2" style={{ borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>Add Exercises</h4>

                                {/* Day Selection */}
                                <div className="form-group mb-2">
                                    <label className="form-label">Select Day</label>
                                    <select
                                        className="form-input"
                                        value={exerciseForm.day}
                                        onChange={e => setExerciseForm({ ...exerciseForm, day: e.target.value })}
                                        style={{ maxWidth: '200px' }}
                                    >
                                        {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(d => (
                                            <option key={d} value={d}>{d}</option>
                                        ))}
                                    </select>
                                </div>

                                {/* Exercise Input Row */}
                                <div style={{
                                    display: 'grid',
                                    gridTemplateColumns: 'minmax(200px, 3fr) 1fr 1fr auto',
                                    gap: '1rem',
                                    alignItems: 'end'
                                }}>
                                    <div className="form-group mb-0">
                                        <div className="flex-between mb-1">
                                            <label className="form-label mb-0">Exercise</label>
                                            <button
                                                type="button"
                                                className="btn-text"
                                                onClick={() => setShowExerciseModal(true)}
                                                style={{
                                                    fontSize: '0.75rem',
                                                    color: 'var(--primary)',
                                                    background: 'rgba(33, 150, 243, 0.1)',
                                                    padding: '0.25rem 0.75rem',
                                                    borderRadius: '20px',
                                                    fontWeight: '600',
                                                    border: '1px solid rgba(33, 150, 243, 0.2)'
                                                }}
                                            >
                                                + Create New
                                            </button>
                                        </div>
                                        <select
                                            className="form-input"
                                            value={exerciseForm.exerciseId}
                                            onChange={e => setExerciseForm({ ...exerciseForm, exerciseId: e.target.value })}
                                        >
                                            <option value="">Choose Exercise...</option>
                                            {exercises.map(ex => (
                                                <option key={ex._id} value={ex._id}>{ex.name}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="form-group mb-0">
                                        <label className="form-label">Sets</label>
                                        <input
                                            type="number"
                                            className="form-input"
                                            placeholder="3"
                                            min="1"
                                            value={exerciseForm.sets}
                                            onChange={e => setExerciseForm({ ...exerciseForm, sets: e.target.value })}
                                        />
                                    </div>

                                    <div className="form-group mb-0">
                                        <label className="form-label">Reps</label>
                                        <input
                                            type="text" className="form-input" placeholder="10"
                                            value={exerciseForm.reps}
                                            onChange={e => setExerciseForm({ ...exerciseForm, reps: e.target.value })}
                                        />
                                    </div>

                                    <button
                                        type="button"
                                        onClick={addExerciseToPlan}
                                        className="btn btn-primary"
                                        style={{ height: '42px', padding: '0 1.5rem' }}
                                        title="Add to Plan"
                                    >
                                        Add ⬇️
                                    </button>
                                </div>
                            </div>

                            {/* Current Plan Display */}
                            <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                                {formData.workoutPlanData.length === 0 ? (
                                    <p className="text-muted text-center">No exercises added yet.</p>
                                ) : (
                                    formData.workoutPlanData.map((dayGroup, dayIdx) => (
                                        <div key={dayIdx} className="card mb-1" style={{ padding: '0.75rem' }}>
                                            <h5 style={{ borderBottom: '1px solid var(--border)', paddingBottom: '0.25rem', marginBottom: '0.5rem' }}>
                                                {dayGroup.day}
                                            </h5>
                                            {dayGroup.exercises.map((ex, exIdx) => (
                                                <div key={exIdx} className="flex-between" style={{ fontSize: '0.9rem', marginBottom: '0.25rem' }}>
                                                    <span>• <strong>{ex.name}</strong>: {ex.sets} x {ex.reps}</span>
                                                    <button
                                                        type="button"
                                                        onClick={() => removeExerciseFromPlan(dayGroup.day, exIdx)}
                                                        style={{ color: 'var(--danger)', background: 'none', border: 'none', cursor: 'pointer' }}
                                                    >
                                                        Remove
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    ))
                                )}
                            </div>

                            <div className="flex gap-sm mt-3">
                                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                                    {editingPlan ? 'Save Changes' : 'Create Plan'}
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

            {/* Assign Plan Modal */}
            {showAssignModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.8)', zIndex: 1100,
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                    <div className="card" style={{ width: '500px', maxWidth: '90%' }}>
                        <h2>Assign Plan</h2>
                        <p className="text-muted mb-2">
                            Copying <strong>"{assignData.originalPlan?.title}"</strong> to a new member.
                        </p>

                        <form onSubmit={handleAssignSubmit}>
                            <div className="form-group">
                                <label className="form-label">Select Member *</label>
                                <select
                                    className="form-input"
                                    value={assignData.targetMemberId}
                                    onChange={e => setAssignData({ ...assignData, targetMemberId: e.target.value })}
                                    required
                                >
                                    <option value="">Choose Member...</option>
                                    {members.map(m => (
                                        <option key={m._id} value={m._id}>{m.name} ({m.memberId})</option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Plan Title for Member</label>
                                <input
                                    className="form-input"
                                    value={assignData.newTitle}
                                    onChange={e => setAssignData({ ...assignData, newTitle: e.target.value })}
                                    placeholder="e.g. Weight Loss Plan"
                                    required
                                />
                            </div>

                            <div className="alert alert-info" style={{ fontSize: '0.9rem' }}>
                                ℹ️ This will create a copy of the workout schedule for the selected member.
                            </div>

                            <div className="flex gap-sm mt-2">
                                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                                    Confirm Assignment
                                </button>
                                <button type="button" onClick={() => setShowAssignModal(false)} className="btn btn-secondary" style={{ flex: 1 }}>
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Quick Add Exercise Modal */}
            {showExerciseModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.8)', zIndex: 1100,
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                    <div className="card" style={{ width: '400px' }}>
                        <h3>Add New Exercise</h3>
                        <form onSubmit={handleCreateExercise}>
                            <div className="form-group">
                                <label className="form-label">Name</label>
                                <input
                                    className="form-input"
                                    value={newExercise.name}
                                    onChange={e => setNewExercise({ ...newExercise, name: e.target.value })}
                                    placeholder="e.g. Jumping Jacks"
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Muscle Group</label>
                                <select
                                    className="form-input"
                                    value={newExercise.muscleGroup}
                                    onChange={e => setNewExercise({ ...newExercise, muscleGroup: e.target.value })}
                                >
                                    {['Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Core', 'Cardio', 'Full Body'].map(g => (
                                        <option key={g} value={g}>{g}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="flex gap-sm mt-2">
                                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Save</button>
                                <button type="button" onClick={() => setShowExerciseModal(false)} className="btn btn-secondary" style={{ flex: 1 }}>Cancel</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TrainerWorkoutPlans;
