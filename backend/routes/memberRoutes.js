import express from 'express';
import { body } from 'express-validator';
import {
    getMembers,
    getMember,
    createMember,
    updateMember,
    deleteMember,
    updateMemberStatus,
    checkExpiredMemberships
} from '../controllers/memberController.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/roleCheck.js';
import { validate } from '../middleware/validation.js';

const router = express.Router();

// Validation rules
const memberValidation = [
    body('email').isEmail().withMessage('Please provide a valid email'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('name').notEmpty().withMessage('Name is required'),
    body('age').isInt({ min: 10, max: 100 }).withMessage('Age must be between 10 and 100'),
    body('gender').isIn(['Male', 'Female', 'Other']).withMessage('Invalid gender'),
    body('contact.phone').matches(/^[0-9]{10}$/).withMessage('Phone must be 10 digits')
];

// Routes - Trainers can now view members
router.get('/check-expiry', protect, authorize('admin'), checkExpiredMemberships);
router.get('/', protect, authorize('admin', 'trainer'), getMembers);
router.get('/:id', protect, getMember);
router.post('/', protect, authorize('admin'), memberValidation, validate, createMember);
router.put('/:id', protect, authorize('admin', 'member'), updateMember);
router.delete('/:id', protect, authorize('admin'), deleteMember);
router.patch('/:id/status', protect, authorize('admin'), updateMemberStatus);

export default router;
