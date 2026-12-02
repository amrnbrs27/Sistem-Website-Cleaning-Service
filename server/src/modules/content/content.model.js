import mongoose from 'mongoose';

const contentSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: 'landing',
      unique: true,
    },
    brand: {
      name: { type: String, default: 'Clarity Services' },
      tagline: { type: String, default: 'Ruang Bersih. Hidup Lebih Sehat.' },
      logoUrl: { type: String, default: '' },
      copyright: { type: String, default: '© 2026 Clarity Services. Seluruh hak cipta dilindungi.' },
    },
    hero: {
      badge: { type: String, default: 'Professional Cleaning Service' },
      titlePrefix: { type: String, default: 'A Cleaner Space for a' },
      titleHighlight: { type: String, default: 'Healthier Life' },
      subtitle: {
        type: String,
        default: 'Reliable, professional, and affordable cleaning services for your home and office.',
      },
      primaryCtaText: { type: String, default: 'Book Now' },
      secondaryCtaText: { type: String, default: 'Learn More' },
      trustedText: { type: String, default: 'Trusted by 10K+ happy customers' },
    },
    highlights: [
      {
        title: { type: String, required: true },
        subtitle: { type: String, required: true },
        icon: { type: String, default: 'shield' },
      },
    ],
    about: {
      badge: { type: String, default: 'Tentang Clarity Services' },
      title: { type: String, default: 'More Than Just A Cleaning Service' },
      description: {
        type: String,
        default:
          'We are committed to providing the best cleaning services with professional staff, modern equipment, and a dedication to a cleaner, healthier environment.',
      },
      statValue: { type: String, default: '5M+' },
      statLabel: { type: String, default: 'Happy Clients' },
      ctaText: { type: String, default: 'Our Story' },
      pillars: [
        {
          title: { type: String, required: true },
          subtitle: { type: String, required: true },
          icon: { type: String, default: 'users' },
        },
      ],
    },
    servicesSection: {
      badge: { type: String, default: 'Our Services' },
      title: { type: String, default: 'Comprehensive Cleaning Solutions' },
      subtitle: { type: String, default: "From homes to offices, we've got you covered." },
    },
    testimonialsSection: {
      badge: { type: String, default: 'Testimonials' },
      title: { type: String, default: 'What Our Clients Say' },
    },
    ctaBanner: {
      title: { type: String, default: 'Ready for a Cleaner, Healthier Space?' },
      subtitle: {
        type: String,
        default: 'Book your cleaning service today and experience the difference.',
      },
      buttonText: { type: String, default: 'Book Now' },
    },
    contact: {
      email: { type: String, default: 'halo@clarityservices.id' },
      phone: { type: String, default: '+62 812-3456-7890' },
      whatsappUrl: { type: String, default: 'https://wa.me/6281234567890' },
      address: { type: String, default: 'Jl. Sudirman Kav. 45, Jakarta Selatan' },
      operatingHours: { type: String, default: 'Mon - Sun, 07:00 - 21:00 WIB' },
    },
    paymentInstructions: {
      bankName: { type: String, default: 'Bank BCA' },
      accountNumber: { type: String, default: '8820-4419-2011' },
      accountHolder: { type: String, default: 'PT Clarity Services Indonesia' },
      qrisNote: { type: String, default: 'Transfer exact total amount and upload your receipt.' },
    },
    images: {
      heroImageUrl: { type: String, default: '/images/hero-cleaner.jpg' },
      aboutMainImageUrl: { type: String, default: '/images/about-livingroom.jpg' },
      aboutInsetImageUrl: { type: String, default: '/images/about-supplies.jpg' },
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: true }
);

export const Content = mongoose.model('Content', contentSchema);
