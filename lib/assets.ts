import {randomUUID} from "node:crypto";
import {writeFile,readFile,mkdir} from "node:fs/promises";
import path from "node:path";
import {getStorage} from "firebase-admin/storage";
import {dataDir,firebase} from "./store";
import {HttpError} from "./security";
import {builtins} from "./model";
const dir=path.join(dataDir,"uploads");
const extensions:Record<string,string>={"video/mp4":"mp4","video/webm":"webm","application/pdf":"pdf","application/zip":"zip","application/x-zip-compressed":"zip","image/png":"png","image/jpeg":"jpg","image/webp":"webp","text/plain":"txt","text/markdown":"md","text/csv":"csv","application/json":"json","audio/wav":"wav","audio/x-wav":"wav","model/obj":"obj","application/octet-stream":"bin"};
export async function createUpload(size:number,type:string){
  if(!process.env.FIREBASE_SERVICE_ACCOUNT||!process.env.FIREBASE_STORAGE_BUCKET)throw new HttpError(503,"Configure o Cloud Storage para enviar arquivos maiores.");
  if(!Object.hasOwn(extensions,type)||size<1||size>750_000_000)throw new HttpError(400,"Envie um formato aceito de até 750 MB.");
  const key=randomUUID();
  const object=getStorage(firebase()).bucket().file("academy/"+key);
  const [policy]=await object.generateSignedPostPolicyV4({
    expires:Date.now()+900000,
    fields:{"Content-Type":type},
    conditions:[["eq","$Content-Type",type],["content-length-range",1,Math.min(size+65536,750065536)]]
  });
  return {...policy,source:"asset:"+key};
}
export async function saveAsset(file:File){
  if(file.size<1||file.size>3_500_000)throw new HttpError(400,"Envie um arquivo de até 3,5 MB ou informe o link do vídeo.");
  if(!Object.hasOwn(extensions,file.type))throw new HttpError(400,"Formato de arquivo inválido.");
  const key=randomUUID();
  const buffer=Buffer.from(await file.arrayBuffer());
  if(process.env.FIREBASE_SERVICE_ACCOUNT){
    await getStorage(firebase()).bucket().file("academy/"+key).save(buffer,{metadata:{contentType:file.type}});
  }else{
    await mkdir(dir,{recursive:true});
    await writeFile(path.join(dir,key),buffer);
    await writeFile(path.join(dir,key+".type"),file.type);
  }
  return "asset:"+key;
}
export async function serveAsset(source:string,download:boolean,range:string|null){
  if(download&&source.startsWith("builtin:")){
    const key=source.slice(8) as keyof typeof builtins;
    if(!Object.hasOwn(builtins,key))throw new HttpError(404,"Arquivo indisponível.");
    const item=builtins[key];
    const bytes=await readFile(path.join(process.cwd(),"resources",item.path));
    return new Response(new Uint8Array(bytes),{headers:{"Content-Type":item.type,"Content-Disposition":'attachment; filename="'+key+'"',"Cache-Control":"private, no-store"}});
  }
  if(!source.startsWith("asset:"))return Response.redirect(source,303);
  const key=source.slice(6);
  if(!/^[a-f0-9-]{36}$/.test(key))throw new HttpError(404,"Arquivo indisponível.");
  const saved=process.env.FIREBASE_SERVICE_ACCOUNT?getStorage(firebase()).bucket().file("academy/"+key):undefined;
  if(saved){
    const [meta]=await saved.getMetadata();
    const type=meta.contentType??"application/octet-stream";
    const disposition=download||!type.startsWith("video/")?'attachment; filename="vision-motion.'+(extensions[type]??"bin")+'"':"inline";
    const [url]=await saved.getSignedUrl({version:"v4",action:"read",expires:Date.now()+900000,responseDisposition:disposition,responseType:type});
    return new Response(null,{status:302,headers:{Location:url,"Cache-Control":"private, no-store"}});
  }
  const [bytes,type]=await Promise.all([readFile(path.join(dir,key)),readFile(path.join(dir,key+".type"),"utf8")]);
  const headers=new Headers({"Content-Type":type,"Cache-Control":"private, no-store","Accept-Ranges":"bytes"});
  if(download||!type.startsWith("video/")){
    const extension=extensions[type]??"bin";
    headers.set("Content-Disposition",'attachment; filename="vision-motion.'+extension+'"');
  }
  const parsed=range?.match(/^bytes=(\d*)-(\d*)$/);
  if(parsed){
    const start=parsed[1]?Number(parsed[1]):Math.max(0,bytes.length-Number(parsed[2]));
    const end=parsed[1]&&parsed[2]?Math.min(bytes.length-1,Number(parsed[2])):bytes.length-1;
    if(start>end)return new Response(null,{status:416,headers:{"Content-Range":"bytes */"+bytes.length}});
    headers.set("Content-Range","bytes "+start+"-"+end+"/"+bytes.length);
    headers.set("Content-Length",String(end-start+1));
    return new Response(new Uint8Array(bytes.subarray(start,end+1)),{headers,status:206});
  }
  headers.set("Content-Length",String(bytes.length));
  return new Response(new Uint8Array(bytes),{headers});
}
