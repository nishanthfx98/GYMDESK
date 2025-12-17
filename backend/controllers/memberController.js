import Member from '../models/Member.js';
import MembershipPlan from '../models/MembershipPlan.js';

// @desc    Get all members
// @route   GET /api/members
// @access  Private (Admin, Trainer)
export const getMembers = async (req, res) => {
    try {
        const { status, search, page = 1, limit = 10 } = req.query;

        let query = {};

        // Filter by status
        if (status) {
            query.status = status;
        }

        // Search by name, email, or member ID
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
                { memberId: { $regex: search, $options: 'i' } }
            ];
        }

        const members = await Member.find(query)
            .select('-password')
            .populate('membershipPlan')
            .populate('assignedTrainer')
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .sort({ createdAt: -1 });

        const count = await Member.countDocuments(query);

        res.status(200).json({
            success: true,
            count: members.length,
            total: count,
            totalPages: Math.ceil(count / limit),
            currentPage: page,
            data: members
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching members',
            error: error.message
        });
    }
};

// @desc    Get single member
// @route   GET /api/members/:id
// @access  Private
export const getMember = async (req, res) => {
    try {
        const member = await Member.findById(req.params.id)
            .select('-password')
            .populate('membershipPlan')
            .populate('assignedTrainer');

        if (!member) {
            return res.status(404).json({
                success: false,
                message: 'Member not found'
            });
        }

        res.status(200).json({
            success: true,
            data: member
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching member',
            error: error.message
        });
    }
};

// @desc    Create new member
// @route   POST /api/members
// @access  Private (Admin)
export const createMember = async (req, res) => {
    try {
        const { membershipPlanId, ...memberData } = req.body;

        // Get membership plan details if provided
        if (membershipPlanId) {
            const plan = await MembershipPlan.findById(membershipPlanId);
            if (!plan) {
                return res.status(404).json({
                    success: false,
                    message: 'Membership plan not found'
                });
            }

            // Calculate expiry date
            const startDate = new Date();
            const expiryDate = new Date(startDate);
            expiryDate.setMonth(expiryDate.getMonth() + plan.duration);

            memberData.membershipPlan = membershipPlanId;
            memberData.membershipStartDate = startDate;
            memberData.membershipExpiryDate = expiryDate;
            memberData.status = 'Active';
        }

        const member = await Member.create(memberData);

        res.status(201).json({
            success: true,
            message: 'Member created successfully',
            data: member
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error creating member',
            error: error.message
        });
    }
};

// @desc    Update member
// @route   PUT /api/members/:id
// @access  Private (Admin, Member - own profile)
export const updateMember = async (req, res) => {
    try {
        let member = await Member.findById(req.params.id);

        if (!member) {
            return res.status(404).json({
                success: false,
                message: 'Member not found'
            });
        }

        // If membership plan is being updated, recalculate expiry date
        if (req.body.membershipPlanId) {
            const plan = await MembershipPlan.findById(req.body.membershipPlanId);
            if (!plan) {
                return res.status(404).json({
                    success: false,
                    message: 'Membership plan not found'
                });
            }

            const startDate = new Date();
            const expiryDate = new Date(startDate);
            expiryDate.setMonth(expiryDate.getMonth() + plan.duration);

            req.body.membershipPlan = req.body.membershipPlanId;
            req.body.membershipStartDate = startDate;
            req.body.membershipExpiryDate = expiryDate;
            req.body.status = 'Active';
            delete req.body.membershipPlanId;
        }

        member = await Member.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        ).select('-password').populate('membershipPlan').populate('assignedTrainer');

        res.status(200).json({
            success: true,
            message: 'Member updated successfully',
            data: member
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating member',
            error: error.message
        });
    }
};

// @desc    Delete member
// @route   DELETE /api/members/:id
// @access  Private (Admin)
export const deleteMember = async (req, res) => {
    try {
        const member = await Member.findById(req.params.id);

        if (!member) {
            return res.status(404).json({
                success: false,
                message: 'Member not found'
            });
        }

        await member.deleteOne();

        res.status(200).json({
            success: true,
            message: 'Member deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting member',
            error: error.message
        });
    }
};

// @desc    Update member status
// @route   PATCH /api/members/:id/status
// @access  Private (Admin)
export const updateMemberStatus = async (req, res) => {
    try {
        const { status } = req.body;

        const member = await Member.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true, runValidators: true }
        ).select('-password');

        if (!member) {
            return res.status(404).json({
                success: false,
                message: 'Member not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Member status updated successfully',
            data: member
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating member status',
            error: error.message
        });
    }
};

// @desc    Check and update expired memberships
// @route   GET /api/members/check-expiry
// @access  Private (Admin)
export const checkExpiredMemberships = async (req, res) => {
    try {
        const members = await Member.find({
            status: 'Active',
            membershipExpiryDate: { $lt: new Date() }
        });

        const updatePromises = members.map(member => member.updateStatus());
        await Promise.all(updatePromises);

        res.status(200).json({
            success: true,
            message: `Updated ${members.length} expired memberships`,
            count: members.length
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error checking expired memberships',
            error: error.message
        });
    }
};
