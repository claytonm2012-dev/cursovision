import type { NextConfig } from "next";
const config: NextConfig = {
  poweredByHeader:false,
  devIndicators:false,
  allowedDevOrigins:["192.168.15.106"],
  outputFileTracingIncludes:{"/api/*":["./resources/downloads/*.zip","./resources/prompts.md","./resources/calendario.csv"]},
  async headers() {
    return [{source:"/:path*",headers:[
      {key:"X-Content-Type-Options",value:"nosniff"},
      {key:"X-Frame-Options",value:"DENY"},
      {key:"Referrer-Policy",value:"strict-origin-when-cross-origin"},
      {key:"Permissions-Policy",value:"camera=(), microphone=(), geolocation=()"}
    ]}];
  }
};
export default config;
