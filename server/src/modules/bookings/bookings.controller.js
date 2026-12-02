import crypto from 'crypto';
import { Booking } from './booking.model.js';
import { Service } from '../services/service.model.js';
import { Customer } from '../customers/customer.model.js';
import { Payment } from '../payments/payment.model.js';
import { Content } from '../content/content.model.js';
import { ApiError, asyncHandler } from '../../middleware/errorHandler.js';

function generateBookingCode() {
  const random = crypto.randomBytes(3).toString('hex').toUpperCase();
  const datePart = new Date().toISOString().slice(2, 10).replace(/-/g, '');
  return `CLN-${datePart}-${random}`;
}

async function createBookingRecord({
  serviceId,
  scheduledDate,
  timeSlot,
  address,
  notes,
  customerName,
  customerEmail,
  customerPhone,
  status = 'pending',
  paymentStatus = 'unpaid',
  totalAmountOverride = null,
  createdByUserId = null,
  historyNote = 'Pesanan dibuat oleh pelanggan',
}) {
  if (
    !serviceId ||
    !scheduledDate ||
    !timeSlot ||
    !address ||
    !customerName ||
    !customerEmail ||
    !customerPhone
  ) {
    throw new ApiError(400, 'Harap lengkapi seluruh data pesanan dan pelanggan yang wajib diisi.');
  }

  const parsedDate = new Date(scheduledDate);
  if (Number.isNaN(parsedDate.getTime())) {
    throw new ApiError(400, 'Tanggal jadwal tidak valid.');
  }

  const service = await Service.findById(serviceId);
  if (!service) {
    throw new ApiError(404, 'Layanan yang dipilih tidak ditemukan.');
  }

  const finalAmount =
    totalAmountOverride !== null && totalAmountOverride !== ''
      ? Number(totalAmountOverride)
      : service.price;

  const normalizedEmail = customerEmail.toLowerCase().trim();
  let customer = await Customer.findOne({ email: normalizedEmail });

  const spentIncrement = paymentStatus === 'verified' ? finalAmount : 0;

  if (customer) {
    customer.name = customerName.trim();
    customer.phone = customerPhone.trim();
    customer.address = address.trim();
    customer.totalBookings += 1;
    customer.totalSpent += spentIncrement;
    customer.lastBookingAt = new Date();
    await customer.save();
  } else {
    customer = await Customer.create({
      name: customerName.trim(),
      email: normalizedEmail,
      phone: customerPhone.trim(),
      address: address.trim(),
      totalBookings: 1,
      totalSpent: spentIncrement,
      lastBookingAt: new Date(),
    });
  }

  let bookingCode = generateBookingCode();
  while (await Booking.exists({ bookingCode })) {
    bookingCode = generateBookingCode();
  }

  const booking = await Booking.create({
    bookingCode,
    customer: customer._id,
    service: service._id,
    serviceSnapshot: {
      name: service.name,
      price: service.price,
      durationMinutes: service.durationMinutes,
    },
    customerSnapshot: {
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
    },
    scheduledDate: parsedDate,
    timeSlot: timeSlot.trim(),
    address: address.trim(),
    notes: notes ? notes.trim() : '',
    totalAmount: finalAmount,
    status,
    paymentStatus,
    statusHistory: [
      {
        status,
        note: historyNote,
        changedAt: new Date(),
        changedBy: createdByUserId,
      },
    ],
  });

  return booking;
}

export const createPublicBooking = asyncHandler(async (req, res) => {
  const service = await Service.findOne({ _id: req.body.serviceId, isActive: true });
  if (!service) {
    throw new ApiError(404, 'Layanan yang dipilih sedang tidak tersedia.');
  }

  const booking = await createBookingRecord({
    ...req.body,
    status: 'pending',
    paymentStatus: 'unpaid',
    historyNote: 'Pesanan dibuat oleh pelanggan melalui website',
  });

  const content = await Content.findOne({ key: 'landing' }).select('paymentInstructions contact');

  res.status(201).json({
    success: true,
    message: 'Pesanan berhasil dibuat. Silakan unggah bukti pembayaran.',
    data: {
      booking,
      paymentInstructions: content?.paymentInstructions || {
        bankName: 'Bank BCA',
        accountNumber: '8820-4419-2011',
        accountHolder: 'PT Clarity Services Indonesia',
        qrisNote: 'Transfer sesuai nominal tagihan dan unggah bukti pembayaran.',
      },
    },
  });
});

export const createManualBooking = asyncHandler(async (req, res) => {
  const { status = 'confirmed', paymentStatus = 'unpaid', totalAmount } = req.body;

  const allowedStatuses = ['pending', 'confirmed', 'in_progress', 'completed', 'cancelled'];
  const allowedPaymentStatuses = ['unpaid', 'pending_verification', 'verified', 'rejected'];

  if (!allowedStatuses.includes(status)) {
    throw new ApiError(400, 'Status pesanan tidak valid.');
  }
  if (!allowedPaymentStatuses.includes(paymentStatus)) {
    throw new ApiError(400, 'Status pembayaran tidak valid.');
  }

  const booking = await createBookingRecord({
    ...req.body,
    status,
    paymentStatus,
    totalAmountOverride: totalAmount !== undefined ? totalAmount : null,
    createdByUserId: req.user._id,
    historyNote: `Pesanan manual ditambahkan oleh ${req.user.name}`,
  });

  res.status(201).json({
    success: true,
    message: 'Pesanan manual berhasil ditambahkan.',
    data: booking,
  });
});

export const trackPublicBooking = asyncHandler(async (req, res) => {
  const { code, email } = req.query;

  if (!code || !email) {
    throw new ApiError(400, 'Kode pemesanan dan email wajib diisi untuk melacak pesanan.');
  }

  const booking = await Booking.findOne({
    bookingCode: String(code).toUpperCase().trim(),
    'customerSnapshot.email': String(email).toLowerCase().trim(),
  }).populate('service', 'name category durationMinutes');

  if (!booking) {
    throw new ApiError(404, 'Pesanan dengan kode dan email tersebut tidak ditemukan.');
  }

  const payment = await Payment.findOne({ booking: booking._id });
  const content = await Content.findOne({ key: 'landing' }).select('paymentInstructions contact');

  res.json({
    success: true,
    data: {
      booking,
      payment,
      paymentInstructions: content?.paymentInstructions || null,
    },
  });
});

export const listBookings = asyncHandler(async (req, res) => {
  const { status, paymentStatus, search } = req.query;
  const filter = {};

  if (status && status !== 'all') filter.status = status;
  if (paymentStatus && paymentStatus !== 'all') filter.paymentStatus = paymentStatus;
  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    filter.$or = [
      { bookingCode: regex },
      { 'customerSnapshot.name': regex },
      { 'customerSnapshot.email': regex },
      { 'serviceSnapshot.name': regex },
    ];
  }

  const bookings = await Booking.find(filter)
    .populate('service', 'name category')
    .sort({ createdAt: -1 });

  const bookingIds = bookings.map((b) => b._id);
  const payments = await Payment.find({ booking: { $in: bookingIds } });
  const paymentByBooking = new Map(payments.map((p) => [p.booking.toString(), p]));

  const enriched = bookings.map((b) => ({
    ...b.toObject(),
    payment: paymentByBooking.get(b._id.toString()) || null,
  }));

  res.json({
    success: true,
    data: enriched,
  });
});

export const updateBookingDetails = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const {
    serviceId,
    scheduledDate,
    timeSlot,
    address,
    notes,
    customerName,
    customerPhone,
    totalAmount,
  } = req.body;

  const booking = await Booking.findById(id);
  if (!booking) {
    throw new ApiError(404, 'Pesanan tidak ditemukan.');
  }

  if (serviceId && serviceId !== booking.service.toString()) {
    const newService = await Service.findById(serviceId);
    if (!newService) {
      throw new ApiError(404, 'Layanan yang dipilih tidak ditemukan.');
    }
    booking.service = newService._id;
    booking.serviceSnapshot = {
      name: newService.name,
      price: newService.price,
      durationMinutes: newService.durationMinutes,
    };
    if (totalAmount === undefined || totalAmount === '') {
      booking.totalAmount = newService.price;
    }
  }

  if (totalAmount !== undefined && totalAmount !== '') {
    booking.totalAmount = Number(totalAmount);
  }
  if (scheduledDate) {
    const parsedDate = new Date(scheduledDate);
    if (Number.isNaN(parsedDate.getTime())) {
      throw new ApiError(400, 'Tanggal jadwal tidak valid.');
    }
    booking.scheduledDate = parsedDate;
  }
  if (timeSlot !== undefined) booking.timeSlot = timeSlot.trim();
  if (address !== undefined) booking.address = address.trim();
  if (notes !== undefined) booking.notes = notes.trim();
  if (customerName !== undefined) booking.customerSnapshot.name = customerName.trim();
  if (customerPhone !== undefined) booking.customerSnapshot.phone = customerPhone.trim();

  booking.statusHistory.push({
    status: booking.status,
    note: `Detail pesanan diperbarui oleh ${req.user.name}`,
    changedAt: new Date(),
    changedBy: req.user._id,
  });

  await booking.save();

  res.json({
    success: true,
    message: 'Detail pesanan berhasil diperbarui.',
    data: booking,
  });
});

export const updateBookingStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status, note } = req.body;

  const allowedStatuses = ['pending', 'confirmed', 'in_progress', 'completed', 'cancelled'];
  if (!allowedStatuses.includes(status)) {
    throw new ApiError(400, 'Status pesanan tidak valid.');
  }

  const booking = await Booking.findById(id);
  if (!booking) {
    throw new ApiError(404, 'Pesanan tidak ditemukan.');
  }

  booking.status = status;
  booking.statusHistory.push({
    status,
    note: note || `Status diperbarui menjadi ${status}`,
    changedAt: new Date(),
    changedBy: req.user._id,
  });

  await booking.save();

  res.json({
    success: true,
    message: `Status pesanan diperbarui menjadi ${status}.`,
    data: booking,
  });
});
