import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../Shared/LoadingSpinner';
import api from '../../utils/api';

const MyTimings = () => {
    const { user } = useAuth();
    const { addToast } = useToast();
    const [timings, setTimings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchTimings = async () => {
            try {
                // Fetch classes where this member is enrolled
                // user.id is the MongoDB _id of the member
                const response = await api.get(`/classes?memberId=${user.id}`);
                if (response.data.success) {
                    setTimings(response.data.data);
                }
            } catch (error) {
                console.error('Error fetching timings:', error);
                setError('Failed to load timings');
                addToast('Failed to load timings', 'error');
            } finally {
                setLoading(false);
            }
        };

        if (user?.id) {
            fetchTimings();
        }
    }, [user, addToast]);

    if (loading) return <LoadingSpinner />;

    return (
        <div className="container" style={{ padding: '2rem' }}>
            <h1 className="mb-2">My Timings</h1>
            <p className="text-muted mb-2">Weekly schedule of your enrolled classes</p>

            {error && <div className="alert alert-error mb-2">{error}</div>}

            {timings.length === 0 ? (
                <div className="card text-center" style={{ padding: '3rem' }}>
                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📅</div>
                    <h3>No Classes Enrolled</h3>
                    <p className="text-muted">You haven't been assigned to any classes yet.</p>
                </div>
            ) : (
                <div className="grid grid-2 gap-md">
                    {timings.map(timing => (
                        <div key={timing._id} className="card" style={{ borderLeft: '4px solid var(--primary)' }}>
                            <div className="flex-between mb-1">
                                <h3>{timing.name}</h3>
                                <span className="badge badge-primary">{timing.type}</span>
                            </div>

                            <div className="grid grid-2 gap-sm" style={{ fontSize: '0.9rem' }}>
                                <div>
                                    <p className="text-muted mb-0">Schedule</p>
                                    <p style={{ fontWeight: 600 }}>
                                        {timing.schedule[0]?.day} <br />
                                        {timing.schedule[0]?.startTime} - {timing.schedule[0]?.endTime}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-muted mb-0">Trainer</p>
                                    <p style={{ fontWeight: 600 }}>{timing.trainer?.name || 'Assigned Trainer'}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MyTimings;
