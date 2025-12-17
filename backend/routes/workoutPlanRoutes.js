import express from 'express';
import { body } from 'express-validator';
import {
    getWorkoutPlans,
    getWorkoutPlan,
    createWorkoutPlan,
    updateWorkoutPlan,
    deleteWorkoutPlan,
    addProgress,
    addFeedback,
    getMemberWorkoutPlans
} from '../controllers/workoutPlanController.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/roleCheck.js';
import { validate } from '../middleware/validation.js';

const router = express.Router();

// Validation rules
const workoutPlanValidation = [
    body('member').notEmpty().withMessage('Member is required'),
    body('trainer').notEmpty().withMessage('Trainer is required'),
    body('title').notEmpty().withMessage('Title is required')
];

const feedbackValidation = [
    body('feedback').notEmpty().withMessage('Feedback is required')
];

// Routes
router.get('/', protect, authorize('admin', 'trainer'), getWorkoutPlans);
router.get('/member/:memberId', protect, getMemberWorkoutPlans);
router.get('/:id', protect, getWorkoutPlan);
router.post('/', protect, authorize('admin', 'trainer'), workoutPlanValidation, validate, createWorkoutPlan);
router.put('/:id', protect, authorize('admin', 'trainer'), updateWorkoutPlan);
router.delete('/:id', protect, authorize('admin', 'trainer'), deleteWorkoutPlan);
router.post('/:id/progress', protect, addProgress);
router.post('/:id/feedback', protect, authorize('trainer'), feedbackValidation, validate, addFeedback);

export default router;
