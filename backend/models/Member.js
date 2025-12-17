import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const memberSchema = new mongoose.Schema({
    // Authentication fields
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        lowercase: true,
        trim: true,
        match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email']
    },
    password: {
        type: String,
        required: [true, 'Password is required'],
        minlength: [6, 'Password must be at least 6 characters'],
        select: false
    },
    // Member ID
    memberId: {
        type: String,
        unique: true
    },
    // Personal Information
    name: {
        type: String,
        required: [true, 'Name is required'],
        trim: true
    },
    age: {
        type: Number,
        required: [true, 'Age is required'],
        min: [10, 'Age must be at least 10'],
        max: [100, 'Age must be less than 100']
    },
    gender: {
        type: String,
        enum: ['Male', 'Female', 'Other'],
        required: [true, 'Gender is required']
    },
    contact: {
        phone: {
            type: String,
            required: [true, 'Phone number is required'],
            match: [/^[0-9]{10}$/, 'Please provide a valid 10-digit phone number']
        },
        address: String
    },
    // Membership Details
    membershipPlan: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'MembershipPlan'
    },
    membershipStartDate: Date,
    membershipExpiryDate: Date,
    status: {
        type: String,
        enum: ['Active', 'Inactive', 'Expired', 'Suspended'],
        default: 'Inactive'
    },
    // Trainer Assignment
    assignedTrainer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Trainer'
    },
    // Timestamps
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

// Optimization: Add indexes for faster search performance (O(Log N))
memberSchema.index({ name: 1, email: 1, memberId: 1 });

// Generate unique member ID before saving
memberSchema.pre('save', async function (next) {
    if (this.isNew && !this.memberId) {
        const year = new Date().getFullYear();
        const count = await mongoose.model('Member').countDocuments();
        this.memberId = `GYM-${year}-${String(count + 1).padStart(4, '0')}`;
    }

    // Hash password before saving
    if (this.isModified('password')) {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
    }

    this.updatedAt = Date.now();
    next();
});

// Method to compare password
memberSchema.methods.comparePassword = async function (candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
};

// Method to update membership status based on expiry
memberSchema.methods.updateStatus = async function () {
    if (this.membershipExpiryDate && new Date() > this.membershipExpiryDate) {
        this.status = 'Expired';
        await this.save();
    }
    return this.status;
};

// Method to calculate expiry date
memberSchema.methods.calculateExpiryDate = function (durationInMonths) {
    const startDate = new Date();
    const expiryDate = new Date(startDate);
    expiryDate.setMonth(expiryDate.getMonth() + durationInMonths);

    this.membershipStartDate = startDate;
    this.membershipExpiryDate = expiryDate;
    this.status = 'Active';
};

export default mongoose.model('Member', memberSchema);
