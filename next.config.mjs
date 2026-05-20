/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    const baseUrl =
      process.env.NEXT_PUBLIC_API_BASE || "http://18.61.65.71:5454";
    return [
      {
        source: "/api/backend/:path*",
        destination: `${baseUrl}/:path*`,
      },
    ];
  },
};

export default nextConfig;
