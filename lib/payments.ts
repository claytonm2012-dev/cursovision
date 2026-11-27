import {createHmac,timingSafeEqual} from "node:crypto";
export function validSignature(id:string,requestId:string,header:string,secret:string){
  const fields=Object.fromEntries(header.split(",").map(chunk=>chunk.trim().split("=")));
  if(!secret||!id||!requestId||!/^\d+$/.test(fields.ts??"")||!/^[a-f\d]{64}$/i.test(fields.v1??""))return false;
  const manifest="id:"+id.toLowerCase()+";request-id:"+requestId+";ts:"+fields.ts+";";
  const expected=createHmac("sha256",secret).update(manifest).digest();
  return timingSafeEqual(expected,Buffer.from(fields.v1,"hex"));
}
export function eligibleStatus(status:string,refunded:number){
  if(status==="approved"&&refunded>0)return "partially_refunded";
  return status;
}
