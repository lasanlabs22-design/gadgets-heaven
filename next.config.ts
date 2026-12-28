import type { NextConfig } from "next";

const config: NextConfig = {
  images: { qualities: [75, 92] }, // 92 keeps the soft photo backgrounds free of banding
};
export default config;
