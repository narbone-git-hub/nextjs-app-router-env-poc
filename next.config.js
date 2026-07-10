/** @type {import('next').NextConfig} */
const nextConfig = {
  // Produces a minimal .next/standalone folder with only the files
  // needed to run the app, so the Docker runtime image doesn't need
  // full node_modules copied in.
  output: 'standalone',
};

module.exports = nextConfig;
