import type { NextConfig } from "next";

/**
 * Next.js Configuration
 * 
 * Security headers configuration for production:
 * - Strict-Transport-Security: Enforce HTTPS connections
 * - X-Frame-Options: Prevent clickjacking attacks
 * - X-Content-Type-Options: Prevent MIME type sniffing
 * - Referrer-Policy: Control referrer information
 * - Permissions-Policy: Control browser features
 * 
 * Requirements: 14.3 - Transmit all data over HTTPS connections
 */
const nextConfig: NextConfig = {
  // Image optimization configuration
  images: {
    formats: ['image/avif', 'image/webp'], // Use modern image formats
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840], // Responsive image sizes
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384], // Icon sizes
    minimumCacheTTL: 60 * 60 * 24 * 365, // Cache images for 1 year
  },

  // Security headers for production
  async headers() {
    return [
      {
        // Apply security headers to all routes
        source: '/:path*',
        headers: [
          {
            // Enforce HTTPS for 1 year (31536000 seconds)
            // includeSubDomains: Apply to all subdomains
            // preload: Allow inclusion in browser HSTS preload lists
            key: 'Strict-Transport-Security',
            value: 'max-age=31536000; includeSubDomains; preload',
          },
          {
            // Prevent the site from being embedded in iframes (clickjacking protection)
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            // Prevent browsers from MIME-sniffing content types
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            // Control how much referrer information is sent
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            // Control which browser features can be used
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
          {
            // Content Security Policy - helps prevent XSS attacks
            // Note: This is a basic CSP. Adjust based on your needs.
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-eval' 'unsafe-inline'", // Next.js requires unsafe-eval and unsafe-inline
              "style-src 'self' 'unsafe-inline'", // Tailwind requires unsafe-inline
              "img-src 'self' data: https:",
              "font-src 'self' data:",
              "connect-src 'self' https://accounts.google.com https://*.supabase.co",
              "frame-src 'self' https://accounts.google.com",
            ].join('; '),
          },
        ],
      },
    ];
  },
};

export default nextConfig;
