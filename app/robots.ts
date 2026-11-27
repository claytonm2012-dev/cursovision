import type {MetadataRoute} from "next";
export const dynamic="force-dynamic";
export default function robots():MetadataRoute.Robots{
  return {rules:{userAgent:"*",allow:"/",disallow:["/admin","/aluno","/conta","/api","/checkout"]},sitemap:process.env.APP_URL?new URL("/sitemap.xml",process.env.APP_URL).href:undefined};
}
