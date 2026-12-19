import type { NextConfig } from "next";
import { basePath } from "./src/lib/urls";
const config: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath,
  images: { unoptimized: true },
  experimental: { cpus: 2 },
};
export default config;
