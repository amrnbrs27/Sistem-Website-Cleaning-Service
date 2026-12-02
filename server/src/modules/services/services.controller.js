import { Service } from './service.model.js';
import { ApiError, asyncHandler } from '../../middleware/errorHandler.js';

export const listPublicServices = asyncHandler(async (_req, res) => {
  const services = await Service.find({ isActive: true }).sort({ sortOrder: 1, createdAt: 1 });
  res.json({
    success: true,
    data: services,
  });
});

export const listAllServices = asyncHandler(async (_req, res) => {
  const services = await Service.find().sort({ sortOrder: 1, createdAt: -1 });
  res.json({
    success: true,
    data: services,
  });
});

export const createService = asyncHandler(async (req, res) => {
  const {
    name,
    shortDescription,
    description,
    category,
    price,
    durationMinutes,
    icon,
    accentColor,
    features,
    isActive,
    sortOrder,
  } = req.body;

  if (!name || !shortDescription || price === undefined) {
    throw new ApiError(400, 'Name, short description, and price are required.');
  }

  const service = await Service.create({
    name,
    shortDescription,
    description,
    category,
    price: Number(price),
    durationMinutes: durationMinutes ? Number(durationMinutes) : 120,
    icon,
    accentColor,
    features: Array.isArray(features) ? features : [],
    isActive: typeof isActive === 'boolean' ? isActive : true,
    sortOrder: sortOrder ? Number(sortOrder) : 0,
  });

  res.status(201).json({
    success: true,
    message: 'Service created successfully.',
    data: service,
  });
});

export const updateService = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const service = await Service.findById(id);
  if (!service) {
    throw new ApiError(404, 'Service not found.');
  }

  const allowedFields = [
    'name',
    'shortDescription',
    'description',
    'category',
    'price',
    'durationMinutes',
    'icon',
    'accentColor',
    'features',
    'isActive',
    'sortOrder',
  ];

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      service[field] = req.body[field];
    }
  }

  await service.save();

  res.json({
    success: true,
    message: 'Service updated successfully.',
    data: service,
  });
});

export const deleteService = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const service = await Service.findByIdAndDelete(id);
  if (!service) {
    throw new ApiError(404, 'Service not found.');
  }

  res.json({
    success: true,
    message: 'Service deleted successfully.',
  });
});
