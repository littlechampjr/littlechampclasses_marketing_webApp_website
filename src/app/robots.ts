import type { MetadataRoute } from "next";
import { site } from "@/lib/site-config";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/dashboard", "/my-programs", "/tests/", "/teach", "/live", "/report-card", "/fun-zone", "/class-videos"] },
    sitemap: `https://${site.domain}/sitemap.xml`,
  };
}
