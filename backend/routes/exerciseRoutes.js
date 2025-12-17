import express from 'express';
import { getExercises, createExercise } from '../controllers/exerciseController.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/roleCheck.js';

const router = express.Router();

router.get('/', protect, getExercises);
router.post('/', protect, authorize('admin', 'trainer'), createExercise);

export default router;
