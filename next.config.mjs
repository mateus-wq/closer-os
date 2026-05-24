/** @type {import('next').NextConfig} */
const nextConfig = {
  // build standalone pro Docker (deploy via NOAAI Center)
  output: "standalone",
  reactStrictMode: true,
  experimental: {
    serverActions: {
      bodySizeLimit: '10mb'
    }
  },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**.supabase.co' }
    ]
  }
};

export default nextConfig;
