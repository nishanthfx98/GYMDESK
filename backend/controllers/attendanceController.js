import Attendance from '../models/Attendance.js';
import Member from '../models/Member.js';
import Payment from '../models/Payment.js';

// @desc    Check-in member
// @route   POST /api/attendance/check-in
// @access  Private
export const checkIn = async (req, res) => {
    try {
        const { memberId } = req.body;

        const member = await Member.findById(memberId);
        if (!member) {
            return res.status(404).json({
                success: false,
                message: 'Member not found'
            });
        }

        // Check if member is expired
        if (member.status === 'Expired') {
            return res.status(403).json({
                success: false,
                message: 'Membership has expired. Please renew to continue.'
            });
        }

        // Check if member is suspended
        if (member.status === 'Suspended') {
            return res.status(403).json({
                success: false,
                message: 'Membership is suspended. Please contact admin.'
            });
        }

        // Check for pending payments
        const pendingPayment = await Payment.findOne({
            member: memberId,
            status: 'Pending'
        });

        if (pendingPayment) {
            return res.status(403).json({
                success: false,
                message: 'Access Denied: Outstanding payment found. Please clear dues to enter.'
            });
        }

        // Check if already checked in today
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const existingAttendance = await Attendance.findOne({
            member: memberId,
            date: { $gte: today }
        });

        if (existingAttendance) {
            return res.status(400).json({
                success: false,
                message: existingAttendance.checkOut
                    ? 'Member has already visited the gym today'
                    : 'Member is already checked in'
            });
        }

        const attendance = await Attendance.create({
            member: memberId,
            checkIn: new Date(),
            date: today
        });

        res.status(201).json({
            success: true,
            message: 'Check-in successful',
            data: attendance
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error during check-in',
            error: error.message
        });
    }
};

// @desc    Check-out member
// @route   POST /api/attendance/check-out
// @access  Private
export const checkOut = async (req, res) => {
    try {
        const { memberId } = req.body;

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const attendance = await Attendance.findOne({
            member: memberId,
            date: { $gte: today },
            checkOut: null
        });

        if (!attendance) {
            return res.status(404).json({
                success: false,
                message: 'No active check-in found for today'
            });
        }

        attendance.checkOut = new Date();
        await attendance.save();

        res.status(200).json({
            success: true,
            message: 'Check-out successful',
            data: attendance
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error during check-out',
            error: error.message
        });
    }
};

// @desc    Get attendance history
// @route   GET /api/attendance/member/:memberId
// @access  Private
export const getAttendanceHistory = async (req, res) => {
    try {
        const { memberId } = req.params;
        const { startDate, endDate, page = 1, limit = 30 } = req.query;

        let query = { member: memberId };

        if (startDate || endDate) {
            query.date = {};
            if (startDate) query.date.$gte = new Date(startDate);
            if (endDate) query.date.$lte = new Date(endDate);
        }

        const attendance = await Attendance.find(query)
            .sort({ date: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const count = await Attendance.countDocuments(query);

        res.status(200).json({
            success: true,
            count: attendance.length,
            total: count,
            totalPages: Math.ceil(count / limit),
            currentPage: page,
            data: attendance
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching attendance history',
            error: error.message
        });
    }
};

// @desc    Get all attendance records
// @route   GET /api/attendance
// @access  Private (Admin, Trainer)
export const getAllAttendance = async (req, res) => {
    try {
        const { date, page = 1, limit = 50 } = req.query;

        let query = {};
        if (date) {
            const queryDate = new Date(date);
            queryDate.setHours(0, 0, 0, 0);
            query.date = { $gte: queryDate };
        }

        const attendance = await Attendance.find(query)
            .populate('member', 'name memberId contact')
            .sort({ checkIn: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);

        const count = await Attendance.countDocuments(query);

        res.status(200).json({
            success: true,
            count: attendance.length,
            total: count,
            totalPages: Math.ceil(count / limit),
            currentPage: page,
            data: attendance
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching attendance records',
            error: error.message
        });
    }
};

// @desc    Manual attendance override
// @route   POST /api/attendance/override
// @access  Private (Admin)
export const manualOverride = async (req, res) => {
    try {
        const { memberId, date, checkIn, checkOut, reason } = req.body;

        const attendance = await Attendance.create({
            member: memberId,
            date: new Date(date),
            checkIn: new Date(checkIn),
            checkOut: checkOut ? new Date(checkOut) : null,
            manualOverride: true,
            overrideBy: req.user._id,
            overrideReason: reason
        });

        res.status(201).json({
            success: true,
            message: 'Manual attendance record created',
            data: attendance
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error creating manual attendance',
            error: error.message
        });
    }
};

// @desc    Get attendance statistics
// @route   GET /api/attendance/stats/:memberId
// @access  Private
export const getAttendanceStats = async (req, res) => {
    try {
        const { memberId } = req.params;
        const { month, year } = req.query;

        const startDate = new Date(year || new Date().getFullYear(), month ? month - 1 : 0, 1);
        const endDate = new Date(year || new Date().getFullYear(), month ? month : 12, 0);

        const attendance = await Attendance.find({
            member: memberId,
            date: { $gte: startDate, $lte: endDate }
        });

        const totalDays = attendance.length;
        const avgDuration = attendance.reduce((acc, record) => {
            const duration = record.getDuration();
            return acc + (duration ? duration.hours * 60 + duration.minutes : 0);
        }, 0) / totalDays || 0;

        res.status(200).json({
            success: true,
            data: {
                totalDays,
                averageDurationMinutes: Math.round(avgDuration),
                attendanceDates: attendance.map(a => a.date),
                period: { startDate, endDate }
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching attendance statistics',
            error: error.message
        });
    }
};
