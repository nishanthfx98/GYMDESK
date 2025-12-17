import Exercise from '../models/Exercise.js';

// @desc    Get all exercises
// @route   GET /api/exercises
// @access  Private
export const getExercises = async (req, res) => {
    try {
        let exercises = await Exercise.find().sort({ name: 1 });

        // Auto-seed if empty
        if (exercises.length === 0) {
            const defaults = [
                { name: 'Bench Press', muscleGroup: 'Chest', difficulty: 'Intermediate' },
                { name: 'Squat', muscleGroup: 'Legs', difficulty: 'Intermediate' },
                { name: 'Deadlift', muscleGroup: 'Back', difficulty: 'Advanced' },
                { name: 'Overhead Press', muscleGroup: 'Shoulders', difficulty: 'Intermediate' },
                { name: 'Push Ups', muscleGroup: 'Chest', difficulty: 'Beginner' },
                { name: 'Pull Ups', muscleGroup: 'Back', difficulty: 'Intermediate' },
                { name: 'Dumbbell Rows', muscleGroup: 'Back', difficulty: 'Beginner' },
                { name: 'Lunges', muscleGroup: 'Legs', difficulty: 'Beginner' },
                { name: 'Plank', muscleGroup: 'Core', difficulty: 'Beginner' },
                { name: 'Crunches', muscleGroup: 'Core', difficulty: 'Beginner' },
                { name: 'Bicep Curls', muscleGroup: 'Arms', difficulty: 'Beginner' },
                { name: 'Tricep Extensions', muscleGroup: 'Arms', difficulty: 'Beginner' },
                { name: 'Treadmill Run', muscleGroup: 'Cardio', difficulty: 'Beginner' },
                { name: 'Elliptical', muscleGroup: 'Cardio', difficulty: 'Beginner' }
            ];
            exercises = await Exercise.insertMany(defaults);
            // Re-sort after insert
            exercises.sort((a, b) => a.name.localeCompare(b.name));
        }

        res.status(200).json({
            success: true,
            count: exercises.length,
            data: exercises
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching exercises',
            error: error.message
        });
    }
};

// @desc    Create new exercise
// @route   POST /api/exercises
// @access  Private (Trainer/Admin)
export const createExercise = async (req, res) => {
    try {
        const exercise = await Exercise.create({
            ...req.body,
            createdBy: req.user.id
        });

        res.status(201).json({
            success: true,
            data: exercise
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({ success: false, message: 'Exercise already exists' });
        }
        res.status(500).json({
            success: false,
            message: 'Error creating exercise',
            error: error.message
        });
    }
};
