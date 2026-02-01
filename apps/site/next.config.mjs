/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "cdn.sanity.io" },
      { protocol: "https", hostname: "dummyimage.com" },
      { protocol: "https", hostname: "vz-*.b-cdn.net" },
      { protocol: "https", hostname: "*.b-cdn.net" },
    ],
  },
};
export default nextConfig;
