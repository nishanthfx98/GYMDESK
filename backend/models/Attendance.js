import mongoose from 'mongoose';

const attendanceSchema = new mongoose.Schema({
    member: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Member',
        required: true
    },
    date: {
        type: Date,
        required: true,
        default: Date.now
    },
    checkIn: {
        type: Date,
        required: true,
        default: Date.now
    },
    checkOut: {
        type: Date
    },
    status: {
        type: String,
        enum: ['Present', 'Absent', 'Late'],
        default: 'Present'
    },
    manualOverride: {
        type: Boolean,
        default: false
    },
    overrideBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    overrideReason: {
        type: String
    },
    notes: {
        type: String
    }
});

// Create compound index for member and date
attendanceSchema.index({ member: 1, date: 1 });
attendanceSchema.index({ date: -1 }); // For daily reports
attendanceSchema.index({ checkIn: -1 }); // For sorting history

// Method to calculate duration
attendanceSchema.methods.getDuration = function () {
    if (!this.checkOut) return null;

    const duration = this.checkOut - this.checkIn;
    const hours = Math.floor(duration / (1000 * 60 * 60));
    const minutes = Math.floor((duration % (1000 * 60 * 60)) / (1000 * 60));

    return { hours, minutes };
};

export default mongoose.model('Attendance', attendanceSchema);
