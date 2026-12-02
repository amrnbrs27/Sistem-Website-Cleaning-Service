import { Payment } from './payment.model.js';
import { Booking } from '../bookings/booking.model.js';
import { Customer } from '../customers/customer.model.js';
import { ApiError, asyncHandler } from '../../middleware/errorHandler.js';

export const submitPublicPayment = asyncHandler(async (req, res) => {
  const { bookingCode, senderBank, senderName, method, amount, transferReference } = req.body;

  if (!bookingCode || !senderBank || !senderName) {
    throw new ApiError(400, 'Booking code, sender bank, and sender name are required.');
  }

  if (!req.file) {
    throw new ApiError(400, 'Please upload a payment proof image or PDF.');
  }

  const booking = await Booking.findOne({
    bookingCode: String(bookingCode).toUpperCase().trim(),
  });

  if (!booking) {
    throw new ApiError(404, 'Booking not found for that booking code.');
  }

  if (booking.status === 'cancelled') {
    throw new ApiError(400, 'Cannot submit payment for a cancelled booking.');
  }

  if (booking.paymentStatus === 'verified') {
    throw new ApiError(400, 'Payment for this booking is already verified.');
  }

  const proofUrl = `/uploads/payments/${req.file.filename}`;
  const numericAmount = amount ? Number(amount) : booking.totalAmount;

  let payment = await Payment.findOne({ booking: booking._id });
  if (payment) {
    payment.amount = numericAmount;
    payment.method = method || 'bank_transfer';
    payment.senderBank = senderBank.trim();
    payment.senderName = senderName.trim();
    payment.transferReference = transferReference ? transferReference.trim() : '';
    payment.proofUrl = proofUrl;
    payment.status = 'pending_verification';
    payment.rejectionReason = '';
    payment.verifiedBy = null;
    payment.verifiedAt = null;
    await payment.save();
  } else {
    payment = await Payment.create({
      booking: booking._id,
      bookingCode: booking.bookingCode,
      amount: numericAmount,
      method: method || 'bank_transfer',
      senderBank: senderBank.trim(),
      senderName: senderName.trim(),
      transferReference: transferReference ? transferReference.trim() : '',
      proofUrl,
      status: 'pending_verification',
    });
  }

  booking.paymentStatus = 'pending_verification';
  booking.statusHistory.push({
    status: booking.status,
    note: 'Customer uploaded payment proof for manual verification',
    changedAt: new Date(),
  });
  await booking.save();

  res.status(201).json({
    success: true,
    message: 'Payment proof submitted. Our admin team will verify it shortly.',
    data: {
      payment,
      booking,
    },
  });
});

export const listPayments = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = {};
  if (status && status !== 'all') {
    filter.status = status;
  }

  const payments = await Payment.find(filter)
    .populate({
      path: 'booking',
      select: 'bookingCode status paymentStatus totalAmount scheduledDate timeSlot customerSnapshot serviceSnapshot',
    })
    .populate('verifiedBy', 'name email role')
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    data: payments,
  });
});

export const verifyPayment = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { action, rejectionReason } = req.body;

  if (!['approve', 'reject'].includes(action)) {
    throw new ApiError(400, 'Action must be either approve or reject.');
  }

  const payment = await Payment.findById(id);
  if (!payment) {
    throw new ApiError(404, 'Payment record not found.');
  }

  const booking = await Booking.findById(payment.booking);
  if (!booking) {
    throw new ApiError(404, 'Associated booking not found.');
  }

  const wasAlreadyVerified = payment.status === 'verified';

  if (action === 'approve') {
    payment.status = 'verified';
    payment.rejectionReason = '';
    payment.verifiedBy = req.user._id;
    payment.verifiedAt = new Date();
    await payment.save();

    booking.paymentStatus = 'verified';
    if (booking.status === 'pending') {
      booking.status = 'confirmed';
      booking.statusHistory.push({
        status: 'confirmed',
        note: 'Payment verified and booking confirmed by admin',
        changedAt: new Date(),
        changedBy: req.user._id,
      });
    } else {
      booking.statusHistory.push({
        status: booking.status,
        note: 'Payment verified by admin',
        changedAt: new Date(),
        changedBy: req.user._id,
      });
    }
    await booking.save();

    if (!wasAlreadyVerified) {
      await Customer.findByIdAndUpdate(booking.customer, {
        $inc: { totalSpent: booking.totalAmount },
      });
    }

    return res.json({
      success: true,
      message: 'Payment approved and booking confirmed.',
      data: { payment, booking },
    });
  }

  // Reject flow
  if (!rejectionReason || !rejectionReason.trim()) {
    throw new ApiError(400, 'Please provide a rejection reason.');
  }

  payment.status = 'rejected';
  payment.rejectionReason = rejectionReason.trim();
  payment.verifiedBy = req.user._id;
  payment.verifiedAt = new Date();
  await payment.save();

  booking.paymentStatus = 'rejected';
  booking.statusHistory.push({
    status: booking.status,
    note: `Payment rejected: ${payment.rejectionReason}`,
    changedAt: new Date(),
    changedBy: req.user._id,
  });
  await booking.save();

  res.json({
    success: true,
    message: 'Payment rejected.',
    data: { payment, booking },
  });
});
