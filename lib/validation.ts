import {z} from "zod";
import {builtins,defaultCourse,defaultSite,lessonReady,museId,type Lesson} from "./model";
import {productionStatuses,recordingChecklist} from "./muse/production";
export const id=z.string().regex(/^[\w-]{1,80}$/);
const label=z.string().trim().min(1).max(180);
const content=z.string().max(6000);
const date=z.string().refine(s=>!s||Number.isFinite(Date.parse(s)),"Data inválida");
const https=z.string().max(2000).refine(s=>!s||/^https:\/\//i.test(s)&&URL.canParse(s),"Use um endereço HTTPS.");
const asset=z.string().max(2000).refine(s=>!s||/^asset:[a-f0-9-]{36}$/.test(s)||/^https:\/\//i.test(s)&&URL.canParse(s),"Use um arquivo enviado ou um endereço HTTPS.");
const revision=z.number().int().nonnegative().optional();
const muse=z.object({
  episode:z.number().int().min(1).max(30).optional(),category:z.string().max(180),
  level:z.string().max(100),duration:z.string().max(40),steps:z.array(content).max(40),
  prompts:z.array(content).max(20),example:content,comingSoon:z.boolean(),reviewed:z.boolean()
});
const lesson=z.object({id,title:label,description:content,video:asset,published:z.boolean(),muse:muse.optional()});
const moduleData=z.object({id,title:label,published:z.boolean(),lessons:z.array(lesson).max(150)});
const material=z.object({id,title:label,kind:z.enum(["material","bônus","prompt","3D"]),
  source:z.union([asset,z.string().refine(s=>s.startsWith("builtin:")&&Object.hasOwn(builtins,s.slice(8)))]),published:z.boolean(),lessonId:id.optional()});
export const courseSchema=z.object({
  id,title:label,description:content,published:z.boolean(),price:z.number().int().min(0).max(100000000),
  promo:z.number().int().min(0).max(100000000),promoFrom:date,promoUntil:date,installments:z.number().int().min(1).max(12),
  conditions:content,cancellation:content,certificate:z.boolean(),modules:z.array(moduleData).max(40),materials:z.array(material).max(120),revision
}).default(defaultCourse).superRefine((course,ctx)=>{
  const ids=[...course.modules.map(m=>m.id),...course.modules.flatMap(m=>m.lessons.map(l=>l.id)),...course.materials.map(m=>m.id)];
  if(new Set(ids).size!==ids.length)ctx.addIssue({code:"custom",message:"Identificadores duplicados."});
  const isMuse=course.id===museId;
  const ready=(l:Lesson)=>lessonReady(course.id,l);
  if(course.modules.some(m=>m.lessons.some(l=>l.published&&!ready(l))))ctx.addIssue({code:"custom",message:isMuse?"Confira o conteúdo e informe um vídeo ou marque a aula como Em breve antes de publicar.":"Aulas publicadas precisam de vídeo."});
  if(course.modules.some(m=>m.published&&!m.lessons.some(ready)))ctx.addIssue({code:"custom",message:"Publique pelo menos uma aula antes de publicar o módulo."});
  if(course.materials.some(m=>m.published&&!m.source))ctx.addIssue({code:"custom",message:"Materiais publicados precisam de arquivo."});
  if(course.materials.some(m=>m.lessonId&&!course.modules.some(module=>module.lessons.some(l=>l.id===m.lessonId))))ctx.addIssue({code:"custom",message:"Vincule o material a uma aula existente."});
  if(isMuse&&Buffer.byteLength(JSON.stringify(course))>400000)ctx.addIssue({code:"custom",message:"O conteúdo do curso excede o tamanho permitido."});
});
const scene=z.object({
  t:content,type:content,typeLabel:content,fala:content,quad:content,tela:content,
  texto:content,anim:content,trans:content,sfx:content
});
export const productionSchema=z.object({
  id, revision, hook:content, script:content, cta:content, caption:content, cover:content,
  status:z.enum(productionStatuses), checklist:z.array(z.enum(recordingChecklist.map(([key])=>key))).max(recordingChecklist.length),
  board:z.object({dir:z.array(content).max(20),scenes:z.array(scene).max(20)}).nullable()
}).refine(value=>Buffer.byteLength(JSON.stringify(value))<=200000,"O roteiro e o storyboard excedem o tamanho permitido.");
export const siteSchema=z.object({headline:label,subtitle:content,support:z.string().email().or(z.literal("")),original:https,edited:https,
  faq:z.array(z.object({question:label,answer:content})).max(30),
  testimonials:z.array(z.object({name:label,quote:content})).max(30)
}).default(defaultSite);
export const couponSchema=z.object({id,percent:z.number().int().min(1).max(99),expires:date,active:z.boolean()});
export const email=z.string().trim().email().max(254).transform(s=>s.toLowerCase());
export const password=z.string().min(8).refine(s=>Buffer.byteLength(s)<=72,"A senha deve ter até 72 bytes.");
export const name=z.string().trim().min(2).max(120);
