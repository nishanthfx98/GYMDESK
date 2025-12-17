import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import gymLogo from '../../assets/gymdesk.png';

const Register = () => {
    const navigate = useNavigate();
    const { register } = useAuth();
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        confirmPassword: '',
        role: 'member',
        name: '',
        age: '',
        gender: 'Male',
        contact: {
            phone: '',
            address: ''
        }
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;

        if (name.startsWith('contact.')) {
            const contactField = name.split('.')[1];
            setFormData({
                ...formData,
                contact: {
                    ...formData.contact,
                    [contactField]: value
                }
            });
        } else {
            setFormData({
                ...formData,
                [name]: value
            });
        }
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        // Client-side validation
        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            setLoading(false);
            return;
        }

        if (formData.password.length < 6) {
            setError('Password must be at least 6 characters');
            setLoading(false);
            return;
        }

        if (formData.contact.phone.length !== 10) {
            setError('Phone number must be exactly 10 digits');
            setLoading(false);
            return;
        }

        if (!formData.name.trim()) {
            setError('Name is required');
            setLoading(false);
            return;
        }

        if (!formData.age || formData.age < 10 || formData.age > 100) {
            setError('Age must be between 10 and 100');
            setLoading(false);
            return;
        }

        const { confirmPassword, ...registerData } = formData;
        const result = await register(registerData);

        if (result.success) {
            navigate('/dashboard');
        } else {
            setError(result.message || 'Registration failed. Please try again.');
        }

        setLoading(false);
    };

    return (
        <div className="flex-center" style={{ minHeight: '100vh', padding: '2rem' }}>
            <div className="card" style={{ maxWidth: '600px', width: '100%' }}>
                <div className="text-center mb-3">
                    <img src={gymLogo} alt="GymDesk Logo" style={{ height: '60px', marginBottom: '1rem', objectFit: 'contain' }} />
                    <p className="text-muted">Create your account</p>
                </div>

                {error && (
                    <div className="alert alert-error" style={{ marginBottom: '1.5rem' }}>
                        <div style={{ fontWeight: 600, marginBottom: '0.25rem' }}>⚠️ Registration Error</div>
                        <div style={{ fontSize: '0.95rem' }}>{error}</div>
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="grid grid-2">
                        <div className="form-group">
                            <label className="form-label">Full Name *</label>
                            <input
                                type="text"
                                name="name"
                                className="form-input"
                                value={formData.name}
                                onChange={handleChange}
                                required
                                placeholder="John Doe"
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Email *</label>
                            <input
                                type="email"
                                name="email"
                                className="form-input"
                                value={formData.email}
                                onChange={handleChange}
                                required
                                placeholder="john@example.com"
                            />
                        </div>
                    </div>

                    <div className="grid grid-2">
                        <div className="form-group">
                            <label className="form-label">Age *</label>
                            <input
                                type="number"
                                name="age"
                                className="form-input"
                                value={formData.age}
                                onChange={handleChange}
                                required
                                min="10"
                                max="100"
                                placeholder="25"
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Gender *</label>
                            <select
                                name="gender"
                                className="form-select"
                                value={formData.gender}
                                onChange={handleChange}
                                required
                            >
                                <option value="Male">Male</option>
                                <option value="Female">Female</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-2">
                        <div className="form-group">
                            <label className="form-label">Phone (10 digits) *</label>
                            <input
                                type="tel"
                                name="contact.phone"
                                className="form-input"
                                value={formData.contact.phone}
                                onChange={handleChange}
                                required
                                pattern="[0-9]{10}"
                                maxLength="10"
                                placeholder="1234567890"
                            />
                            <small className="text-muted" style={{ fontSize: '0.75rem' }}>
                                Enter 10-digit phone number
                            </small>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Role *</label>
                            <select
                                name="role"
                                className="form-select"
                                value={formData.role}
                                onChange={handleChange}
                                required
                            >
                                <option value="member">Member</option>
                                <option value="trainer">Trainer</option>
                                <option value="admin">Admin</option>
                            </select>
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Address</label>
                        <input
                            type="text"
                            name="contact.address"
                            className="form-input"
                            value={formData.contact.address}
                            onChange={handleChange}
                            placeholder="123 Main St, City"
                        />
                    </div>

                    <div className="grid grid-2">
                        <div className="form-group">
                            <label className="form-label">Password *</label>
                            <input
                                type="password"
                                name="password"
                                className="form-input"
                                value={formData.password}
                                onChange={handleChange}
                                required
                                minLength="6"
                                placeholder="Min 6 characters"
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Confirm Password *</label>
                            <input
                                type="password"
                                name="confirmPassword"
                                className="form-input"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                required
                                placeholder="Re-enter password"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary"
                        style={{ width: '100%' }}
                        disabled={loading}
                    >
                        {loading ? 'Creating Account...' : 'Create Account'}
                    </button>
                </form>

                <div className="text-center mt-2">
                    <p className="text-muted">
                        Already have an account?{' '}
                        <Link to="/login" className="text-primary" style={{ textDecoration: 'none', fontWeight: 600 }}>
                            Sign in here
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Register;
