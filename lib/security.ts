import { createHmac,timingSafeEqual,createHash } from "node:crypto";
import { cookies } from "next/headers";
import { hitRate,lookupUser } from "./store";
import type { User } from "./model";
const cookie="vision_session";
export class HttpError extends Error {constructor(public status:number,message:string){super(message)}}
export function same(a:string,b:string){
  const x=Buffer.from(a),y=Buffer.from(b);
  return x.length===y.length&&timingSafeEqual(x,y);
}
export const digest=(text:string)=>createHash("sha256").update(text).digest("hex");
function sign(payload:string){
  const secret=process.env.SESSION_SECRET;
  if(!secret||secret.length<32)throw new HttpError(503,"Configure SESSION_SECRET com pelo menos 32 caracteres.");
  return createHmac("sha256",secret).update(payload).digest("base64url");
}
export async function createSession(user:User){
  const payload=Buffer.from(JSON.stringify({id:user.id,version:user.version,until:Date.now()+604800000})).toString("base64url");
  (await cookies()).set(cookie,payload+"."+sign(payload),{
    httpOnly:true,sameSite:"lax",secure:!!process.env.VERCEL||!!process.env.APP_URL?.startsWith("https:"),path:"/",maxAge:604800
  });
}
export async function endSession(){(await cookies()).delete(cookie)}
export async function currentUser(){
  const value=(await cookies()).get(cookie)?.value;
  if(!value)return;
  const [payload,signature]=value.split(".");
  if(!payload||!signature||!process.env.SESSION_SECRET||!same(sign(payload),signature))return;
  try{
    const {id,version,until}=JSON.parse(Buffer.from(payload,"base64url").toString());
    if(until<Date.now()||typeof id!=="string"||!/^[0-9a-f-]{36}$/.test(id))return;
    const user=await lookupUser(id);
    if(user?.version===version)return user;
  }catch{return}
}
export async function requireUser(admin=false){
  const user=await currentUser();
  if(!user)throw new HttpError(401,"Entre na sua conta para continuar.");
  if(admin&&user.role!=="admin")throw new HttpError(403,"Acesso administrativo restrito.");
  return user;
}
export async function rate(key:string,max:number,period=600000){
  const ok=await hitRate(key,max,period);
  if(!ok)throw new HttpError(429,"Muitas tentativas. Tente novamente em alguns minutos.");
}
