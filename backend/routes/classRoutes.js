import express from 'express';
import { body } from 'express-validator';
import {
    getClasses,
    getClass,
    createClass,
    updateClass,
    deleteClass,
    enrollMember,
    unenrollMember
} from '../controllers/classController.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/roleCheck.js';
import { validate } from '../middleware/validation.js';

const router = express.Router();

// Validation rules
const classValidation = [
    body('name').notEmpty().withMessage('Class name is required'),
    body('type').notEmpty().withMessage('Class type is required'),
    body('trainer').notEmpty().withMessage('Trainer is required'),
    body('schedule.*.day').notEmpty().withMessage('Day is required'),
    body('schedule.*.startTime').notEmpty().withMessage('Start time is required'),
    body('schedule.*.endTime').notEmpty().withMessage('End time is required'),
    body('capacity').isInt({ min: 1 }).withMessage('Capacity must be at least 1')
];

// Routes - Trainers can now create and manage classes
router.get('/', protect, getClasses);
router.get('/:id', protect, getClass);
router.post('/', protect, authorize('admin', 'trainer'), classValidation, validate, createClass);
router.put('/:id', protect, authorize('admin', 'trainer'), updateClass);
router.delete('/:id', protect, authorize('admin', 'trainer'), deleteClass);
router.post('/:id/enroll', protect, authorize('admin', 'trainer'), enrollMember);
router.post('/:id/unenroll', protect, authorize('admin', 'trainer'), unenrollMember);

export default router;
