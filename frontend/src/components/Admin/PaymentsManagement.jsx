import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../Shared/LoadingSpinner';
import api from '../../utils/api';

const PaymentsManagement = () => {
    const { addToast } = useToast();
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    // Modal States
    const [showModal, setShowModal] = useState(false);
    const [modalMode, setModalMode] = useState('create');
    const [selectedPayment, setSelectedPayment] = useState(null);

    // Data for dropdowns
    const [plans, setPlans] = useState([]);
    const [memberSearch, setMemberSearch] = useState('');
    const [foundMembers, setFoundMembers] = useState([]);
    const [selectedMember, setSelectedMember] = useState(null);

    // Form State
    const initialFormState = {
        memberId: '',
        membershipPlanId: '',
        amount: '',
        paymentMode: 'Cash',
        status: 'Paid',
        transactionId: '',
        discount: 0,
        tax: 0
    };
    const [formData, setFormData] = useState(initialFormState);

    useEffect(() => {
        fetchPayments();
        fetchPlans();
    }, []);

    // Member Search Debounce
    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            if (memberSearch) {
                searchMembers();
            } else {
                setFoundMembers([]);
            }
        }, 300);
        return () => clearTimeout(delayDebounceFn);
    }, [memberSearch]);

    const fetchPayments = async () => {
        try {
            const response = await api.get('/payments');
            if (response.data.success) {
                setPayments(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching payments:', error);
            const errMsg = error.response?.data?.message || error.message || 'Failed to load payments';
            addToast(`Error: ${errMsg}`, 'error');
        } finally {
            setLoading(false);
        }
    };

    const fetchPlans = async () => {
        try {
            const response = await api.get('/membership-plans');
            if (response.data.success) {
                setPlans(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching plans:', error);
        }
    };

    const searchMembers = async () => {
        try {
            const response = await api.get(`/members?search=${memberSearch}`);
            if (response.data.success) {
                setFoundMembers(response.data.data);
            }
        } catch (error) {
            console.error('Error searching members:', error);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => {
            const updated = { ...prev, [name]: value };

            // Auto-fill amount if plan changes
            if (name === 'membershipPlanId') {
                const plan = plans.find(p => p._id === value);
                if (plan) {
                    updated.amount = plan.price;
                }
            }
            return updated;
        });
    };

    const handleMemberSelect = (member) => {
        setSelectedMember(member);
        setFormData({ ...formData, memberId: member._id });
        setMemberSearch(''); // Clear search to hide list
        setFoundMembers([]);
    };

    const handleEditClick = (payment) => {
        setModalMode('edit');
        setSelectedPayment(payment);
        setFormData({
            ...initialFormState,
            status: payment.status,
            transactionId: payment.transactionId || ''
        });
        setShowModal(true);
    };

    const handleCreateClick = () => {
        setModalMode('create');
        setSelectedPayment(null);
        setSelectedMember(null);
        setFormData(initialFormState);
        setMemberSearch('');
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (modalMode === 'create') {
                if (!formData.memberId) {
                    addToast('Please select a member', 'error');
                    return;
                }
                await api.post('/payments', formData);
                addToast('Payment recorded successfully!', 'success');
            } else {
                // Edit only updates Status/Transaction ID
                await api.patch(`/payments/${selectedPayment._id}/status`, {
                    status: formData.status,
                    transactionId: formData.transactionId
                });
                addToast('Payment status updated!', 'success');
            }
            setShowModal(false);
            fetchPayments();
        } catch (error) {
            addToast(error.response?.data?.message || 'Operation failed', 'error');
        }
    };

    // Filter payments for search
    const filteredPayments = payments.filter(p =>
        p.member?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.invoiceNumber?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleExportPDF = () => {
        const printWindow = window.open('', '', 'height=600,width=800');
        printWindow.document.write('<html><head><title>Payments Report</title>');
        printWindow.document.write(`
            <style>
                body { font-family: Arial, sans-serif; padding: 20px; }
                h1 { text-align: center; color: #333; margin-bottom: 20px; }
                table { width: 100%; border-collapse: collapse; margin-top: 10px; }
                th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
                th { background-color: #f2f2f2; font-weight: bold; }
                tr:nth-child(even) { background-color: #f9f9f9; }
                .amount { font-weight: bold; text-align: right; }
                .status { font-weight: bold; }
                .footer { margin-top: 30px; text-align: right; font-size: 14px; color: #666; }
            </style>
        `);
        printWindow.document.write('</head><body>');
        printWindow.document.write('<h1>Payments Report</h1>');
        printWindow.document.write(`<p>Generated on: ${new Date().toLocaleString()}</p>`);
        printWindow.document.write(`<p>Total Records: ${filteredPayments.length}</p>`);
        printWindow.document.write('<table>');
        printWindow.document.write('<thead><tr><th>Invoice</th><th>Date</th><th>Member</th><th>Plan</th><th>Mode</th><th>Status</th><th>Amount</th></tr></thead>');
        printWindow.document.write('<tbody>');

        let totalAmount = 0;
        filteredPayments.forEach(p => {
            const amount = p.finalAmount || p.amount || 0;
            totalAmount += amount;
            printWindow.document.write(`
                <tr>
                    <td>${p.invoiceNumber || '-'}</td>
                    <td>${new Date(p.transactionDate).toLocaleDateString()}</td>
                    <td>${p.member?.name || 'Unknown'} (${p.member?.memberId || '-'})</td>
                    <td>${p.membershipPlan?.name || '-'}</td>
                    <td>${p.paymentMode}</td>
                    <td>${p.status}</td>
                    <td class="amount">₹${amount}</td>
                </tr>
            `);
        });

        printWindow.document.write('</tbody>');
        printWindow.document.write(`<tfoot><tr><td colspan="6" style="text-align:right; font-weight:bold;">Total Revenue:</td><td class="amount">₹${totalAmount}</td></tr></tfoot>`);
        printWindow.document.write('</table>');
        printWindow.document.write('<div class="footer"><p>Gym Management System</p></div>');
        printWindow.document.write('</body></html>');
        printWindow.document.close();
        printWindow.print();
    };

    if (loading) return <LoadingSpinner />;

    return (
        <div className="container" style={{ padding: '2rem 1rem' }}>
            {/* Header */}
            <div className="flex-between mb-2">
                <div>
                    <h1 style={{ marginBottom: '0.5rem' }}>Payments</h1>
                    <p className="text-muted">Total Records: {payments.length}</p>
                </div>
                <div className="flex gap-sm">
                    <button className="btn btn-secondary" onClick={handleExportPDF}>
                        🖨️ Export PDF
                    </button>
                    <button className="btn btn-primary" onClick={handleCreateClick}>
                        ➕ Record New Payment
                    </button>
                </div>
            </div>

            {/* Search Bar */}
            <div className="card mb-2" style={{ padding: '1rem' }}>
                <div style={{ position: 'relative' }}>
                    <span style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }}>🔍</span>
                    <input
                        type="text"
                        className="form-input"
                        style={{ paddingLeft: '2.5rem' }}
                        placeholder="Search Invoice or Member Name..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {/* Payments Table */}
            <div className="card" style={{ overflowX: 'auto' }}>
                <table className="table">
                    <thead>
                        <tr>
                            <th>Invoice</th>
                            <th>Date</th>
                            <th>Member</th>
                            <th>Amount</th>
                            <th>Status detail</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredPayments.length > 0 ? (
                            filteredPayments.map(payment => (
                                <tr key={payment._id}>
                                    <td style={{ fontWeight: 600, fontSize: '0.9rem' }}>{payment.invoiceNumber}</td>
                                    <td>{new Date(payment.transactionDate).toLocaleDateString()}</td>
                                    <td>
                                        <div style={{ fontWeight: 500 }}>{payment.member?.name}</div>
                                        <div className="text-muted" style={{ fontSize: '0.8rem' }}>{payment.member?.memberId}</div>
                                    </td>
                                    <td style={{ fontWeight: 600 }}>₹{payment.finalAmount || payment.amount}</td>
                                    <td>
                                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                            <span className={`badge badge-${payment.status === 'Paid' ? 'success' :
                                                payment.status === 'Pending' ? 'warning' : 'danger'
                                                }`}>
                                                {payment.status}
                                            </span>
                                            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                                                via {payment.paymentMode}
                                            </span>
                                        </div>
                                    </td>
                                    <td>
                                        <button
                                            className="btn btn-secondary"
                                            style={{ padding: '0.25rem 0.5rem', fontSize: '0.85rem' }}
                                            onClick={() => handleEditClick(payment)}
                                        >
                                            ✏️ Status
                                        </button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="6" style={{ textAlign: 'center', padding: '2rem' }}>
                                    No payments found.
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
                        <h2 className="mb-2">{modalMode === 'create' ? 'Record New Payment' : 'Update Payment Status'}</h2>
                        <form onSubmit={handleSubmit}>
                            <div className="grid grid-2 gap-md">

                                {modalMode === 'create' && (
                                    <>
                                        {/* Member Selection */}
                                        <div className="form-group" style={{ gridColumn: 'span 2' }}>
                                            <label className="form-label">Member *</label>
                                            {selectedMember ? (
                                                <div className="flex-between" style={{ padding: '0.75rem', border: '1px solid var(--primary)', borderRadius: 'var(--radius-sm)', background: 'rgba(99, 102, 241, 0.1)' }}>
                                                    <span style={{ fontWeight: 600 }}>{selectedMember.name} ({selectedMember.memberId})</span>
                                                    <button type="button" className="btn btn-sm btn-outline" onClick={() => setSelectedMember(null)}>Change</button>
                                                </div>
                                            ) : (
                                                <div style={{ position: 'relative' }}>
                                                    <input
                                                        type="text"
                                                        className="form-input"
                                                        placeholder="Search member by Name or ID..."
                                                        value={memberSearch}
                                                        onChange={(e) => setMemberSearch(e.target.value)}
                                                    />
                                                    {foundMembers.length > 0 && (
                                                        <div style={{
                                                            position: 'absolute', top: '100%', left: 0, right: 0,
                                                            background: 'var(--bg-secondary)', border: '1px solid var(--border)',
                                                            zIndex: 10, maxHeight: '200px', overflowY: 'auto',
                                                            boxShadow: '0 4px 6px rgba(0,0,0,0.3)'
                                                        }}>
                                                            {foundMembers.map(m => (
                                                                <div
                                                                    key={m._id}
                                                                    style={{ padding: '0.75rem', cursor: 'pointer', borderBottom: '1px solid var(--border)' }}
                                                                    onClick={() => handleMemberSelect(m)}
                                                                    className="hover-bg"
                                                                >
                                                                    <strong>{m.name}</strong> <span className="text-muted">({m.memberId})</span>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>

                                        <div className="form-group">
                                            <label className="form-label">Membership Plan *</label>
                                            <select name="membershipPlanId" className="form-input" value={formData.membershipPlanId} onChange={handleInputChange} required>
                                                <option value="">Select Plan</option>
                                                {plans.map(p => (
                                                    <option key={p._id} value={p._id}>{p.name} - ₹{p.price}</option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className="form-group">
                                            <label className="form-label">Amount (₹) *</label>
                                            <input type="number" name="amount" className="form-input" value={formData.amount} onChange={handleInputChange} required />
                                        </div>

                                        <div className="form-group">
                                            <label className="form-label">Payment Mode *</label>
                                            <select name="paymentMode" className="form-input" value={formData.paymentMode} onChange={handleInputChange}>
                                                <option value="Cash">Cash</option>
                                                <option value="UPI">UPI</option>
                                                <option value="Card">Card</option>
                                                <option value="Net Banking">Net Banking</option>
                                            </select>
                                        </div>
                                    </>
                                )}

                                <div className="form-group">
                                    <label className="form-label">Status *</label>
                                    <select name="status" className="form-input" value={formData.status} onChange={handleInputChange}>
                                        <option value="Paid">Paid</option>
                                        <option value="Pending">Pending</option>
                                        <option value="Failed">Failed</option>
                                        <option value="Refunded">Refunded</option>
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Transaction ID</label>
                                    <input type="text" name="transactionId" className="form-input" value={formData.transactionId} onChange={handleInputChange} placeholder="Optional" />
                                </div>

                                {modalMode === 'create' && (
                                    <>
                                        <div className="form-group">
                                            <label className="form-label">Discount (₹)</label>
                                            <input type="number" name="discount" className="form-input" value={formData.discount} onChange={handleInputChange} />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">Tax (₹)</label>
                                            <input type="number" name="tax" className="form-input" value={formData.tax} onChange={handleInputChange} />
                                        </div>
                                    </>
                                )}
                            </div>

                            <div className="flex gap-sm mt-2">
                                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                                    {modalMode === 'create' ? 'Record Payment' : 'Update Status'}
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

export default PaymentsManagement;
