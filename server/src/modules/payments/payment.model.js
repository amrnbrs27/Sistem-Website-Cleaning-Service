import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema(
  {
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      required: true,
      unique: true,
    },
    bookingCode: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
    },
    amount: {
      type: Number,
      required: [true, 'Payment amount is required'],
      min: 0,
    },
    method: {
      type: String,
      enum: ['bank_transfer', 'qris', 'e_wallet'],
      default: 'bank_transfer',
    },
    senderBank: {
      type: String,
      required: [true, 'Sender bank/provider is required'],
      trim: true,
    },
    senderName: {
      type: String,
      required: [true, 'Sender account name is required'],
      trim: true,
    },
    transferReference: {
      type: String,
      trim: true,
      default: '',
    },
    proofUrl: {
      type: String,
      required: [true, 'Payment proof is required'],
    },
    status: {
      type: String,
      enum: ['pending_verification', 'verified', 'rejected'],
      default: 'pending_verification',
    },
    rejectionReason: {
      type: String,
      trim: true,
      default: '',
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    verifiedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

paymentSchema.index({ status: 1, createdAt: -1 });

export const Payment = mongoose.model('Payment', paymentSchema);
