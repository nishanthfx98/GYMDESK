import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema({
    invoiceNumber: {
        type: String,
        unique: true
        // generated in pre-save
    },
    member: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Member',
        required: true
    },
    membershipPlan: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'MembershipPlan',
        required: true
    },
    amount: {
        type: Number,
        required: [true, 'Amount is required'],
        min: [0, 'Amount cannot be negative']
    },
    paymentMode: {
        type: String,
        enum: ['Cash', 'UPI', 'Card', 'Net Banking', 'Cheque'],
        required: [true, 'Payment mode is required']
    },
    status: {
        type: String,
        enum: ['Paid', 'Pending', 'Failed', 'Refunded'],
        default: 'Pending'
    },
    transactionId: {
        type: String
    },
    transactionDate: {
        type: Date,
        default: Date.now
    },
    paidDate: {
        type: Date
    },
    dueDate: {
        type: Date
    },
    discount: {
        type: Number,
        default: 0,
        min: [0, 'Discount cannot be negative']
    },
    tax: {
        type: Number,
        default: 0,
        min: [0, 'Tax cannot be negative']
    },
    finalAmount: {
        type: Number
        // calculated in pre-save
    },
    notes: {
        type: String
    },
    processedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Auto-generate invoice number before saving
paymentSchema.pre('save', async function (next) {
    if (!this.isNew) return next();

    // Generate unique invoice number (format: INV-YYYY-MM-XXXX)
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const count = await mongoose.model('Payment').countDocuments();
    this.invoiceNumber = `INV-${year}-${month}-${String(count + 1).padStart(4, '0')}`;

    // Calculate final amount
    this.finalAmount = this.amount - this.discount + this.tax;

    next();
});

// Update paidDate when status changes to Paid
paymentSchema.pre('save', function (next) {
    if (this.isModified('status') && this.status === 'Paid' && !this.paidDate) {
        this.paidDate = new Date();
    }
    next();
});

// Indexes for common queries
paymentSchema.index({ member: 1 });
paymentSchema.index({ status: 1 });
paymentSchema.index({ transactionDate: -1 });
paymentSchema.index({ invoiceNumber: 1 }, { unique: true });

export default mongoose.model('Payment', paymentSchema);
