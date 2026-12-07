import {randomBytes,randomUUID} from "node:crypto";
import {hash,compare} from "bcryptjs";
import {z} from "zod";
import {available,visibleMaterials,type User} from "../../../lib/model";
import {hasAccess,readDB,writeDB} from "../../../lib/store";
import {createSession,endSession,requireUser,rate,HttpError,digest,same} from "../../../lib/security";
import {courseSchema,productionSchema,siteSchema,couponSchema,email,password,name,id} from "../../../lib/validation";
import {museId} from "../../../lib/muse/catalog";
import {startCheckout,webhook} from "../../../lib/commerce";
import {createUpload,saveAsset,serveAsset} from "../../../lib/assets";
import {mailReady,sendMail} from "../../../lib/mail";

type Context={params:Promise<{action:string}>};
function requestOrigin(request:Request){
  const origin=request.headers.get("origin");
  const expected=new URL(process.env.APP_URL||request.url).origin;
  if(origin!==expected)throw new HttpError(403,"Origem inválida.");
}
const credentials=z.object({email,password});
const ok=()=>({ok:true});
const audit=(actor:string,action:string,subject:string)=>({id:randomUUID(),actor,action,subject,created:new Date().toISOString()});
function errorResponse(error:unknown){
  if(error instanceof HttpError)return Response.json({error:error.message},{status:error.status});
  if(error instanceof z.ZodError)return Response.json({error:error.issues[0]?.message??"Dados inválidos."},{status:400});
  if(error instanceof SyntaxError)return Response.json({error:"Dados inválidos."},{status:400});
  console.error("Academy:",error instanceof Error?error.name:"unknown");
  return Response.json({error:"Serviço indisponível. Tente novamente."},{status:500});
}
async function auth(action:string,body:unknown,request:Request){
  const ip=request.headers.get("x-real-ip")||request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim()||"local";
  await rate("auth:"+digest(ip),50);
  if(action==="logout"){await endSession();return ok()}
  if(action==="recover"){
    const {email:address}=z.object({email}).parse(body);
    await rate("recover:"+digest(address),3);
    if(!mailReady())throw new HttpError(503,"Recuperação de senha em configuração.");
    const user=(await readDB()).users.find(u=>u.email===address);
    if(user){
      const token=randomBytes(32).toString("hex");
      await writeDB(db=>{
        db.resets=db.resets.filter(r=>r.until>Date.now()&&r.userId!==user.id);
        db.resets.push({hash:digest(token),userId:user.id,until:Date.now()+1800000});
      });
      const link=new URL("/conta",process.env.APP_URL);
      link.searchParams.set("reset",token);
      try{
        await sendMail(user.email,"Redefina sua senha | Vision Code Academy","Link válido por 30 minutos: "+link);
      }catch{console.error("Academy: falha no envio da recuperação.")}
    }
    return ok();
  }
  if(action==="reset"){
    const data=z.object({token:z.string().regex(/^[a-f0-9]{64}$/),password}).parse(body);
    const next=await hash(data.password,12);
    await writeDB(db=>{
      const token=db.resets.find(r=>r.hash===digest(data.token)&&r.until>Date.now());
      const user=token&&db.users.find(u=>u.id===token.userId);
      if(!user)throw new HttpError(400,"Link inválido ou expirado.");
      user.password=next;
      user.version++;
      db.resets=db.resets.filter(r=>r.userId!==user.id);
    });
    return ok();
  }
  const data=credentials.parse(body);
  await rate("login:"+digest(data.email),8);
  if(action==="login"){
    const user=(await readDB()).users.find(u=>u.email===data.email);
    if(!user||!await compare(data.password,user.password))throw new HttpError(401,"E-mail ou senha inválidos.");
    await createSession(user);
    return {role:user.role};
  }
  const profile=z.object({name,setup:z.string().max(200).optional()}).parse(body);
  const setup=process.env.ADMIN_SETUP_TOKEN;
  const admin=!!(setup&&setup.length>=24&&profile.setup&&same(profile.setup,setup));
  if(profile.setup&&!admin)throw new HttpError(403,"Código de configuração inválido.");
  const user:User={id:randomUUID(),email:data.email,name:profile.name,password:await hash(data.password,12),role:admin?"admin":"student",version:0};
  await writeDB(db=>{
    if(db.users.some(u=>u.email===user.email))throw new HttpError(409,"Já existe uma conta com esse e-mail.");
    if(admin&&db.users.some(u=>u.role==="admin"))throw new HttpError(409,"A administração já foi configurada.");
    db.users.push(user);
  });
  await createSession(user);
  return {role:user.role};
}
export async function POST(request:Request,ctx:Context){
  const {action}=await ctx.params;
  try{
    if(action==="webhook")return Response.json(await webhook(request));
    requestOrigin(request);
    if(Number(request.headers.get("content-length"))>4_200_000)throw new HttpError(413,"Arquivo grande demais.");
    if(action==="upload"){
      const user=await requireUser(true);
      await rate("upload:"+user.id,30);
      const file=(await request.formData()).get("file");
      if(!(file instanceof File))throw new HttpError(400,"Selecione um arquivo.");
      return Response.json({source:await saveAsset(file)});
    }
    const raw=await request.text();
    if(raw.length>600000)throw new HttpError(413,"Dados grandes demais.");
    const body=raw?JSON.parse(raw):{};
    if(["register","login","recover","reset","logout"].includes(action))return Response.json(await auth(action,body,request));
    const admin=["course","studio","site","coupon","grant","upload-ticket"].includes(action);
    const user=await requireUser(admin);
    if(action==="upload-ticket"){
      await rate("upload:"+user.id,30);
      const {size,type}=z.object({size:z.number().int(),type:z.string().max(100)}).parse(body);
      return Response.json(await createUpload(size,type));
    }
    if(["checkout","profile","course","studio","site","coupon","grant"].includes(action))await rate(action+":"+user.id,action==="checkout"?8:60);
    if(action==="checkout"){
      const data=z.object({courseId:id,code:z.string().trim().toUpperCase().max(80)}).parse(body);
      return Response.json(await startCheckout(user,data.courseId,data.code));
    }
    if(action==="course"){
      const course=courseSchema.parse(body);
      const revision=await writeDB(db=>{
        const index=db.courses.findIndex(c=>c.id===course.id);
        const current=db.courses[index];
        const savedRevision=current?.revision??0;
        if(course.id===museId&&(course.revision??0)!==savedRevision)throw new HttpError(409,"O curso foi alterado. Recarregue a página antes de salvar.");
        const next=course.id===museId?{...course,revision:savedRevision+1}:course;
        if(index<0)db.courses.push(next);else db.courses[index]=next;
        db.audit.push(audit(user.id,"curso",course.id));
        return next.revision;
      });
      return Response.json({...ok(),revision});
    }else if(action==="studio"){
      const production=productionSchema.parse(body);
      const revision=await writeDB(db=>{
        const course=db.courses.find(c=>c.id===museId);
        if(!course?.modules.some(m=>m.lessons.some(l=>l.id===production.id)))throw new HttpError(404,"Aula indisponível.");
        const index=db.studio.findIndex(item=>item.id===production.id);
        const savedRevision=db.studio[index]?.revision??0;
        if((production.revision??0)!==savedRevision)throw new HttpError(409,"A produção foi alterada. Recarregue a página antes de salvar.");
        const next={...production,revision:savedRevision+1};
        if(index<0)db.studio.push(next);else db.studio[index]=next;
        db.audit.push(audit(user.id,"produção",production.id));
        return next.revision;
      },true);
      return Response.json({...ok(),revision});
    }else if(action==="site"){
      const site=siteSchema.parse(body);
      await writeDB(db=>{db.site=site;db.audit.push(audit(user.id,"página comercial","site"))});
    }else if(action==="coupon"){
      const coupon=couponSchema.parse(body);
      coupon.id=coupon.id.toUpperCase();
      await writeDB(db=>{
        db.coupons=db.coupons.filter(c=>c.id!==coupon.id);
        db.coupons.push(coupon);
        db.audit.push(audit(user.id,"cupom",coupon.id));
      });
    }else if(action==="grant"){
      const data=z.object({userId:id,courseId:id,active:z.boolean()}).parse(body);
      await writeDB(db=>{
        if(!db.courses.some(c=>c.id===data.courseId)||!db.users.some(u=>u.id===data.userId&&u.role==="student"))throw new HttpError(404,"Aluno ou curso indisponível.");
        db.grants=db.grants.filter(g=>g.userId!==data.userId||g.courseId!==data.courseId);
        db.grants.push({...data,manual:true});
        db.audit.push(audit(user.id,data.active?"acesso liberado":"acesso revogado",data.userId+"/"+data.courseId));
      });
    }else if(action==="progress"){
      const data=z.object({courseId:id,lessonId:id,done:z.boolean().optional(),favorite:z.boolean().optional()}).parse(body);
      await writeDB(db=>{
        const course=db.courses.find(c=>c.id===data.courseId);
        if(!course||!hasAccess(db,user.id,course.id)||!available(course).some(m=>m.lessons.some(l=>l.id===data.lessonId)))throw new HttpError(403,"Aula indisponível.");
        const existing=db.progress.find(p=>p.userId===user.id&&p.courseId===course.id&&p.lessonId===data.lessonId);
        if(existing){
          existing.updated=new Date().toISOString();
          if(data.done!==undefined)existing.done=data.done;
          if(data.favorite!==undefined)existing.favorite=data.favorite;
        }else db.progress.push({userId:user.id,courseId:course.id,lessonId:data.lessonId,done:data.done??false,favorite:data.favorite??false,updated:new Date().toISOString()});
      });
    }else if(action==="profile"){
      const data=z.object({name}).parse(body);
      await writeDB(db=>{const record=db.users.find(u=>u.id===user.id);if(record)record.name=data.name});
    }else throw new HttpError(404,"Ação indisponível.");
    return Response.json(ok());
  }catch(error){return errorResponse(error)}
}
export async function GET(request:Request,ctx:Context){
  try{
    const {action}=await ctx.params;
    const user=await requireUser(action==="report");
    const db=await readDB();
    if(action==="report"){
      const csv=(value:unknown)=>'"'+String(value??"").replace(/^[=+@\-\t\r\n]/,"'$&").replaceAll('"','""')+'"';
      const rows=db.orders.map(o=>[o.id,o.courseId,o.amount,o.status,o.created,o.paymentId].map(csv).join(","));
      return new Response(["pedido,curso,valor_centavos,status,criado,pagamento",...rows].join("\r\n"),{headers:{"Content-Type":"text/csv; charset=utf-8","Content-Disposition":'attachment; filename="vendas.csv"',"Cache-Control":"private, no-store"}});
    }
    const query=new URL(request.url).searchParams;
    const course=db.courses.find(c=>c.id===query.get("course"));
    if(!course||!hasAccess(db,user.id,course.id))throw new HttpError(403,"Acesso ao curso necessário.");
    const key=query.get("id");
    const lesson=["video","practice-sheet"].includes(action)?available(course).flatMap(m=>m.lessons).find(l=>l.id===key):undefined;
    if(action==="practice-sheet"&&course.id===museId&&lesson?.muse){
      const {steps,prompts,example}=lesson.muse;
      const numbered=steps.filter(step=>step.trim()).map((step,i)=>(i+1)+". "+step);
      const text=[lesson.title,lesson.description,
        "TUTORIAL",numbered.join("\r\n"),"PROMPTS",prompts.filter(prompt=>prompt.trim()).join("\r\n\r\n"),
        "RESULTADO ESPERADO",example,"ANOTAÇÕES DA PRÁTICA","O que funcionou?","O que ajustaria no prompt?","Qual foi o resultado obtido?"].join("\r\n\r\n");
      return new Response(text,{headers:{
        "Content-Type":"text/plain; charset=utf-8","Content-Disposition":'attachment; filename="'+lesson.id+'-ficha.txt"',
        "Cache-Control":"private, no-store",
      }});
    }
    const source=action==="video"?lesson?.video:
      action==="material"?visibleMaterials(course).find(m=>m.id===key)?.source:undefined;
    if(source)return serveAsset(source,action==="material",request.headers.get("range"));
    throw new HttpError(404,"Arquivo indisponível.");
  }catch(error){return errorResponse(error)}
}
