import MembershipPlan from '../models/MembershipPlan.js';

// @desc    Get all membership plans
// @route   GET /api/membership-plans
// @access  Public
export const getMembershipPlans = async (req, res) => {
    try {
        const { isActive } = req.query;

        let query = {};
        if (isActive !== undefined) {
            query.isActive = isActive === 'true';
        }

        let plans = await MembershipPlan.find(query).sort({ price: 1 });

        // Auto-seed if empty
        if (plans.length === 0 && Object.keys(query).length <= 1) { // Only seed if no complex filtering
            const defaultPlans = [
                {
                    name: 'Silver Membership',
                    duration: 1,
                    durationType: 'Monthly',
                    price: 1500,
                    features: ['Gym Access', 'Cardio', 'Locker Room'],
                    description: 'Basic access to gym facilities.'
                },
                {
                    name: 'Gold Membership',
                    duration: 3,
                    durationType: 'Quarterly',
                    price: 4000,
                    features: ['Gym Access', 'Cardio', 'Group Classes', 'Locker Room', 'Sauna'],
                    description: 'Access to gym and classes with quarterly commitment.'
                },
                {
                    name: 'Platinum Membership',
                    duration: 12,
                    durationType: 'Yearly',
                    price: 12000,
                    features: ['All Access', 'Personal Trainer (2 Sessions/mo)', 'Nutrition Plan', 'Sauna', 'Pool'],
                    description: 'Full uninhibited access to all facilities and perks.'
                }
            ];

            plans = await MembershipPlan.insertMany(defaultPlans);
            console.log('Seeded default membership plans');
        }

        res.status(200).json({
            success: true,
            count: plans.length,
            data: plans
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching membership plans',
            error: error.message
        });
    }
};

// @desc    Get single membership plan
// @route   GET /api/membership-plans/:id
// @access  Public
export const getMembershipPlan = async (req, res) => {
    try {
        const plan = await MembershipPlan.findById(req.params.id);

        if (!plan) {
            return res.status(404).json({
                success: false,
                message: 'Membership plan not found'
            });
        }

        res.status(200).json({
            success: true,
            data: plan
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching membership plan',
            error: error.message
        });
    }
};

// @desc    Create membership plan
// @route   POST /api/membership-plans
// @access  Private (Admin)
export const createMembershipPlan = async (req, res) => {
    try {
        const plan = await MembershipPlan.create(req.body);

        res.status(201).json({
            success: true,
            message: 'Membership plan created successfully',
            data: plan
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error creating membership plan',
            error: error.message
        });
    }
};

// @desc    Update membership plan
// @route   PUT /api/membership-plans/:id
// @access  Private (Admin)
export const updateMembershipPlan = async (req, res) => {
    try {
        const plan = await MembershipPlan.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!plan) {
            return res.status(404).json({
                success: false,
                message: 'Membership plan not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Membership plan updated successfully',
            data: plan
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating membership plan',
            error: error.message
        });
    }
};

// @desc    Delete membership plan
// @route   DELETE /api/membership-plans/:id
// @access  Private (Admin)
export const deleteMembershipPlan = async (req, res) => {
    try {
        const plan = await MembershipPlan.findById(req.params.id);

        if (!plan) {
            return res.status(404).json({
                success: false,
                message: 'Membership plan not found'
            });
        }

        await plan.deleteOne();

        res.status(200).json({
            success: true,
            message: 'Membership plan deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting membership plan',
            error: error.message
        });
    }
};
