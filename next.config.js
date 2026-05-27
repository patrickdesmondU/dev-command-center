/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',

  // Required for Chrome extension: all pages must be static HTML files
  trailingSlash: true,

  // Disable Next.js image optimisation — not available in static export
  images: {
    unoptimized: true,
  },

  // Required for Chrome extension:
  // Extension pages are served from file://, so asset paths must be relative
  assetPrefix: './',
}

module.exports = nextConfig