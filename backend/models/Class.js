import mongoose from 'mongoose';

const classSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Class name is required'],
        trim: true
    },
    type: {
        type: String,
        enum: ['Yoga', 'Zumba', 'CrossFit', 'Pilates', 'Boxing', 'Aerobics', 'Cardio', 'Weight Training', 'Dance', 'Martial Arts', 'General'],
        required: [true, 'Class type is required']
    },
    description: {
        type: String,
        trim: true
    },
    trainer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Trainer',
        required: [true, 'Trainer is required']
    },
    schedule: [{
        day: {
            type: String,
            enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
            required: true
        },
        startTime: {
            type: String,
            required: true
        },
        endTime: {
            type: String,
            required: true
        }
    }],
    capacity: {
        type: Number,
        required: [true, 'Capacity is required'],
        min: [1, 'Capacity must be at least 1']
    },
    enrolledMembers: [{
        member: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Member'
        },
        enrolledDate: {
            type: Date,
            default: Date.now
        }
    }],
    duration: {
        type: Number,
        required: true,
        min: [15, 'Duration must be at least 15 minutes']
    },
    level: {
        type: String,
        enum: ['Beginner', 'Intermediate', 'Advanced', 'All Levels'],
        default: 'All Levels'
    },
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

// Method to check if class is full
classSchema.methods.isFull = function () {
    return this.enrolledMembers.length >= this.capacity;
};

// Method to get available slots
classSchema.methods.getAvailableSlots = function () {
    return this.capacity - this.enrolledMembers.length;
};

classSchema.pre('save', function (next) {
    this.updatedAt = Date.now();
    next();
});

export default mongoose.model('Class', classSchema);
