import { Content } from './content.model.js';
import { ApiError, asyncHandler } from '../../middleware/errorHandler.js';

export const DEFAULT_CONTENT = {
  key: 'landing',
  brand: {
    name: 'Clarity Services',
    tagline: 'Ruang Bersih. Hidup Lebih Sehat.',
    logoUrl: '',
    copyright: '© 2026 Clarity Services. Seluruh hak cipta dilindungi.',
  },
  hero: {
    badge: 'Layanan Kebersihan Profesional',
    titlePrefix: 'Ruang Lebih Bersih untuk',
    titleHighlight: 'Hidup Lebih Sehat',
    subtitle:
      'Layanan kebersihan tepercaya, profesional, dan terjangkau untuk hunian maupun kantor Anda.',
    primaryCtaText: 'Pesan Sekarang',
    secondaryCtaText: 'Pelajari Lebih Lanjut',
    trustedText: 'Dipercaya oleh 10.000+ pelanggan setia',
  },
  highlights: [
    {
      title: 'Terpercaya & Terasuransi',
      subtitle: 'Keamanan Anda prioritas kami',
      icon: 'shield',
    },
    {
      title: 'Cepat & Fleksibel',
      subtitle: 'Pesan dalam hitungan menit',
      icon: 'zap',
    },
    {
      title: 'Produk Ramah Lingkungan',
      subtitle: 'Aman bagi keluarga Anda',
      icon: 'leaf',
    },
    {
      title: 'Dukungan 24/7',
      subtitle: 'Kami siap membantu Anda',
      icon: 'headphones',
    },
  ],
  about: {
    badge: 'Tentang Clarity Services',
    title: 'Lebih dari Sekadar Layanan Kebersihan',
    description:
      'Berpengalaman sejak tahun 2010, kami berkomitmen menghadirkan layanan kebersihan terbaik melalui tenaga kerja terlatih, peralatan modern, serta dedikasi penuh untuk menciptakan lingkungan yang lebih bersih dan sehat.',
    statValue: '10K+',
    statLabel: 'Pelanggan Puas',
    ctaText: 'Tentang Kami',
    pillars: [
      {
        title: 'Tim Profesional',
        subtitle: 'Staf terlatih & berpengalaman',
        icon: 'users',
      },
      {
        title: 'Peralatan Modern',
        subtitle: 'Teknologi pembersihan terkini',
        icon: 'sparkles',
      },
      {
        title: '100% Kepuasan',
        subtitle: 'Jaminan kualitas layanan',
        icon: 'check-circle',
      },
    ],
  },
  servicesSection: {
    badge: 'Layanan Kami',
    title: 'Solusi Kebersihan Menyeluruh',
    subtitle: 'Dari hunian pribadi hingga ruang perkantoran, kami siap melayani Anda.',
  },
  testimonialsSection: {
    badge: 'Testimoni',
    title: 'Kata Pelanggan Kami',
  },
  ctaBanner: {
    title: 'Siap Memiliki Ruang yang Lebih Bersih & Sehat?',
    subtitle: 'Jadwalkan layanan kebersihan Anda hari ini dan rasakan perbedaannya.',
    buttonText: 'Pesan Sekarang',
  },
  contact: {
    email: 'halo@clarityservices.id',
    phone: '+62 812-3456-7890',
    whatsappUrl: 'https://wa.me/6281234567890',
    address: 'Jl. Jenderal Sudirman Kav. 45, Jakarta Selatan',
    operatingHours: 'Senin - Minggu, 07.00 - 21.00 WIB',
  },
  paymentInstructions: {
    bankName: 'Bank BCA',
    accountNumber: '8820-4419-2011',
    accountHolder: 'PT Clarity Services Indonesia',
    qrisNote: 'Silakan transfer sesuai nominal tagihan dan unggah bukti pembayaran untuk verifikasi.',
  },
  images: {
    heroImageUrl: '/images/hero-cleaner.jpg',
    aboutMainImageUrl: '/images/about-livingroom.jpg',
    aboutInsetImageUrl: '/images/about-supplies.jpg',
  },
};

export async function ensureLandingContent() {
  let content = await Content.findOne({ key: 'landing' });
  if (!content) {
    content = await Content.create(DEFAULT_CONTENT);
  }
  return content;
}

export const getPublicContent = asyncHandler(async (_req, res) => {
  const content = await ensureLandingContent();
  res.json({
    success: true,
    data: content,
  });
});

export const updateContent = asyncHandler(async (req, res) => {
  const content = await ensureLandingContent();
  const editableSections = [
    'brand',
    'hero',
    'highlights',
    'about',
    'servicesSection',
    'testimonialsSection',
    'ctaBanner',
    'contact',
    'paymentInstructions',
    'images',
  ];

  for (const section of editableSections) {
    if (req.body[section] !== undefined) {
      content[section] = req.body[section];
    }
  }
  content.updatedBy = req.user._id;
  await content.save();

  res.json({
    success: true,
    message: 'Konten website berhasil diperbarui.',
    data: content,
  });
});

export const uploadContentImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'File gambar wajib diunggah.');
  }

  const imageUrl = `/uploads/content/${req.file.filename}`;
  res.status(201).json({
    success: true,
    message: 'Gambar berhasil diunggah.',
    data: { url: imageUrl },
  });
});
