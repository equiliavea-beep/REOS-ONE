import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/fr/dashboard", "/en/dashboard", "/dashboard", "/api/", "/fr/auth", "/en/auth", "/auth"],
      },
      {
        userAgent: "Googlebot",
        allow: "/",
        disallow: ["/fr/dashboard", "/dashboard", "/api/"],
      },
      {
        userAgent: "AdsBot-Google",
        allow: "/",
      },
    ],
    sitemap: "https://reosone.cloud/sitemap.xml",
    host: "https://reosone.cloud",
  };
}
