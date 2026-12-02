import { Testimonial } from './testimonial.model.js';
import { ApiError, asyncHandler } from '../../middleware/errorHandler.js';

export const listPublicTestimonials = asyncHandler(async (_req, res) => {
  const testimonials = await Testimonial.find({ isPublished: true }).sort({ createdAt: -1 });
  res.json({
    success: true,
    data: testimonials,
  });
});

export const listAllTestimonials = asyncHandler(async (_req, res) => {
  const testimonials = await Testimonial.find().sort({ createdAt: -1 });
  res.json({
    success: true,
    data: testimonials,
  });
});

export const createTestimonial = asyncHandler(async (req, res) => {
  const { clientName, clientRole, quote, rating, isPublished } = req.body;

  if (!clientName || !clientRole || !quote) {
    throw new ApiError(400, 'Client name, role, and quote are required.');
  }

  const testimonial = await Testimonial.create({
    clientName: clientName.trim(),
    clientRole: clientRole.trim(),
    quote: quote.trim(),
    rating: rating ? Number(rating) : 5,
    isPublished: typeof isPublished === 'boolean' ? isPublished : true,
  });

  res.status(201).json({
    success: true,
    message: 'Testimonial created successfully.',
    data: testimonial,
  });
});

export const updateTestimonial = asyncHandler(async (req, res) => {
  const testimonial = await Testimonial.findById(req.params.id);
  if (!testimonial) {
    throw new ApiError(404, 'Testimonial not found.');
  }

  const fields = ['clientName', 'clientRole', 'quote', 'rating', 'isPublished'];
  for (const field of fields) {
    if (req.body[field] !== undefined) {
      testimonial[field] = req.body[field];
    }
  }

  await testimonial.save();

  res.json({
    success: true,
    message: 'Testimonial updated successfully.',
    data: testimonial,
  });
});

export const deleteTestimonial = asyncHandler(async (req, res) => {
  const deleted = await Testimonial.findByIdAndDelete(req.params.id);
  if (!deleted) {
    throw new ApiError(404, 'Testimonial not found.');
  }

  res.json({
    success: true,
    message: 'Testimonial deleted successfully.',
  });
});
