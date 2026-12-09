import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@clippit/types', '@clippit/core', '@clippit/store', '@clippit/ui'],
};

export default nextConfig;
