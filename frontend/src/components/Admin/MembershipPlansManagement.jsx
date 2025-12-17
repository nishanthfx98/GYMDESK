import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../Shared/LoadingSpinner';
import api from '../../utils/api';

const MembershipPlansManagement = () => {
    const { addToast } = useToast();
    const [plans, setPlans] = useState([]);
    const [loading, setLoading] = useState(true);

    // Modal & Form State
    const [showModal, setShowModal] = useState(false);
    const [modalMode, setModalMode] = useState('create'); // 'create' or 'edit'
    const [activePlanId, setActivePlanId] = useState(null);

    const initialFormState = {
        name: '',
        price: '',
        duration: 1,
        durationType: 'Monthly',
        description: '',
        features: '', // Comma separated for input
        isActive: true
    };
    const [formData, setFormData] = useState(initialFormState);

    useEffect(() => {
        fetchPlans();
    }, []);

    const fetchPlans = async () => {
        try {
            const response = await api.get('/membership-plans');
            if (response.data.success) {
                setPlans(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching plans:', error);
            addToast('Failed to load membership plans', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleCreateClick = () => {
        setModalMode('create');
        setFormData(initialFormState);
        setShowModal(true);
    };

    const handleEditClick = (plan) => {
        setModalMode('edit');
        setActivePlanId(plan._id);
        setFormData({
            ...plan,
            features: plan.features ? plan.features.join(', ') : ''
        });
        setShowModal(true);
    };

    const handleDeleteClick = async (id) => {
        if (!window.confirm('Are you sure you want to delete this plan?')) return;
        try {
            await api.delete(`/membership-plans/${id}`);
            addToast('Plan deleted successfully', 'success');
            fetchPlans();
        } catch (error) {
            addToast(error.response?.data?.message || 'Failed to delete plan', 'error');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                ...formData,
                features: formData.features.split(',').map(f => f.trim()).filter(f => f)
            };

            if (modalMode === 'create') {
                await api.post('/membership-plans', payload);
                addToast('Plan created successfully!', 'success');
            } else {
                await api.put(`/membership-plans/${activePlanId}`, payload);
                addToast('Plan updated successfully!', 'success');
            }
            setShowModal(false);
            fetchPlans();
        } catch (error) {
            addToast(error.response?.data?.message || 'Operation failed', 'error');
        }
    };

    if (loading) return <LoadingSpinner />;

    return (
        <div className="container" style={{ padding: '2rem 1rem' }}>
            <div className="flex-between mb-2">
                <h1>Membership Plans</h1>
                <button className="btn btn-primary" onClick={handleCreateClick}>
                    ➕ Add Plan
                </button>
            </div>

            <div className="grid grid-3 gap-md">
                {plans.map(plan => (
                    <div key={plan._id} className="card" style={{ display: 'flex', flexDirection: 'column' }}>
                        <div className="flex-between mb-1">
                            <h3 style={{ margin: 0 }}>{plan.name}</h3>
                            <span className={`badge badge-${plan.isActive ? 'success' : 'danger'}`}>
                                {plan.isActive ? 'Active' : 'Inactive'}
                            </span>
                        </div>
                        <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--primary)', marginBottom: '0.5rem' }}>
                            ₹{plan.price}
                            <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 'normal' }}>
                                / {plan.durationType}
                            </span>
                        </div>
                        <p className="text-muted" style={{ fontSize: '0.9rem', marginBottom: '1rem', flex: 1 }}>
                            {plan.description}
                        </p>

                        <div style={{ marginBottom: '1.5rem' }}>
                            <h4 style={{ fontSize: '0.9rem', marginBottom: '0.5rem' }}>Features:</h4>
                            <ul style={{ paddingLeft: '1.2rem', margin: 0, fontSize: '0.9rem' }}>
                                {plan.features && plan.features.map((f, i) => (
                                    <li key={i}>{f}</li>
                                ))}
                            </ul>
                        </div>

                        <div className="flex gap-sm mt-auto">
                            <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => handleEditClick(plan)}>
                                ✏️ Edit
                            </button>
                            <button className="btn btn-danger" style={{ flex: 1 }} onClick={() => handleDeleteClick(plan._id)}>
                                🗑️ Delete
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {/* Add/Edit Modal */}
            {showModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.7)', zIndex: 1000,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    padding: '1rem'
                }}>
                    <div className="card" style={{ maxWidth: '600px', width: '100%', maxHeight: '90vh', overflowY: 'auto' }}>
                        <h2 className="mb-2">{modalMode === 'create' ? 'Create Membership Plan' : 'Edit Plan'}</h2>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label className="form-label">Plan Name *</label>
                                <input type="text" name="name" className="form-input" value={formData.name} onChange={handleInputChange} required />
                            </div>

                            <div className="grid grid-2 gap-md">
                                <div className="form-group">
                                    <label className="form-label">Price (₹) *</label>
                                    <input type="number" name="price" className="form-input" value={formData.price} onChange={handleInputChange} required />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Duration Type *</label>
                                    <select name="durationType" className="form-input" value={formData.durationType} onChange={handleInputChange}>
                                        <option value="Monthly">Monthly</option>
                                        <option value="Quarterly">Quarterly</option>
                                        <option value="Yearly">Yearly</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-2 gap-md">
                                <div className="form-group">
                                    <label className="form-label">Duration (Months) *</label>
                                    <input type="number" name="duration" className="form-input" value={formData.duration} onChange={handleInputChange} min="1" required />
                                </div>
                                <div className="form-group">
                                    <label className="form-label" style={{ display: 'block', marginBottom: '0.5rem' }}>Active Status</label>
                                    <div className="flex items-center gap-sm">
                                        <input type="checkbox" name="isActive" checked={formData.isActive} onChange={handleInputChange} style={{ width: '20px', height: '20px' }} />
                                        <span>Plan is Active</span>
                                    </div>
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Description</label>
                                <textarea name="description" className="form-input" value={formData.description} onChange={handleInputChange} rows="2" />
                            </div>

                            <div className="form-group">
                                <label className="form-label">Features (comma separated)</label>
                                <textarea name="features" className="form-input" value={formData.features} onChange={handleInputChange} placeholder="Gym Access, Sauna, Free Parking..." rows="3" />
                            </div>

                            <div className="flex gap-sm mt-2">
                                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                                    {modalMode === 'create' ? 'Create Plan' : 'Update Plan'}
                                </button>
                                <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowModal(false)}>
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

export default MembershipPlansManagement;
