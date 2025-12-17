import express from 'express';
import { body } from 'express-validator';
import {
    checkIn,
    checkOut,
    getAllAttendance,
    getAttendanceHistory,
    getAttendanceStats,
    manualOverride
} from '../controllers/attendanceController.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/roleCheck.js';
import { validate } from '../middleware/validation.js';

const router = express.Router();

// Validation rules
const checkInValidation = [
    body('memberId').notEmpty().withMessage('Member ID is required')
];

const manualAttendanceValidation = [
    body('memberId').notEmpty().withMessage('Member ID is required'),
    body('date').notEmpty().withMessage('Date is required'),
    body('checkIn').notEmpty().withMessage('Check-in time is required')
];

// Routes - Trainers can now add attendance
router.post('/check-in', protect, authorize('admin', 'trainer'), checkInValidation, validate, checkIn);
router.post('/check-out', protect, authorize('admin', 'trainer'), checkOut);
router.get('/', protect, authorize('admin', 'trainer'), getAllAttendance);
router.get('/member/:memberId', protect, getAttendanceHistory);
router.get('/stats/:memberId', protect, getAttendanceStats);
router.post('/override', protect, authorize('admin', 'trainer'), manualAttendanceValidation, validate, manualOverride);

export default router;
