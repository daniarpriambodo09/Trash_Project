/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ['onnxruntime-node', 'sharp'],
  outputFileTracingIncludes: {
    '/api/classify': ['./models/**/*'],
    '/api/classify-batch': ['./models/**/*'],
    '/api/health': ['./models/**/*'],
  },
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
