import { connectDB } from '../config/db.js';
import { User } from '../modules/users/user.model.js';
import { Service } from '../modules/services/service.model.js';
import { Testimonial } from '../modules/testimonials/testimonial.model.js';
import { Content } from '../modules/content/content.model.js';
import { DEFAULT_CONTENT } from '../modules/content/content.controller.js';
import { Customer } from '../modules/customers/customer.model.js';
import { Booking } from '../modules/bookings/booking.model.js';
import { Payment } from '../modules/payments/payment.model.js';

export async function seedDatabase({ force = false } = {}) {
  const userCount = await User.countDocuments();
  if (userCount > 0 && !force) {
    // Ensure brand migration from Cleanora -> Clarity Services for existing DBs
    const migrations = [
      { oldEmail: 'owner@cleanora.id', newEmail: 'owner@clarityservices.id' },
      { oldEmail: 'admin@cleanora.id', newEmail: 'admin@clarityservices.id' },
      { oldEmail: 'customer@cleanora.id', newEmail: 'customer@clarityservices.id' },
    ];
    for (const m of migrations) {
      const hasNew = await User.exists({ email: m.newEmail });
      if (!hasNew) {
        await User.updateOne({ email: m.oldEmail }, { $set: { email: m.newEmail } });
      }
    }
    await Content.updateOne(
      { key: 'landing', 'brand.name': 'Cleanora' },
      {
        $set: {
          'brand.name': 'Clarity Services',
          'brand.copyright': '© 2026 Clarity Services. Seluruh hak cipta dilindungi.',
          'about.badge': 'Tentang Clarity Services',
          'contact.email': 'halo@clarityservices.id',
          'paymentInstructions.accountHolder': 'PT Clarity Services Indonesia',
        },
      }
    );
    return { seeded: false, message: 'Database already contains data.' };
  }

  if (force) {
    await Promise.all([
      User.deleteMany({}),
      Service.deleteMany({}),
      Testimonial.deleteMany({}),
      Content.deleteMany({}),
      Customer.deleteMany({}),
      Booking.deleteMany({}),
      Payment.deleteMany({}),
    ]);
  }

  const [ownerHash, adminHash, customerHash] = await Promise.all([
    User.hashPassword('Owner123!'),
    User.hashPassword('Admin123!'),
    User.hashPassword('Customer123!'),
  ]);

  await User.insertMany([
    {
      name: 'Ammar (Owner)',
      email: 'owner@clarityservices.id',
      passwordHash: ownerHash,
      role: 'owner',
      isActive: true,
    },
    {
      name: 'Nadia (Admin)',
      email: 'admin@clarityservices.id',
      passwordHash: adminHash,
      role: 'admin',
      isActive: true,
    },
    {
      name: 'Raka Customer',
      email: 'customer@clarityservices.id',
      passwordHash: customerHash,
      role: 'customer',
      isActive: true,
    },
  ]);

  const services = await Service.insertMany([
    {
      name: 'Pembersihan Rumah',
      slug: 'pembersihan-rumah',
      shortDescription: 'Hunian bersih menyeluruh untuk kenyamanan keluarga Anda.',
      description:
        'Layanan pembersihan rumah lengkap mencakup ruang tamu, kamar tidur, dapur, dan kamar mandi menggunakan cairan ramah lingkungan.',
      category: 'residential',
      price: 250000,
      durationMinutes: 120,
      icon: 'home',
      accentColor: 'blue',
      features: ['Pembersihan Debu & Vakum', 'Pengepelan Lantai', 'Sanitasi Kamar Mandi', 'Pembersihan Dapur'],
      isActive: true,
      sortOrder: 1,
    },
    {
      name: 'Pembersihan Kantor',
      slug: 'pembersihan-kantor',
      shortDescription: 'Ruang kerja segar untuk produktivitas tim yang lebih optimal.',
      description:
        'Pembersihan area perkantoran secara berkala maupun sesuai permintaan untuk meja kerja, ruang rapat, pantry, dan area resepsionis.',
      category: 'commercial',
      price: 450000,
      durationMinutes: 180,
      icon: 'building',
      accentColor: 'sky',
      features: ['Pembersihan Meja Kerja', 'Sterilisasi Ruang Rapat', 'Perawatan Pantry & Toilet', 'Pengelolaan Sampah'],
      isActive: true,
      sortOrder: 2,
    },
    {
      name: 'Deep Cleaning',
      slug: 'deep-cleaning',
      shortDescription: 'Pembersihan intensif hingga ke sudut yang sulit dijangkau.',
      description:
        'Sanitasi mendalam dari atas ke bawah untuk mengangkat kerak, noda membandel, debu halus, serta sterilisasi permukaan.',
      category: 'specialized',
      price: 600000,
      durationMinutes: 240,
      icon: 'sparkles',
      accentColor: 'indigo',
      features: ['Pembersihan Nat & Keramik', 'Interior Peralatan Dapur', 'Disinfeksi Titik Sentuh', 'Detail Kaca & Kusen'],
      isActive: true,
      sortOrder: 3,
    },
    {
      name: 'Pasca-Renovasi',
      slug: 'pasca-renovasi',
      shortDescription: 'Bersih tuntas setelah pembangunan, siap langsung dihuni.',
      description:
        'Pembersihan intensif untuk menghilangkan debu semen, sisa cat, dan residu proyek pada bangunan baru atau selesai renovasi.',
      category: 'specialized',
      price: 1200000,
      durationMinutes: 360,
      icon: 'hard-hat',
      accentColor: 'amber',
      features: ['Ekstraksi Debu Halus', 'Pembersihan Sisa Cat & Lem', 'Pemolesan Kaca & Frame', 'Inspeksi Akhir Siap Huni'],
      isActive: true,
      sortOrder: 4,
    },
  ]);

  await Testimonial.insertMany([
    {
      clientName: 'Sarah Wijaya',
      clientRole: 'Pemilik Rumah',
      quote: 'Hasil kerja tim Clarity Services sangat memuaskan. Rumah kami terasa jauh lebih bersih, rapi, dan segar. Sangat direkomendasikan!',
      rating: 5,
      isPublished: true,
    },
    {
      clientName: 'Budi Santoso',
      clientRole: 'Manajer Operasional',
      quote: 'Tim datang tepat waktu, sopan, dan sangat teliti. Ruang kantor kami kini selalu tampak bersih dan nyaman untuk bekerja.',
      rating: 5,
      isPublished: true,
    },
    {
      clientName: 'Dewi Lestari',
      clientRole: 'Pemilik Usaha',
      quote: 'Pelayanan sangat profesional dan efisien. Proses pemesanannya mudah dan hasilnya konsisten memuaskan.',
      rating: 5,
      isPublished: true,
    },
  ]);

  await Content.create(DEFAULT_CONTENT);

  const sampleCustomer = await Customer.create({
    name: 'Sarah Wijaya',
    email: 'sarah.wijaya@example.com',
    phone: '081298765432',
    address: 'Jl. Kemang Raya No. 18, Jakarta Selatan',
    totalBookings: 2,
    totalSpent: 250000,
    lastBookingAt: new Date(),
  });

  const homeService = services[0];
  const deepService = services[2];

  const completedBooking = await Booking.create({
    bookingCode: 'CLN-261201-A1B2C3',
    customer: sampleCustomer._id,
    service: homeService._id,
    serviceSnapshot: {
      name: homeService.name,
      price: homeService.price,
      durationMinutes: homeService.durationMinutes,
    },
    customerSnapshot: {
      name: sampleCustomer.name,
      email: sampleCustomer.email,
      phone: sampleCustomer.phone,
    },
    scheduledDate: new Date(Date.now() - 86400000 * 2),
    timeSlot: '09:00 - 11:00',
    address: sampleCustomer.address,
    notes: 'Please focus on living room sofa and kitchen.',
    totalAmount: homeService.price,
    status: 'completed',
    paymentStatus: 'verified',
    statusHistory: [
      { status: 'pending', note: 'Booking created' },
      { status: 'confirmed', note: 'Payment verified' },
      { status: 'completed', note: 'Cleaning finished' },
    ],
  });

  await Payment.create({
    booking: completedBooking._id,
    bookingCode: completedBooking.bookingCode,
    amount: completedBooking.totalAmount,
    method: 'bank_transfer',
    senderBank: 'BCA',
    senderName: 'Sarah Wijaya',
    transferReference: 'TRX-998811',
    proofUrl: '/uploads/payments/sample-verified.png',
    status: 'verified',
    verifiedAt: new Date(),
  });

  await Booking.create({
    bookingCode: 'CLN-261203-D4E5F6',
    customer: sampleCustomer._id,
    service: deepService._id,
    serviceSnapshot: {
      name: deepService.name,
      price: deepService.price,
      durationMinutes: deepService.durationMinutes,
    },
    customerSnapshot: {
      name: sampleCustomer.name,
      email: sampleCustomer.email,
      phone: sampleCustomer.phone,
    },
    scheduledDate: new Date(Date.now() + 86400000 * 2),
    timeSlot: '13:00 - 17:00',
    address: sampleCustomer.address,
    notes: 'Second floor bedrooms deep clean.',
    totalAmount: deepService.price,
    status: 'pending',
    paymentStatus: 'unpaid',
    statusHistory: [{ status: 'pending', note: 'Booking created by customer' }],
  });

  return { seeded: true, message: 'Database seeded successfully.' };
}

// Run directly via `npm run seed`
const isDirectRun = process.argv[1]?.endsWith('seed.js');
if (isDirectRun) {
  connectDB()
    .then(() => seedDatabase({ force: true }))
    .then((res) => {
      console.log(res.message);
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}
