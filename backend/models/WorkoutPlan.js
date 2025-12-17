import mongoose from 'mongoose';

const workoutPlanSchema = new mongoose.Schema({
    member: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Member',
        required: true
    },
    trainer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Trainer',
        required: true
    },
    title: {
        type: String,
        required: [true, 'Title is required'],
        trim: true
    },
    description: {
        type: String,
        trim: true
    },
    startDate: {
        type: Date,
        default: Date.now
    },
    endDate: {
        type: Date
    },
    workoutPlan: [{
        day: {
            type: String,
            enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
        },
        exercises: [{
            name: {
                type: String,
                required: true
            },
            sets: Number,
            reps: String,
            duration: String,
            restTime: String,
            notes: String
        }]
    }],
    dietPlan: [{
        day: {
            type: String,
            enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
        },
        meals: [{
            mealType: {
                type: String,
                enum: ['Breakfast', 'Mid-Morning Snack', 'Lunch', 'Evening Snack', 'Dinner', 'Post-Workout']
            },
            time: String,
            items: [String],
            calories: Number,
            notes: String
        }]
    }],
    goals: {
        targetWeight: Number,
        targetBMI: Number,
        targetBodyFat: Number,
        customGoals: [String]
    },
    progress: [{
        date: {
            type: Date,
            default: Date.now
        },
        weight: Number,
        bmi: Number,
        bodyFat: Number,
        measurements: {
            chest: Number,
            waist: Number,
            hips: Number,
            arms: Number,
            thighs: Number
        },
        notes: String,
        photos: [String]
    }],
    trainerFeedback: [{
        date: {
            type: Date,
            default: Date.now
        },
        feedback: {
            type: String,
            required: true
        },
        rating: {
            type: Number,
            min: 1,
            max: 5
        }
    }],
    isActive: {
        type: Boolean,
        default: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

// Method to add progress entry
workoutPlanSchema.methods.addProgress = function (progressData) {
    this.progress.push(progressData);
    this.updatedAt = Date.now();
    return this.save();
};

// Method to add trainer feedback
workoutPlanSchema.methods.addFeedback = function (feedbackData) {
    this.trainerFeedback.push(feedbackData);
    this.updatedAt = Date.now();
    return this.save();
};

workoutPlanSchema.pre('save', function (next) {
    this.updatedAt = Date.now();
    next();
});

export default mongoose.model('WorkoutPlan', workoutPlanSchema);
