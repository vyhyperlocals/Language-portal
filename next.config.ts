import type { NextConfig } from "next";

// Send www.<domain> to the main domain, so there is one address per page for visitors, search engines and sign-in cookies.
const siteHost = (() => {
  try {
    return new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "").hostname;
  } catch {
    return "";
  }
})();
const canHost = siteHost && siteHost !== "localhost" && !siteHost.startsWith("www.") && siteHost.includes(".");

const nextConfig: NextConfig = {
  async redirects() {
    if (!canHost) return [];
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: `www.${siteHost}` }],
        destination: `https://${siteHost}/:path*`,
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
