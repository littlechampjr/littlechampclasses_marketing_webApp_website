import type { MetadataRoute } from "next";
import { mainNav, site } from "@/lib/site-config";

export default function sitemap(): MetadataRoute.Sitemap {
  // The menu also holds a phone link.
  const pages = mainNav.map((n) => n.href).filter((href) => href.startsWith("/"));
  const paths = ["/", ...pages, "/tests", "/contact", "/feedback", "/policies/terms", "/policies/privacy", "/policies/refund", "/delete-account"];
  return paths.map((path) => ({ url: `https://${site.domain}${path}` }));
}
