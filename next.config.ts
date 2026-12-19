import type { NextConfig } from "next";

const config: NextConfig = {
  devIndicators: false,
  outputFileTracingIncludes: { "/api/tryon": ["./public/images/*.webp"] },
  images: {
    deviceSizes: [360, 480, 640, 768, 960, 1200, 1440, 1920],
    qualities: [75, 85],
  },
};

export default config;
