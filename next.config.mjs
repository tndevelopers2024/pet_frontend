/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'api.dicebear.com' },
      { protocol: 'http',  hostname: 'localhost' },
    ],
  },
  async rewrites() {
    const backend = process.env.BACKEND_URL || 'https://lighthearted-granita-06aa37.netlify.app';
    return [
      { source: '/api/:path*', destination: `${backend}/api/:path*` },
      { source: '/uploads/:path*', destination: `${backend}/uploads/:path*` },
    ];
  },
};

export default nextConfig;
