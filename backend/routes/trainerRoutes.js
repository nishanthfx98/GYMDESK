import express from 'express';
import { body } from 'express-validator';
import {
    getTrainers,
    getTrainer,
    createTrainer,
    updateTrainer,
    deleteTrainer,
    assignMember,
    removeMember
} from '../controllers/trainerController.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/roleCheck.js';
import { validate } from '../middleware/validation.js';

const router = express.Router();

// Validation rules
const trainerValidation = [
    body('email').isEmail().withMessage('Please provide a valid email'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('name').notEmpty().withMessage('Name is required'),
    body('age').isInt({ min: 18 }).withMessage('Age must be at least 18'),
    body('gender').isIn(['Male', 'Female', 'Other']).withMessage('Invalid gender'),
    body('contact.phone').matches(/^[0-9]{10}$/).withMessage('Phone must be 10 digits')
];

// Routes
router.get('/', protect, getTrainers);
router.get('/:id', protect, getTrainer);
router.post('/', protect, authorize('admin'), trainerValidation, validate, createTrainer);
router.put('/:id', protect, authorize('admin', 'trainer'), updateTrainer);
router.delete('/:id', protect, authorize('admin'), deleteTrainer);
router.post('/:id/assign-member', protect, authorize('admin', 'trainer'), assignMember);
router.post('/:id/remove-member', protect, authorize('admin', 'trainer'), removeMember);

export default router;
