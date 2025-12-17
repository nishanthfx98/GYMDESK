import Payment from '../models/Payment.js';
import Member from '../models/Member.js';
import MembershipPlan from '../models/MembershipPlan.js';
import User from '../models/User.js';

// @desc    Process member self-payment
// @route   POST /api/payments/pay
// @access  Private (Member)
export const processMemberPayment = async (req, res) => {
    try {
        console.log('Processing member payment. Body:', req.body, 'User:', req.user);
        const { membershipPlanId, paymentMode } = req.body;
        const memberId = req.user.userId; // Correct field from auth middleware

        const member = await Member.findById(memberId);
        if (!member) return res.status(404).json({ success: false, message: 'Member not found' });

        const plan = await MembershipPlan.findById(membershipPlanId);
        if (!plan) return res.status(404).json({ success: false, message: 'Plan not found' });

        // Create Payment
        const payment = await Payment.create({
            member: memberId,
            membershipPlan: membershipPlanId,
            amount: plan.price,
            paymentMode, // 'UPI' or 'Cash'
            status: 'Paid', // Auto-approve for demo/Cash/UPI
            processedBy: req.user._id // Self-processed
        });

        // Update Member Status & Expiry
        const duration = parseInt(plan.duration); // Duration in months
        member.calculateExpiryDate(duration); // Use the method we saw in Member.js
        member.membershipPlan = membershipPlanId;
        await member.save();

        res.status(201).json({
            success: true,
            message: 'Payment processed & Membership activated',
            data: { payment, member }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Payment failed', error: error.message });
    }
};

// @desc    Create payment (Admin)
// @route   POST /api/payments
// @access  Private (Admin)
export const createPayment = async (req, res) => {
    try {
        const { memberId, membershipPlanId, amount, paymentMode, discount, tax } = req.body;

        const member = await Member.findById(memberId);
        if (!member) {
            return res.status(404).json({
                success: false,
                message: 'Member not found'
            });
        }

        const plan = await MembershipPlan.findById(membershipPlanId);
        if (!plan) {
            return res.status(404).json({
                success: false,
                message: 'Membership plan not found'
            });
        }

        const payment = await Payment.create({
            member: memberId,
            membershipPlan: membershipPlanId,
            amount: amount || plan.price,
            paymentMode,
            discount: discount || 0,
            tax: tax || 0,
            processedBy: req.user._id
        });

        res.status(201).json({
            success: true,
            message: 'Payment created successfully',
            data: payment
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error creating payment',
            error: error.message
        });
    }
};

// @desc    Get all payments
// @route   GET /api/payments
// @access  Private (Admin)
export const getPayments = async (req, res) => {
    try {
        const { status, paymentMode, startDate, endDate, page = 1, limit = 20 } = req.query;

        let query = {};

        if (status) query.status = status;
        if (paymentMode) query.paymentMode = paymentMode;

        if (startDate || endDate) {
            query.transactionDate = {};
            if (startDate) query.transactionDate.$gte = new Date(startDate);
            if (endDate) query.transactionDate.$lte = new Date(endDate);
        }

        const payments = await Payment.find(query)
            .populate('member', 'name memberId contact')
            .populate('membershipPlan', 'name duration price')
            // .populate('processedBy', 'email')
            .sort({ transactionDate: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const count = await Payment.countDocuments(query);

        // Calculate total revenue (safely)
        let totalRevenue = 0;
        try {
            const result = await Payment.aggregate([
                { $match: { ...query, status: 'Paid' } },
                { $group: { _id: null, total: { $sum: '$finalAmount' } } }
            ]);
            totalRevenue = result[0]?.total || 0;
        } catch (aggError) {
            console.error('Aggregation error:', aggError);
        }

        res.status(200).json({
            success: true,
            count: payments.length,
            total: count,
            totalPages: Math.ceil(count / limit),
            currentPage: page,
            totalRevenue,
            data: payments
        });
    } catch (error) {
        console.error('Get Payments Error:', error);
        res.status(500).json({
            success: false,
            message: `Error fetching payments: ${error.message}`,
            error: error.toString()
        });
    }
};

// @desc    Get single payment
// @route   GET /api/payments/:id
// @access  Private
export const getPayment = async (req, res) => {
    try {
        const payment = await Payment.findById(req.params.id)
            .populate('member')
            .populate('membershipPlan')
            .populate('processedBy', 'email');

        if (!payment) {
            return res.status(404).json({
                success: false,
                message: 'Payment not found'
            });
        }

        res.status(200).json({
            success: true,
            data: payment
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching payment',
            error: error.message
        });
    }
};

// @desc    Get member payment history
// @route   GET /api/payments/member/:memberId
// @access  Private
export const getMemberPayments = async (req, res) => {
    try {
        const { memberId } = req.params;

        const payments = await Payment.find({ member: memberId })
            .populate('membershipPlan', 'name duration price')
            .sort({ transactionDate: -1 });

        res.status(200).json({
            success: true,
            count: payments.length,
            data: payments
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching member payments',
            error: error.message
        });
    }
};

// @desc    Update payment status
// @route   PATCH /api/payments/:id/status
// @access  Private (Admin)
export const updatePaymentStatus = async (req, res) => {
    try {
        const { status, transactionId } = req.body;

        const payment = await Payment.findByIdAndUpdate(
            req.params.id,
            { status, transactionId },
            { new: true, runValidators: true }
        );

        if (!payment) {
            return res.status(404).json({
                success: false,
                message: 'Payment not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Payment status updated successfully',
            data: payment
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating payment status',
            error: error.message
        });
    }
};

// @desc    Get payment statistics
// @route   GET /api/payments/stats/summary
// @access  Private (Admin)
export const getPaymentStats = async (req, res) => {
    try {
        const { month, year } = req.query;

        const startDate = new Date(year || new Date().getFullYear(), month ? month - 1 : 0, 1);
        const endDate = new Date(year || new Date().getFullYear(), month ? month : 12, 0);

        const stats = await Payment.aggregate([
            {
                $match: {
                    transactionDate: { $gte: startDate, $lte: endDate }
                }
            },
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 },
                    totalAmount: { $sum: '$finalAmount' }
                }
            }
        ]);

        const paymentModeStats = await Payment.aggregate([
            {
                $match: {
                    transactionDate: { $gte: startDate, $lte: endDate },
                    status: 'Paid'
                }
            },
            {
                $group: {
                    _id: '$paymentMode',
                    count: { $sum: 1 },
                    totalAmount: { $sum: '$finalAmount' }
                }
            }
        ]);

        res.status(200).json({
            success: true,
            data: {
                period: { startDate, endDate },
                statusStats: stats,
                paymentModeStats
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching payment statistics',
            error: error.message
        });
    }
};
