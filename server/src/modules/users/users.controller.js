import { User } from './user.model.js';
import { ApiError, asyncHandler } from '../../middleware/errorHandler.js';

export const listStaffUsers = asyncHandler(async (req, res) => {
  const { role, status, search } = req.query;
  const filter = { role: { $in: ['owner', 'admin', 'staff'] } };

  if (role && ['owner', 'admin', 'staff'].includes(role)) {
    filter.role = role;
  }
  if (status === 'active') filter.isActive = true;
  if (status === 'inactive') filter.isActive = false;
  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    filter.$or = [{ name: regex }, { email: regex }];
  }

  const users = await User.find(filter)
    .select('-passwordHash')
    .sort({ role: -1, createdAt: -1 });

  res.json({
    success: true,
    data: users,
  });
});

export const createAdminUser = asyncHandler(async (req, res) => {
  const { name, email, password, role = 'admin' } = req.body;

  if (!name || !email || !password) {
    throw new ApiError(400, 'Nama, email, dan kata sandi wajib diisi.');
  }

  if (!['admin', 'staff'].includes(role)) {
    throw new ApiError(400, 'Peran staf hanya boleh admin atau staff.');
  }

  if (password.length < 6) {
    throw new ApiError(400, 'Kata sandi minimal 6 karakter.');
  }

  const normalizedEmail = email.toLowerCase().trim();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    throw new ApiError(409, 'Email sudah terdaftar di sistem.');
  }

  const passwordHash = await User.hashPassword(password);
  const newUser = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    passwordHash,
    role,
    isActive: true,
  });

  res.status(201).json({
    success: true,
    message: 'Akun staf berhasil dibuat.',
    data: {
      _id: newUser._id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      isActive: newUser.isActive,
      createdAt: newUser.createdAt,
    },
  });
});

export const updateStaffUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { name, role, isActive, password } = req.body;

  const targetUser = await User.findById(id);
  if (!targetUser) {
    throw new ApiError(404, 'Pengguna tidak ditemukan.');
  }

  if (targetUser._id.toString() === req.user._id.toString()) {
    throw new ApiError(400, 'Anda tidak dapat mengubah status akun Owner Anda sendiri di sini.');
  }

  if (targetUser.role === 'owner') {
    throw new ApiError(403, 'Akun Owner dilindungi dan tidak dapat diubah.');
  }

  if (typeof name === 'string' && name.trim()) {
    targetUser.name = name.trim();
  }
  if (role && ['admin', 'staff'].includes(role)) {
    targetUser.role = role;
  }
  if (typeof isActive === 'boolean') {
    targetUser.isActive = isActive;
  }
  if (password && password.length >= 6) {
    targetUser.passwordHash = await User.hashPassword(password);
  }

  await targetUser.save();

  res.json({
    success: true,
    message: 'Data akun staf berhasil diperbarui.',
    data: {
      _id: targetUser._id,
      name: targetUser.name,
      email: targetUser.email,
      role: targetUser.role,
      isActive: targetUser.isActive,
      createdAt: targetUser.createdAt,
    },
  });
});

export const updateAdminStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { isActive, name } = req.body;

  const targetUser = await User.findById(id).select('-passwordHash');
  if (!targetUser) {
    throw new ApiError(404, 'Pengguna tidak ditemukan.');
  }

  if (targetUser._id.toString() === req.user._id.toString()) {
    throw new ApiError(400, 'Anda tidak dapat menonaktifkan akun Anda sendiri.');
  }

  if (targetUser.role === 'owner') {
    throw new ApiError(403, 'Akun Owner tidak dapat dinonaktifkan.');
  }

  if (typeof isActive === 'boolean') {
    targetUser.isActive = isActive;
  }
  if (typeof name === 'string' && name.trim()) {
    targetUser.name = name.trim();
  }

  await targetUser.save();

  res.json({
    success: true,
    message: `Akun staf berhasil ${targetUser.isActive ? 'diaktifkan' : 'dinonaktifkan'}.`,
    data: targetUser,
  });
});

export const deleteStaffUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const targetUser = await User.findById(id);

  if (!targetUser) {
    throw new ApiError(404, 'Pengguna tidak ditemukan.');
  }
  if (targetUser.role === 'owner') {
    throw new ApiError(403, 'Akun Owner tidak dapat dihapus.');
  }

  await User.findByIdAndDelete(id);

  res.json({
    success: true,
    message: 'Akun staf berhasil dihapus.',
  });
});
