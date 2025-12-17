import Trainer from '../models/Trainer.js';
import Member from '../models/Member.js';

// @desc    Get all trainers
// @route   GET /api/trainers
// @access  Private
export const getTrainers = async (req, res) => {
    try {
        const { specialization, isActive } = req.query;

        let query = {};
        if (specialization) {
            query.specializations = specialization;
        }
        if (isActive !== undefined) {
            query.isActive = isActive === 'true';
        }

        const trainers = await Trainer.find(query)
            .select('-password')
            .populate('assignedMembers')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: trainers.length,
            data: trainers
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching trainers',
            error: error.message
        });
    }
};

// @desc    Get single trainer
// @route   GET /api/trainers/:id
// @access  Private
export const getTrainer = async (req, res) => {
    try {
        const trainer = await Trainer.findById(req.params.id)
            .select('-password')
            .populate('assignedMembers');

        if (!trainer) {
            return res.status(404).json({
                success: false,
                message: 'Trainer not found'
            });
        }

        res.status(200).json({
            success: true,
            data: trainer
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching trainer',
            error: error.message
        });
    }
};

// @desc    Create trainer
// @route   POST /api/trainers
// @access  Private (Admin)
export const createTrainer = async (req, res) => {
    try {
        const trainer = await Trainer.create(req.body);

        res.status(201).json({
            success: true,
            message: 'Trainer created successfully',
            data: trainer
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error creating trainer',
            error: error.message
        });
    }
};

// @desc    Update trainer
// @route   PUT /api/trainers/:id
// @access  Private (Admin, Trainer - own profile)
export const updateTrainer = async (req, res) => {
    try {
        const trainer = await Trainer.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        ).select('-password').populate('assignedMembers');

        if (!trainer) {
            return res.status(404).json({
                success: false,
                message: 'Trainer not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Trainer updated successfully',
            data: trainer
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating trainer',
            error: error.message
        });
    }
};

// @desc    Delete trainer
// @route   DELETE /api/trainers/:id
// @access  Private (Admin)
export const deleteTrainer = async (req, res) => {
    try {
        const trainer = await Trainer.findById(req.params.id);

        if (!trainer) {
            return res.status(404).json({
                success: false,
                message: 'Trainer not found'
            });
        }

        // Remove trainer assignment from members
        await Member.updateMany(
            { assignedTrainer: trainer._id },
            { $unset: { assignedTrainer: 1 } }
        );

        await trainer.deleteOne();

        res.status(200).json({
            success: true,
            message: 'Trainer deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting trainer',
            error: error.message
        });
    }
};

// @desc    Assign member to trainer
// @route   POST /api/trainers/:id/assign-member
// @access  Private (Admin)
export const assignMember = async (req, res) => {
    try {
        const { memberId } = req.body;

        const trainer = await Trainer.findById(req.params.id);
        if (!trainer) {
            return res.status(404).json({
                success: false,
                message: 'Trainer not found'
            });
        }

        const member = await Member.findById(memberId);
        if (!member) {
            return res.status(404).json({
                success: false,
                message: 'Member not found'
            });
        }

        // Add member to trainer's assigned members
        if (!trainer.assignedMembers.includes(memberId)) {
            trainer.assignedMembers.push(memberId);
            await trainer.save();
        }

        // Update member's assigned trainer
        member.assignedTrainer = trainer._id;
        await member.save();

        res.status(200).json({
            success: true,
            message: 'Member assigned to trainer successfully',
            data: trainer
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error assigning member to trainer',
            error: error.message
        });
    }
};

// @desc    Remove member from trainer
// @route   POST /api/trainers/:id/remove-member
// @access  Private (Admin)
export const removeMember = async (req, res) => {
    try {
        const { memberId } = req.body;

        const trainer = await Trainer.findById(req.params.id);
        if (!trainer) {
            return res.status(404).json({
                success: false,
                message: 'Trainer not found'
            });
        }

        // Remove member from trainer's assigned members
        trainer.assignedMembers = trainer.assignedMembers.filter(
            id => id.toString() !== memberId
        );
        await trainer.save();

        // Remove trainer from member
        await Member.findByIdAndUpdate(memberId, { $unset: { assignedTrainer: 1 } });

        res.status(200).json({
            success: true,
            message: 'Member removed from trainer successfully',
            data: trainer
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error removing member from trainer',
            error: error.message
        });
    }
};
