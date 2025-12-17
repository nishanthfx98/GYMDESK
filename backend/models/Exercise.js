import mongoose from 'mongoose';

const exerciseSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Exercise name is required'],
        unique: true,
        trim: true
    },
    muscleGroup: {
        type: String,
        enum: ['Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Core', 'Cardio', 'Full Body'],
        required: true
    },
    equipment: {
        type: String,
        default: 'None'
    },
    difficulty: {
        type: String,
        enum: ['Beginner', 'Intermediate', 'Advanced'],
        default: 'Beginner'
    },
    description: String,
    videoUrl: String,
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Trainer' // or Admin
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

export default mongoose.model('Exercise', exerciseSchema);
