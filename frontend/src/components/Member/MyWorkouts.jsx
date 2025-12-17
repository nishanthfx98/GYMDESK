import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../Shared/LoadingSpinner';
import api from '../../utils/api';

const MyWorkouts = () => {
    const { user } = useAuth();
    const { addToast } = useToast();
    const [workouts, setWorkouts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchWorkouts = async () => {
            try {
                // Fetch workout plans for this member
                const response = await api.get(`/workout-plans/member/${user.id}`);
                if (response.data.success) {
                    setWorkouts(response.data.data);
                }
            } catch (error) {
                console.error('Error fetching workouts:', error);
                setError('Failed to load workout plans');
                addToast('Failed to load workout plans', 'error');
            } finally {
                setLoading(false);
            }
        };

        if (user?.id) {
            fetchWorkouts();
        }
    }, [user, addToast]);
    if (loading) return <LoadingSpinner />;

    return (
        <div className="container" style={{ padding: '2rem' }}>
            <h1 className="mb-2">My Workouts</h1>
            <p className="text-muted mb-2">Your personalized training plans</p>

            {error && <div className="alert alert-error mb-2">{error}</div>}

            {workouts.length === 0 ? (
                <div className="card text-center" style={{ padding: '3rem' }}>
                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>💪</div>
                    <h3>No Workout Plans Yet</h3>
                    <p className="text-muted">Your trainer hasn't assigned any workout plans.</p>
                </div>
            ) : (
                <div className="grid grid-1 gap-md">
                    {workouts.map(plan => (
                        <div key={plan._id} className="card">
                            <div className="flex-between mb-1">
                                <div>
                                    <h3>{plan.title}</h3>
                                    <p className="text-muted mb-0" style={{ fontSize: '0.9rem' }}>
                                        Duration: {plan.duration} weeks • Assigned by {plan.trainer?.name}
                                    </p>
                                </div>
                            </div>

                            <div style={{ marginTop: '1rem', borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
                                <p className="text-muted italic mb-2">{plan.description}</p>

                                {plan.workoutPlan && plan.workoutPlan.length > 0 ? (
                                    <div className="grid grid-1 gap-md">
                                        {plan.workoutPlan.map((dayPlan, dayIdx) => (
                                            <div key={dayIdx}>
                                                <h4 style={{ marginBottom: '0.5rem', color: 'var(--primary)' }}>
                                                    {dayPlan.day}
                                                </h4>
                                                {dayPlan.exercises && dayPlan.exercises.length > 0 ? (
                                                    <div className="grid grid-1 gap-xs">
                                                        {dayPlan.exercises.map((ex, exIdx) => (
                                                            <div key={exIdx} style={{
                                                                background: 'var(--bg-tertiary)',
                                                                padding: '0.5rem 0.75rem',
                                                                borderRadius: 'var(--radius-sm)',
                                                                display: 'flex',
                                                                justifyContent: 'space-between',
                                                                alignItems: 'center'
                                                            }}>
                                                                <span style={{ fontWeight: 500, fontSize: '0.9rem' }}>{ex.name}</span>
                                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                                    <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                                                        {ex.sets} x {ex.reps}
                                                                    </span>
                                                                    {ex.notes && (
                                                                        <span title={ex.notes} style={{ cursor: 'help', fontSize: '0.8rem' }}>ℹ️</span>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                ) : (
                                                    <p className="text-muted italic">Rest Day</p>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-muted">No exercises listed in this plan.</p>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MyWorkouts;
