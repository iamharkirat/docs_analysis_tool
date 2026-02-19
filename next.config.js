/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: ['playwright', 'csv-parse', 'csv-stringify'],
  },
};

module.exports = nextConfig;
