import express from 'express';
import { body } from 'express-validator';
import {
    getMembershipPlans,
    getMembershipPlan,
    createMembershipPlan,
    updateMembershipPlan,
    deleteMembershipPlan
} from '../controllers/membershipPlanController.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/roleCheck.js';
import { validate } from '../middleware/validation.js';

const router = express.Router();

// Validation rules
const planValidation = [
    body('name').notEmpty().withMessage('Plan name is required'),
    body('duration').isInt({ min: 1 }).withMessage('Duration must be at least 1 month'),
    body('durationType').isIn(['Monthly', 'Quarterly', 'Yearly']).withMessage('Invalid duration type'),
    body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number')
];

// Routes
router.get('/', getMembershipPlans);
router.get('/:id', getMembershipPlan);
router.post('/', protect, authorize('admin'), planValidation, validate, createMembershipPlan);
router.put('/:id', protect, authorize('admin'), updateMembershipPlan);
router.delete('/:id', protect, authorize('admin'), deleteMembershipPlan);

export default router;
