import path from 'path';
import { fileURLToPath } from 'url';
import type { NextConfig } from 'next';

const rootDir = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  outputFileTracingRoot: rootDir,
  outputFileTracingIncludes: {
    '/api/downloads/**': ['./uploads/demo/**/*'],
  },
};

export default nextConfig;
