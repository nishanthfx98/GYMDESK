import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../Shared/LoadingSpinner';
import api from '../../utils/api';

const TrainersManagement = () => {
    const { addToast } = useToast();
    const [trainers, setTrainers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    // Modal States
    const [showModal, setShowModal] = useState(false);
    const [modalMode, setModalMode] = useState('create');
    const [selectedTrainer, setSelectedTrainer] = useState(null);

    // Form State
    const initialFormState = {
        name: '',
        email: '',
        password: '',
        age: '',
        gender: 'Male',
        phone: '',
        address: '',
        specializations: [], // Array
        experience: 0,
        salary: 0,
        isActive: true
    };
    const [formData, setFormData] = useState(initialFormState);

    const SPECIALIZATIONS = ['Yoga', 'Weight Training', 'Cardio', 'CrossFit', 'Zumba', 'Pilates', 'Boxing', 'Aerobics', 'Personal Training'];

    useEffect(() => {
        fetchTrainers();
    }, []);

    const fetchTrainers = async () => {
        try {
            const response = await api.get('/trainers');
            if (response.data.success) {
                setTrainers(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching trainers:', error);
            addToast('Failed to load trainers', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
        setFormData({ ...formData, [e.target.name]: value });
    };

    const handleSpecializationChange = (e) => {
        const value = Array.from(e.target.selectedOptions, option => option.value);
        setFormData({ ...formData, specializations: value });
    };

    const handleEditClick = (trainer) => {
        setModalMode('edit');
        setSelectedTrainer(trainer);
        setFormData({
            name: trainer.name,
            email: trainer.email,
            password: '',
            age: trainer.age,
            gender: trainer.gender,
            phone: trainer.contact?.phone || '',
            address: trainer.contact?.address || '',
            specializations: trainer.specializations || [],
            experience: trainer.experience || 0,
            salary: trainer.salary || 0,
            isActive: trainer.isActive
        });
        setShowModal(true);
    };

    const handleCreateClick = () => {
        setModalMode('create');
        setSelectedTrainer(null);
        setFormData(initialFormState);
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                name: formData.name,
                email: formData.email,
                age: formData.age,
                gender: formData.gender,
                contact: {
                    phone: formData.phone,
                    address: formData.address
                },
                specializations: formData.specializations,
                experience: formData.experience,
                salary: formData.salary,
                isActive: formData.isActive
            };

            if (formData.password) {
                payload.password = formData.password;
            }

            if (modalMode === 'create') {
                await api.post('/trainers', payload);
                addToast('Trainer created successfully!', 'success');
            } else {
                await api.put(`/trainers/${selectedTrainer._id}`, payload);
                addToast('Trainer updated successfully!', 'success');
            }
            setShowModal(false);
            fetchTrainers();
        } catch (error) {
            addToast(error.response?.data?.message || 'Operation failed', 'error');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this trainer? This cannot be undone.')) return;
        try {
            await api.delete(`/trainers/${id}`);
            addToast('Trainer deleted successfully', 'success');
            fetchTrainers();
        } catch (error) {
            addToast('Failed to delete trainer', 'error');
        }
    };

    const filteredTrainers = trainers.filter(t =>
        t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) return <LoadingSpinner />;

    return (
        <div className="container" style={{ padding: '2rem 1rem' }}>
            {/* Header */}
            <div className="flex-between mb-2">
                <div>
                    <h1 style={{ marginBottom: '0.5rem' }}>Trainers Management</h1>
                    <p className="text-muted">Total Trainers: {trainers.length}</p>
                </div>
                <button className="btn btn-primary" onClick={handleCreateClick}>
                    ➕ Add New Trainer
                </button>
            </div>

            {/* Search Bar */}
            <div className="card mb-2" style={{ padding: '1rem' }}>
                <div style={{ position: 'relative' }}>
                    <span style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }}>🔍</span>
                    <input
                        type="text"
                        className="form-input"
                        style={{ paddingLeft: '2.5rem' }}
                        placeholder="Search trainers..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {/* Trainers Table */}
            <div className="card" style={{ overflowX: 'auto' }}>
                <table className="table">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Status</th>
                            <th>Members</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredTrainers.length > 0 ? (
                            filteredTrainers.map(trainer => (
                                <tr key={trainer._id}>
                                    <td>
                                        <div style={{ fontWeight: 500 }}>{trainer.name}</div>
                                        <div className="text-muted" style={{ fontSize: '0.85rem' }}>{trainer.email}</div>
                                    </td>
                                    <td>
                                        <span className={`badge badge-${trainer.isActive ? 'success' : 'danger'}`}>
                                            {trainer.isActive ? 'Active' : 'Inactive'}
                                        </span>
                                    </td>
                                    <td>{trainer.assignedMembers?.length || 0}</td>
                                    <td>
                                        <div className="flex gap-sm">
                                            <button
                                                className="btn btn-secondary"
                                                style={{ padding: '0.25rem 0.5rem', fontSize: '0.85rem' }}
                                                onClick={() => handleEditClick(trainer)}
                                            >
                                                ✏️ Edit
                                            </button>
                                            <button
                                                className="btn btn-outline"
                                                style={{ padding: '0.25rem 0.5rem', fontSize: '0.85rem', color: 'var(--danger)', borderColor: 'var(--danger)' }}
                                                onClick={() => handleDelete(trainer._id)}
                                            >
                                                🗑️
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="4" style={{ textAlign: 'center', padding: '2rem' }}>
                                    No trainers found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Add/Edit Modal */}
            {showModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.7)', zIndex: 1000,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    padding: '1rem'
                }}>
                    <div className="card" style={{ maxWidth: '800px', width: '100%', maxHeight: '90vh', overflowY: 'auto' }}>
                        <h2 className="mb-2">{modalMode === 'create' ? 'Add New Trainer' : 'Edit Trainer'}</h2>
                        <form onSubmit={handleSubmit}>
                            <div className="grid grid-2 gap-md">
                                <div className="form-group">
                                    <label className="form-label">Full Name *</label>
                                    <input name="name" className="form-input" value={formData.name} onChange={handleInputChange} required />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Email *</label>
                                    <input type="email" name="email" className="form-input" value={formData.email} onChange={handleInputChange} required />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Password {modalMode === 'edit' && '(Leave blank to keep)'}</label>
                                    <input type="password" name="password" className="form-input" value={formData.password} onChange={handleInputChange} required={modalMode === 'create'} />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Phone *</label>
                                    <input name="phone" className="form-input" value={formData.phone} onChange={handleInputChange} required />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Age *</label>
                                    <input type="number" name="age" className="form-input" value={formData.age} onChange={handleInputChange} required />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Gender *</label>
                                    <select name="gender" className="form-input" value={formData.gender} onChange={handleInputChange}>
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Experience (Years)</label>
                                    <input type="number" name="experience" className="form-input" value={formData.experience} onChange={handleInputChange} />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Salary</label>
                                    <input type="number" name="salary" className="form-input" value={formData.salary} onChange={handleInputChange} />
                                </div>
                                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                                    <label className="form-label">Specializations (Hold Ctrl/Cmd to select multiple)</label>
                                    <select
                                        multiple
                                        className="form-input"
                                        style={{ height: '120px' }}
                                        value={formData.specializations}
                                        onChange={handleSpecializationChange}
                                    >
                                        {SPECIALIZATIONS.map(spec => (
                                            <option key={spec} value={spec}>{spec}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                                    <label className="form-label">Address</label>
                                    <input name="address" className="form-input" value={formData.address} onChange={handleInputChange} />
                                </div>
                                {modalMode === 'edit' && (
                                    <div className="form-group" style={{ gridColumn: 'span 2' }}>
                                        <label className="flex items-center gap-sm" style={{ cursor: 'pointer' }}>
                                            <input
                                                type="checkbox"
                                                name="isActive"
                                                checked={formData.isActive}
                                                onChange={handleInputChange}
                                            />
                                            <span>Active Account</span>
                                        </label>
                                    </div>
                                )}
                            </div>

                            <div className="flex gap-sm mt-2">
                                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                                    {modalMode === 'create' ? 'Create Trainer' : 'Save Changes'}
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

export default TrainersManagement;
