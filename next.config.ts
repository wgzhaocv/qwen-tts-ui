import type { NextConfig } from "next";

const TTS_API_URL = process.env.TTS_API_URL || "http://localhost:8002";

const nextConfig: NextConfig = {
  output: "standalone",
  async rewrites() {
    return [
      {
        source: "/api/tts/:path*",
        destination: `${TTS_API_URL}/:path*`,
      },
    ];
  },
};

export default nextConfig;
