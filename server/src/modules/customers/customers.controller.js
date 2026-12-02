import { Customer } from './customer.model.js';
import { Booking } from '../bookings/booking.model.js';
import { ApiError, asyncHandler } from '../../middleware/errorHandler.js';

export const listCustomers = asyncHandler(async (req, res) => {
  const { search } = req.query;
  const filter = {};

  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    filter.$or = [{ name: regex }, { email: regex }, { phone: regex }];
  }

  const customers = await Customer.find(filter).sort({ lastBookingAt: -1, createdAt: -1 });
  res.json({
    success: true,
    data: customers,
  });
});

export const getCustomerDetails = asyncHandler(async (req, res) => {
  const customer = await Customer.findById(req.params.id);
  if (!customer) {
    throw new ApiError(404, 'Customer not found.');
  }

  const bookings = await Booking.find({ customer: customer._id })
    .populate('service', 'name price category')
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    data: {
      customer,
      bookings,
    },
  });
});

export const updateCustomerNotes = asyncHandler(async (req, res) => {
  const customer = await Customer.findById(req.params.id);
  if (!customer) {
    throw new ApiError(404, 'Customer not found.');
  }

  const { name, phone, address, notes } = req.body;
  if (name !== undefined) customer.name = name;
  if (phone !== undefined) customer.phone = phone;
  if (address !== undefined) customer.address = address;
  if (notes !== undefined) customer.notes = notes;

  await customer.save();

  res.json({
    success: true,
    message: 'Customer updated successfully.',
    data: customer,
  });
});
