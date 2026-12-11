import type { NextConfig } from "next";

const isGitHubPages = process.env.GITHUB_PAGES === "true";

const nextConfig: NextConfig = {
  env: { NEXT_PUBLIC_BASE_PATH: isGitHubPages ? "/mazaq-malki" : "" },
  ...(isGitHubPages
    ? {
        output: "export" as const,
        basePath: "/mazaq-malki",
        trailingSlash: true,
        images: { unoptimized: true },
      }
    : {
        images: { formats: ["image/avif", "image/webp" as const] },
      }),
};

export default nextConfig;
