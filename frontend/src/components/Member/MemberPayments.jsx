import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../Shared/LoadingSpinner';
import api from '../../utils/api';

const MemberPayments = () => {
    const { user } = useAuth();
    const { addToast } = useToast();
    const [plans, setPlans] = useState([]);
    const [paymentHistory, setPaymentHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentPlan, setCurrentPlan] = useState(null);
    const [memberStatus, setMemberStatus] = useState('Inactive');

    // Modal State
    const [showPayModal, setShowPayModal] = useState(false);
    const [selectedPlanId, setSelectedPlanId] = useState('');
    const [paymentMode, setPaymentMode] = useState('UPI');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            // Fetch Plans
            const plansRes = await api.get('/membership-plans');
            if (plansRes.data.success) setPlans(plansRes.data.data);

            // Fetch Member Profile for Status
            const meRes = await api.get('/auth/me');
            if (meRes.data.success) {
                const profile = meRes.data.data.profile;
                setMemberStatus(profile.status);
                // If they have a plan, set it
                if (profile.membershipPlan) {
                    if (typeof profile.membershipPlan === 'object') {
                        setCurrentPlan(profile.membershipPlan);
                    } else {
                        const planDetails = plansRes.data.data.find(p => p._id === profile.membershipPlan);
                        setCurrentPlan(planDetails);
                    }
                }
            }

            // Fetch Payment History
            if (user.id) {
                const historyRes = await api.get(`/payments/member/${user.id}`);
                if (historyRes.data.success) setPaymentHistory(historyRes.data.data);
            }

        } catch (error) {
            console.error(error);
            addToast('Failed to load payment data', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handlePayment = async (e) => {
        e.preventDefault();
        try {
            const response = await api.post('/payments/pay', {
                membershipPlanId: selectedPlanId,
                paymentMode
            });

            if (response.data.success) {
                addToast('Payment Successful! Membership Activated.', 'success');
                setShowPayModal(false);
                fetchData(); // Refresh to show new status
            }
        } catch (error) {
            console.error(error);
            addToast(error.response?.data?.message || 'Payment failed', 'error');
        }
    };

    if (loading) return <LoadingSpinner />;

    return (
        <div className="container" style={{ padding: '2rem 1rem' }}>
            <div className="flex-between mb-2">
                <div>
                    <h1>Membership & Payments</h1>
                    <p className="text-muted">Manage your subscription</p>
                </div>
                {memberStatus !== 'Active' && (
                    <button onClick={() => setShowPayModal(true)} className="btn btn-primary pulse">
                        🏆 Upgrade / Renew Membership
                    </button>
                )}
            </div>

            {/* Status Card */}
            <div className="card mb-2" style={{
                borderLeft: `5px solid ${memberStatus === 'Active' ? 'var(--success)' : 'var(--danger)'}`,
                background: memberStatus === 'Active' ? 'rgba(76, 175, 80, 0.1)' : 'rgba(244, 67, 54, 0.1)'
            }}>
                <div className="flex-between">
                    <div>
                        <h3>Current Status: <span style={{ color: memberStatus === 'Active' ? 'var(--success)' : 'var(--danger)' }}>{memberStatus}</span></h3>
                        {currentPlan && <p>Plan: <strong>{currentPlan.name}</strong></p>}
                    </div>
                    {memberStatus === 'Active' ? (
                        <div style={{ textAlign: 'right' }}>
                            <span style={{ fontSize: '2rem' }}>✅</span>
                            <p className="text-muted">Enjoy your workout!</p>
                        </div>
                    ) : (
                        <div style={{ textAlign: 'right' }}>
                            <span style={{ fontSize: '2rem' }}>⚠️</span>
                            <p className="text-muted">Please renew to access gym.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Plans Showcase */}
            <h3 className="mb-2">Available Membership Plans</h3>
            <div className="grid grid-3 gap-md mb-3" style={{ alignItems: 'stretch' }}>
                {plans.filter(p => p.isActive).map(plan => (
                    <div key={plan._id} className="card" style={{
                        display: 'flex',
                        flexDirection: 'column',
                        border: selectedPlanId === plan._id ? '2px solid var(--primary)' : '1px solid var(--bg-tertiary)',
                        transform: selectedPlanId === plan._id ? 'scale(1.02)' : 'scale(1)',
                        transition: 'all 0.2s ease',
                        position: 'relative',
                        overflow: 'hidden'
                    }}>
                        {/* Highlights for Gold/Platinum could go here */}
                        <div style={{ textAlign: 'center', marginBottom: '1rem', borderBottom: '1px solid var(--border)', paddingBottom: '1rem' }}>
                            <h3 style={{ margin: '0.5rem 0', color: 'var(--primary)' }}>{plan.name}</h3>
                            <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>
                                ₹{plan.price}
                                <span style={{ fontSize: '1rem', fontWeight: 'normal', color: 'var(--text-secondary)' }}>/{plan.durationType}</span>
                            </div>
                        </div>

                        <div style={{ flex: 1, marginBottom: '1.5rem' }}>
                            <p style={{ textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1rem' }}>
                                {plan.description}
                            </p>
                            <ul style={{ listStyle: 'none', padding: 0 }}>
                                {plan.features && plan.features.map((feature, i) => (
                                    <li key={i} style={{
                                        padding: '0.5rem 0',
                                        borderBottom: '1px dashed var(--bg-tertiary)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '0.5rem'
                                    }}>
                                        <span style={{ color: 'var(--success)' }}>✔</span> {feature}
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <button
                            className={`btn ${selectedPlanId === plan._id ? 'btn-success' : 'btn-outline'}`}
                            style={{ width: '100%', marginTop: 'auto' }}
                            onClick={() => {
                                setSelectedPlanId(plan._id);
                                setShowPayModal(true);
                            }}
                        >
                            {selectedPlanId === plan._id ? 'Selected' : 'Choose Plan'}
                        </button>
                    </div>
                ))}
            </div>

            {/* Payment History */}
            <h3>Payment History</h3>
            <div className="card">
                {paymentHistory.length === 0 ? (
                    <p className="text-muted">No payments found.</p>
                ) : (
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ borderBottom: '1px solid var(--border)', textAlign: 'left' }}>
                                <th style={{ padding: '0.5rem' }}>Date</th>
                                <th style={{ padding: '0.5rem' }}>Plan</th>
                                <th style={{ padding: '0.5rem' }}>Amount</th>
                                <th style={{ padding: '0.5rem' }}>Mode</th>
                                <th style={{ padding: '0.5rem' }}>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {paymentHistory.map(pay => (
                                <tr key={pay._id} style={{ borderBottom: '1px solid var(--border)' }}>
                                    <td style={{ padding: '0.5rem' }}>{new Date(pay.transactionDate).toLocaleDateString()}</td>
                                    <td style={{ padding: '0.5rem' }}>{pay.membershipPlan?.name || 'Unknown Plan'}</td>
                                    <td style={{ padding: '0.5rem' }}>₹{pay.amount}</td>
                                    <td style={{ padding: '0.5rem' }}>{pay.paymentMode}</td>
                                    <td style={{ padding: '0.5rem' }}>
                                        <span className="badge badge-success">{pay.status}</span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Pay Modal */}
            {showPayModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.8)', zIndex: 1000,
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                    <div className="card" style={{ width: '500px', maxWidth: '90%' }}>
                        <h2>Renew Membership</h2>
                        <form onSubmit={handlePayment}>
                            <div className="form-group">
                                <label className="form-label">Select Plan</label>
                                <select
                                    className="form-input"
                                    value={selectedPlanId}
                                    onChange={e => setSelectedPlanId(e.target.value)}
                                    required
                                >
                                    <option value="">Choose a Plan...</option>
                                    {plans.map(p => (
                                        <option key={p._id} value={p._id}>{p.name} - ₹{p.price} ({p.duration} months)</option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Payment Method</label>
                                <div className="grid grid-2 gap-sm">
                                    <div className={`card ${paymentMode === 'UPI' ? 'active-mode' : ''}`}
                                        style={{
                                            cursor: 'pointer',
                                            border: paymentMode === 'UPI' ? '2px solid var(--primary)' : '1px solid var(--border)',
                                            textAlign: 'center',
                                            padding: '1rem',
                                            backgroundColor: paymentMode === 'UPI' ? 'var(--bg-secondary)' : 'var(--bg-primary)'
                                        }}
                                        onClick={() => setPaymentMode('UPI')}
                                    >
                                        📱 UPI
                                    </div>
                                    <div className={`card ${paymentMode === 'Cash' ? 'active-mode' : ''}`}
                                        style={{
                                            cursor: 'pointer',
                                            border: paymentMode === 'Cash' ? '2px solid var(--primary)' : '1px solid var(--border)',
                                            textAlign: 'center',
                                            padding: '1rem',
                                            backgroundColor: paymentMode === 'Cash' ? 'var(--bg-secondary)' : 'var(--bg-primary)'
                                        }}
                                        onClick={() => setPaymentMode('Cash')}
                                    >
                                        💵 Cash @ Desk
                                    </div>
                                </div>
                            </div>

                            {selectedPlanId && (
                                <div className="alert alert-info mb-2">
                                    Total to Pay: <strong>₹{plans.find(p => p._id === selectedPlanId)?.price}</strong>
                                </div>
                            )}

                            <div className="flex gap-sm">
                                <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={!selectedPlanId}>
                                    Confirm Payment
                                </button>
                                <button type="button" onClick={() => setShowPayModal(false)} className="btn btn-secondary" style={{ flex: 1 }}>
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

export default MemberPayments;
