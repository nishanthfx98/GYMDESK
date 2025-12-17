import express from 'express';
import { body } from 'express-validator';
import {
    createPayment,
    getPayments,
    getPayment,
    getMemberPayments,
    updatePaymentStatus,
    getPaymentStats,
    processMemberPayment
} from '../controllers/paymentController.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/roleCheck.js';
import { validate } from '../middleware/validation.js';

const router = express.Router();

// Validation rules
const paymentValidation = [
    body('memberId').notEmpty().withMessage('Member ID is required'),
    body('membershipPlanId').notEmpty().withMessage('Membership plan ID is required'),
    body('paymentMode').isIn(['Cash', 'UPI', 'Card', 'Net Banking', 'Cheque']).withMessage('Invalid payment mode')
];

// Routes
router.get('/stats/summary', protect, authorize('admin'), getPaymentStats);
router.post('/pay', protect, authorize('member'), processMemberPayment);
router.route('/')
    .post(protect, authorize('admin'), paymentValidation, validate, createPayment)
    .get(protect, authorize('admin'), getPayments);
router.get('/:id', protect, getPayment);
router.get('/member/:memberId', protect, getMemberPayments);
router.patch('/:id/status', protect, authorize('admin'), updatePaymentStatus);

export default router;
