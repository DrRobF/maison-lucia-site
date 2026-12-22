/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
      { source: '/arm-party/:path*', destination: '/celeste-et-maison/:path*', permanent: true },
    ];
  },
  async rewrites() {
    return [
      // Keep the original inventory API and its database tables intact.
      { source: '/api/celeste-et-maison/:action', destination: '/api/arm-party/:action' },
    ];
  },
};
module.exports = nextConfig;
