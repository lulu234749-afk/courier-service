import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin();

/** @type {import('next').NextConfig} */
const nextConfig = {
  // ✅ Set standalone output for Vercel deployment
  output: 'standalone',
  
  // ✅ Enable typed routes for better type safety
  typedRoutes: true,

  // ❌ Ensure type/lint errors are caught during build
  typescript: {
    ignoreBuildErrors: false,
  },
  eslint: {
    ignoreDuringBuilds: false,
  },

  // ✅ Image optimization settings
  images: {
    domains: [
      'localhost',
      'your-production-domain.com',
      'images.unsplash.com',
      'avatars.githubusercontent.com',
      'your-cdn-domain.com'
    ],
    formats: ['image/webp', 'image/avif'],
    minimumCacheTTL: 60 * 60 * 24, // 24 hours
    unoptimized: false,
  },

  // ✅ React best practices
  reactStrictMode: true,

  // ✅ Server actions configuration
  experimental: {
    serverActions: {
      bodySizeLimit: '2mb',
    },
  },

  // ✅ Security headers
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: securityHeaders,
      },
    ];
  },

  // ✅ Optional rewrites
  async rewrites() {
    return [
      // Example: Uncomment if needed
      // {
      //   source: '/api/external/:path*',
      //   destination: 'https://external-api.com/:path*',
      // },
    ];
  },

  // ✅ Performance settings
  compress: true,
  trailingSlash: false,
};

// ✅ Security headers configuration
const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-XSS-Protection', value: '1; mode=block' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'geolocation=(), microphone=(), camera=()' },
];

export default withNextIntl(nextConfig);