import { Booking } from '../bookings/booking.model.js';
import { Payment } from '../payments/payment.model.js';
import { Service } from '../services/service.model.js';
import { Customer } from '../customers/customer.model.js';
import { asyncHandler } from '../../middleware/errorHandler.js';

export const getDashboardStats = asyncHandler(async (_req, res) => {
  const [
    totalBookings,
    pendingBookings,
    confirmedBookings,
    inProgressBookings,
    completedBookings,
    cancelledBookings,
    pendingPayments,
    activeServices,
    totalCustomers,
    revenueAgg,
    recentBookings,
  ] = await Promise.all([
    Booking.countDocuments(),
    Booking.countDocuments({ status: 'pending' }),
    Booking.countDocuments({ status: 'confirmed' }),
    Booking.countDocuments({ status: 'in_progress' }),
    Booking.countDocuments({ status: 'completed' }),
    Booking.countDocuments({ status: 'cancelled' }),
    Payment.countDocuments({ status: 'pending_verification' }),
    Service.countDocuments({ isActive: true }),
    Customer.countDocuments(),
    Booking.aggregate([
      { $match: { paymentStatus: 'verified', status: { $ne: 'cancelled' } } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ]),
    Booking.find()
      .sort({ createdAt: -1 })
      .limit(6)
      .select('bookingCode customerSnapshot serviceSnapshot scheduledDate timeSlot totalAmount status paymentStatus createdAt'),
  ]);

  const verifiedRevenue = revenueAgg[0]?.total || 0;

  res.json({
    success: true,
    data: {
      overview: {
        totalBookings,
        pendingBookings,
        completedBookings,
        pendingPayments,
        verifiedRevenue,
        activeServices,
        totalCustomers,
      },
      statusBreakdown: {
        pending: pendingBookings,
        confirmed: confirmedBookings,
        in_progress: inProgressBookings,
        completed: completedBookings,
        cancelled: cancelledBookings,
      },
      recentBookings,
    },
  });
});

export const getOwnerBusinessReport = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;
  const dateFilter = {};

  if (startDate || endDate) {
    dateFilter.createdAt = {};
    if (startDate) dateFilter.createdAt.$gte = new Date(startDate);
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      dateFilter.createdAt.$lte = end;
    }
  }

  const [
    totalBookingsInRange,
    completedInRange,
    cancelledInRange,
    revenueByService,
    monthlyTrend,
    paymentSummary,
    topCustomers,
  ] = await Promise.all([
    Booking.countDocuments(dateFilter),
    Booking.countDocuments({ ...dateFilter, status: 'completed' }),
    Booking.countDocuments({ ...dateFilter, status: 'cancelled' }),
    Booking.aggregate([
      { $match: { ...dateFilter, status: { $ne: 'cancelled' } } },
      {
        $group: {
          _id: '$serviceSnapshot.name',
          bookingsCount: { $sum: 1 },
          totalRevenue: {
            $sum: {
              $cond: [{ $eq: ['$paymentStatus', 'verified'] }, '$totalAmount', 0],
            },
          },
          projectedRevenue: { $sum: '$totalAmount' },
        },
      },
      { $sort: { totalRevenue: -1, bookingsCount: -1 } },
    ]),
    Booking.aggregate([
      { $match: { ...dateFilter, status: { $ne: 'cancelled' } } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          bookings: { $sum: 1 },
          verifiedRevenue: {
            $sum: {
              $cond: [{ $eq: ['$paymentStatus', 'verified'] }, '$totalAmount', 0],
            },
          },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 12 },
    ]),
    Payment.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          amount: { $sum: '$amount' },
        },
      },
    ]),
    Customer.find()
      .sort({ totalSpent: -1, totalBookings: -1 })
      .limit(5)
      .select('name email phone totalBookings totalSpent lastBookingAt'),
  ]);

  const totalVerifiedRevenue = revenueByService.reduce((acc, s) => acc + s.totalRevenue, 0);
  const completionRate =
    totalBookingsInRange > 0
      ? Math.round((completedInRange / totalBookingsInRange) * 100)
      : 0;

  res.json({
    success: true,
    data: {
      summary: {
        totalBookings: totalBookingsInRange,
        completedBookings: completedInRange,
        cancelledBookings: cancelledInRange,
        completionRate,
        totalVerifiedRevenue,
      },
      revenueByService,
      monthlyTrend,
      paymentSummary,
      topCustomers,
    },
  });
});
