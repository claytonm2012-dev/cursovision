import type {MetadataRoute} from "next";
export const dynamic="force-dynamic";
export default function sitemap():MetadataRoute.Sitemap{
  const base=process.env.APP_URL;
  return base?["/","/motion-design","/privacidade"].map(path=>({url:new URL(path,base).href})):[];
}
