import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../Shared/LoadingSpinner';
import api from '../../utils/api';

const MembersManagement = () => {
    const { addToast } = useToast();
    const [members, setMembers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isSearching, setIsSearching] = useState(false);

    // Modal States
    const [showModal, setShowModal] = useState(false);
    const [modalMode, setModalMode] = useState('create'); // 'create' or 'edit'
    const [selectedMember, setSelectedMember] = useState(null);

    // Form State
    const initialFormState = {
        name: '',
        email: '',
        password: '',
        age: '',
        gender: 'Male',
        phone: '',
        address: '',
        status: 'Active'
    };
    const [formData, setFormData] = useState(initialFormState);

    useEffect(() => {
        fetchMembers();
    }, []);

    // Debounced Search
    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            fetchMembers(searchTerm);
        }, 300);

        return () => clearTimeout(delayDebounceFn);
    }, [searchTerm]);

    const fetchMembers = async (search = '') => {
        setIsSearching(!!search);
        try {
            const query = search ? `?search=${search}` : '';
            const response = await api.get(`/members${query}`);
            if (response.data.success) {
                setMembers(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching members:', error);
            addToast('Failed to load members', 'error');
        } finally {
            setLoading(false);
            setIsSearching(false);
        }
    };

    const handleInputChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleEditClick = (member) => {
        setModalMode('edit');
        setSelectedMember(member);
        setFormData({
            name: member.name,
            email: member.email,
            password: '', // Leave empty unless changing
            age: member.age,
            gender: member.gender,
            phone: member.contact?.phone || '',
            address: member.contact?.address || '',
            status: member.status
        });
        setShowModal(true);
    };

    const handleCreateClick = () => {
        setModalMode('create');
        setSelectedMember(null);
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
                status: formData.status
            };

            if (formData.password) {
                payload.password = formData.password;
            }

            if (modalMode === 'create') {
                await api.post('/members', payload);
                addToast('Member created successfully!', 'success');
            } else {
                await api.put(`/members/${selectedMember._id}`, payload);
                addToast('Member updated successfully!', 'success');
            }
            setShowModal(false);
            fetchMembers(searchTerm);
        } catch (error) {
            addToast(error.response?.data?.message || 'Operation failed', 'error');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this member? This cannot be undone.')) return;
        try {
            await api.delete(`/members/${id}`);
            addToast('Member deleted successfully', 'success');
            fetchMembers(searchTerm);
        } catch (error) {
            addToast('Failed to delete member', 'error');
        }
    };

    if (loading && !members.length) return <LoadingSpinner />;

    return (
        <div className="container" style={{ padding: '2rem 1rem' }}>
            {/* Header */}
            <div className="flex-between mb-2">
                <div>
                    <h1 style={{ marginBottom: '0.5rem' }}>Members Management</h1>
                    <p className="text-muted">Total Members: {members.length}</p>
                </div>
                <button className="btn btn-primary" onClick={handleCreateClick}>
                    ➕ Add New Member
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
                        placeholder="Search by ID, Name or Email..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {/* Members Table */}
            <div className="card" style={{ overflowX: 'auto' }}>
                <table className="table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Name</th>
                            <th>Contact</th>
                            <th>Status</th>
                            <th>Trainer</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {members.length > 0 ? (
                            members.map(member => (
                                <tr key={member._id}>
                                    <td style={{ fontWeight: 600 }}>{member.memberId}</td>
                                    <td>
                                        <div style={{ fontWeight: 500 }}>{member.name}</div>
                                        <div className="text-muted" style={{ fontSize: '0.85rem' }}>{member.email}</div>
                                    </td>
                                    <td>
                                        <div>{member.contact?.phone}</div>
                                        <div className="text-muted" style={{ fontSize: '0.85rem' }}>{member.gender}, {member.age}y</div>
                                    </td>
                                    <td>
                                        <span className={`badge badge-${member.status === 'Active' ? 'success' : member.status === 'Expired' ? 'danger' : 'warning'}`}>
                                            {member.status}
                                        </span>
                                    </td>
                                    <td>{member.assignedTrainer?.name || <span className="text-muted">-</span>}</td>
                                    <td>
                                        <div className="flex gap-sm">
                                            <button
                                                className="btn btn-secondary"
                                                style={{ padding: '0.25rem 0.5rem', fontSize: '0.85rem' }}
                                                onClick={() => handleEditClick(member)}
                                            >
                                                ✏️ Edit
                                            </button>
                                            <button
                                                className="btn btn-outline"
                                                style={{ padding: '0.25rem 0.5rem', fontSize: '0.85rem', color: 'var(--danger)', borderColor: 'var(--danger)' }}
                                                onClick={() => handleDelete(member._id)}
                                            >
                                                🗑️
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="6" style={{ textAlign: 'center', padding: '2rem' }}>
                                    No members found.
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
                        <h2 className="mb-2">{modalMode === 'create' ? 'Add New Member' : 'Edit Member'}</h2>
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
                                    <label className="form-label">Password {modalMode === 'edit' && '(Leave blank to keep current)'}</label>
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
                                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                                    <label className="form-label">Address</label>
                                    <input name="address" className="form-input" value={formData.address} onChange={handleInputChange} />
                                </div>
                                {modalMode === 'edit' && (
                                    <div className="form-group" style={{ gridColumn: 'span 2' }}>
                                        <label className="form-label">Status</label>
                                        <select name="status" className="form-input" value={formData.status} onChange={handleInputChange}>
                                            <option value="Active">Active</option>
                                            <option value="Inactive">Inactive</option>
                                            <option value="Expired">Expired</option>
                                            <option value="Suspended">Suspended</option>
                                        </select>
                                    </div>
                                )}
                            </div>

                            <div className="flex gap-sm mt-2">
                                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                                    {modalMode === 'create' ? 'Create Member' : 'Save Changes'}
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

export default MembersManagement;
