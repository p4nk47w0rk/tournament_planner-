import createNextIntlPlugin from "next-intl/plugin";
import fs from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const withNextIntl = createNextIntlPlugin();

// Build-time metadata
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const pkg = JSON.parse(
  fs.readFileSync(join(__dirname, "package.json"), "utf8")
);
const version = pkg.version;
const commitSha = process.env.VERCEL_GIT_COMMIT_SHA ?? "local";
const buildTime = new Date().toISOString();

/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  reactCompiler: false,
  env: {
    NEXT_PUBLIC_APP_VERSION: version,
    NEXT_PUBLIC_COMMIT_SHA: commitSha,
    NEXT_PUBLIC_BUILD_TIME: buildTime,
  },
};

export default withNextIntl(nextConfig);
