import Class from '../models/Class.js';
import Trainer from '../models/Trainer.js';

// @desc    Get all classes
// @route   GET /api/classes
// @access  Public
export const getClasses = async (req, res) => {
    try {
        const { type, isActive, day } = req.query;

        let query = {};
        if (type) query.type = type;
        if (isActive !== undefined) query.isActive = isActive === 'true';
        if (day) query['schedule.day'] = day;
        // Allow members to fetch their enrolled classes
        if (req.query.memberId) {
            query['enrolledMembers.member'] = req.query.memberId;
        }

        const classes = await Class.find(query)
            .populate('trainer', 'name specializations')
            .populate('enrolledMembers.member', 'name memberId')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: classes.length,
            data: classes
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching classes',
            error: error.message
        });
    }
};

// @desc    Get single class
// @route   GET /api/classes/:id
// @access  Public
export const getClass = async (req, res) => {
    try {
        const classData = await Class.findById(req.params.id)
            .populate('trainer', 'name specializations contact')
            .populate('enrolledMembers.member', 'name memberId contact');

        if (!classData) {
            return res.status(404).json({
                success: false,
                message: 'Class not found'
            });
        }

        res.status(200).json({
            success: true,
            data: classData
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching class',
            error: error.message
        });
    }
};

// @desc    Create class
// @route   POST /api/classes
// @access  Private (Admin)
export const createClass = async (req, res) => {
    try {
        const { trainer } = req.body;

        // Verify trainer exists
        const trainerExists = await Trainer.findById(trainer);
        if (!trainerExists) {
            return res.status(404).json({
                success: false,
                message: 'Trainer not found'
            });
        }

        const classData = await Class.create(req.body);

        res.status(201).json({
            success: true,
            message: 'Class created successfully',
            data: classData
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error creating class',
            error: error.message
        });
    }
};

// @desc    Update class
// @route   PUT /api/classes/:id
// @access  Private (Admin)
export const updateClass = async (req, res) => {
    try {
        const classData = await Class.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        ).populate('trainer').populate('enrolledMembers.member');

        if (!classData) {
            return res.status(404).json({
                success: false,
                message: 'Class not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Class updated successfully',
            data: classData
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating class',
            error: error.message
        });
    }
};

// @desc    Delete class
// @route   DELETE /api/classes/:id
// @access  Private (Admin)
export const deleteClass = async (req, res) => {
    try {
        const classData = await Class.findById(req.params.id);

        if (!classData) {
            return res.status(404).json({
                success: false,
                message: 'Class not found'
            });
        }

        await classData.deleteOne();

        res.status(200).json({
            success: true,
            message: 'Class deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error deleting class',
            error: error.message
        });
    }
};

// @desc    Enroll member in class
// @route   POST /api/classes/:id/enroll
// @access  Private
export const enrollMember = async (req, res) => {
    try {
        const { memberId } = req.body;

        const classData = await Class.findById(req.params.id);

        if (!classData) {
            return res.status(404).json({
                success: false,
                message: 'Class not found'
            });
        }

        // Check if class is full
        if (classData.isFull()) {
            return res.status(400).json({
                success: false,
                message: 'Class is full. No available slots.'
            });
        }

        // Check if member is already enrolled
        const alreadyEnrolled = classData.enrolledMembers.some(
            enrollment => enrollment.member.toString() === memberId
        );

        if (alreadyEnrolled) {
            return res.status(400).json({
                success: false,
                message: 'Member is already enrolled in this class'
            });
        }

        classData.enrolledMembers.push({ member: memberId });
        await classData.save();

        res.status(200).json({
            success: true,
            message: 'Member enrolled successfully',
            data: classData
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error enrolling member',
            error: error.message
        });
    }
};

// @desc    Unenroll member from class
// @route   POST /api/classes/:id/unenroll
// @access  Private
export const unenrollMember = async (req, res) => {
    try {
        const { memberId } = req.body;

        const classData = await Class.findById(req.params.id);

        if (!classData) {
            return res.status(404).json({
                success: false,
                message: 'Class not found'
            });
        }

        classData.enrolledMembers = classData.enrolledMembers.filter(
            enrollment => enrollment.member.toString() !== memberId
        );

        await classData.save();

        res.status(200).json({
            success: true,
            message: 'Member unenrolled successfully',
            data: classData
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error unenrolling member',
            error: error.message
        });
    }
};
