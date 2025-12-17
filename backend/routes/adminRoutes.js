import express from 'express';
import { body } from 'express-validator';
import {
    getAdmins,
    getAdmin,
    createAdmin,
    updateAdmin,
    deleteAdmin,
    updatePermissions
} from '../controllers/adminController.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/roleCheck.js';
import { validate } from '../middleware/validation.js';

const router = express.Router();

// Validation rules
const adminValidation = [
    body('email').isEmail().withMessage('Please provide a valid email'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('name').notEmpty().withMessage('Name is required'),
    body('age').isInt({ min: 18 }).withMessage('Age must be at least 18'),
    body('gender').isIn(['Male', 'Female', 'Other']).withMessage('Invalid gender'),
    body('contact.phone').matches(/^[0-9]{10}$/).withMessage('Phone must be 10 digits')
];

// Routes - All routes require admin role
router.get('/', protect, authorize('admin'), getAdmins);
router.get('/:id', protect, authorize('admin'), getAdmin);
router.post('/', protect, authorize('admin'), adminValidation, validate, createAdmin);
router.put('/:id', protect, authorize('admin'), updateAdmin);
router.delete('/:id', protect, authorize('admin'), deleteAdmin);
router.patch('/:id/permissions', protect, authorize('admin'), updatePermissions);

export default router;
