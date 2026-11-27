import type {MetadataRoute} from "next";
export const dynamic="force-dynamic";
export default function sitemap():MetadataRoute.Sitemap{
  const base=process.env.APP_URL;
  return base?[{url:new URL("/",base).href},{url:new URL("/privacidade",base).href}]:[];
}
