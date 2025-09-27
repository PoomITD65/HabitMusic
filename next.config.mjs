/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',          // 🔹สั่งให้ build ออกเป็นไฟล์ static ไปที่โฟลเดอร์ out/
  images: { unoptimized: true },
  eslint: { ignoreDuringBuilds: true },
  typescript: { ignoreBuildErrors: true },
};

export default nextConfig;
