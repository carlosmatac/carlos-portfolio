import type { NextConfig } from "next";

const staticBuild = process.env.SITES_EXPORT === "1";

const nextConfig: NextConfig = {
  // Keep the regular Next.js deployment; Sites can also receive a static build.
  output: staticBuild ? "export" : undefined,
  // The films with sound are published once, in algoreto.com. WebGL can only read them if they come from this same address.
  ...(staticBuild ? {} : {
    rewrites: async () => [{ source: "/films/:path*", destination: "https://www.algoreto.com/portfolio/:path*" }],
    // The old page of Aksum: the project now opens on the home page.
    redirects: async () => [{ source: "/work/aksum", destination: "/#aksum", permanent: false }],
  }),
};

export default nextConfig;
