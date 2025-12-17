import WorkoutPlan from '../models/WorkoutPlan.js';
import Member from '../models/Member.js';
import Trainer from '../models/Trainer.js';

// @desc    Get all workout plans
// @route   GET /api/workout-plans
// @access  Private (Admin, Trainer)
export const getWorkoutPlans = async (req, res) => {
    try {
        const { memberId, trainerId, isActive } = req.query;

        let query = {};
        if (memberId) query.member = memberId;
        if (trainerId) query.trainer = trainerId;
        if (isActive !== undefined) query.isActive = isActive === 'true';

        const plans = await WorkoutPlan.find(query)
            .populate('member', 'name memberId contact')
            .populate('trainer', 'name specializations')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: plans.length,
            data: plans
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching workout plans',
            error: error.message
        });
    }
};

// @desc    Get single workout plan
// @route   GET /api/workout-plans/:id
// @access  Private
export const getWorkoutPlan = async (req, res) => {
    try {
        const plan = await WorkoutPlan.findById(req.params.id)
            .populate('member', 'name memberId contact age gender')
            .populate('trainer', 'name specializations contact');

        if (!plan) {
            return res.status(404).json({
                success: false,
                message: 'Workout plan not found'
            });
        }

        res.status(200).json({
            success: true,
            data: plan
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching workout plan',
            error: error.message
        });
    }
};

// @desc    Create workout plan
// @route   POST /api/workout-plans
// @access  Private (Trainer, Admin)
export const createWorkoutPlan = async (req, res) => {
    try {
        const { member, trainer } = req.body;

        // Verify member exists
        const memberExists = await Member.findById(member);
        if (!memberExists) {
            return res.status(404).json({
                success: false,
                message: 'Member not found'
            });
        }

        // Verify trainer exists
        const trainerExists = await Trainer.findById(trainer);
        if (!trainerExists) {
            return res.status(404).json({
                success: false,
                message: 'Trainer not found'
            });
        }

        // Check for duplicate active plan
        const existingPlan = await WorkoutPlan.findOne({
            member,
            title: req.body.title,
            isActive: true
        });

        if (existingPlan) {
            return res.status(400).json({
                success: false,
                message: 'This member already has an active plan with this title. modify the title or deactivate the old plan.'
            });
        }

        const plan = await WorkoutPlan.create(req.body);

        res.status(201).json({
            success: true,
            message: 'Workout plan created successfully',
            data: plan
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error creating workout plan',
            error: error.message
        });
    }
};

// @desc    Update workout plan
// @route   PUT /api/workout-plans/:id
// @access  Private (Trainer, Admin)
export const updateWorkoutPlan = async (req, res) => {
    try {
        const plan = await WorkoutPlan.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        ).populate('member').populate('trainer');

        if (!plan) {
            return res.status(404).json({
                success: false,
                message: 'Workout plan not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Workout plan updated successfully',
            data: plan
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating workout plan',
            error: error.message
        });
    }
};

// @desc    Delete workout plan
// @route   DELETE /api/workout-plans/:id
// @access  Private (Admin)
export const deleteWorkoutPlan = async (req, res) => {
    try {
        const plan = await WorkoutPlan.findById(req.params.id);

        if (!plan) {
            return res.status(404).json({
                success: false,
                message: 'Workout plan not found'
            });
        }

        await plan.deleteOne();

        res.status(200).json({
            success: true,
            message: 'Workout plan deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting workout plan',
            error: error.message
        });
    }
};

// @desc    Add progress entry
// @route   POST /api/workout-plans/:id/progress
// @access  Private (Trainer, Member)
export const addProgress = async (req, res) => {
    try {
        const plan = await WorkoutPlan.findById(req.params.id);

        if (!plan) {
            return res.status(404).json({
                success: false,
                message: 'Workout plan not found'
            });
        }

        await plan.addProgress(req.body);

        res.status(200).json({
            success: true,
            message: 'Progress added successfully',
            data: plan
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error adding progress',
            error: error.message
        });
    }
};

// @desc    Add trainer feedback
// @route   POST /api/workout-plans/:id/feedback
// @access  Private (Trainer)
export const addFeedback = async (req, res) => {
    try {
        const plan = await WorkoutPlan.findById(req.params.id);

        if (!plan) {
            return res.status(404).json({
                success: false,
                message: 'Workout plan not found'
            });
        }

        await plan.addFeedback(req.body);

        res.status(200).json({
            success: true,
            message: 'Feedback added successfully',
            data: plan
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error adding feedback',
            error: error.message
        });
    }
};

// @desc    Get member's workout plans
// @route   GET /api/workout-plans/member/:memberId
// @access  Private
export const getMemberWorkoutPlans = async (req, res) => {
    try {
        const plans = await WorkoutPlan.find({ member: req.params.memberId })
            .populate('trainer', 'name specializations')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: plans.length,
            data: plans
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching member workout plans',
            error: error.message
        });
    }
};
