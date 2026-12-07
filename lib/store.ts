import { getApps,initializeApp,cert } from "firebase-admin/app";
import { getFirestore,type Firestore,type QuerySnapshot,type Transaction } from "firebase-admin/firestore";
import { mkdir,readFile,rename,writeFile } from "node:fs/promises";
import path from "node:path";
import { defaultCourse,defaultSite,type Site,type User,type Course,type Order,type Grant,type Progress,type Coupon,type Audit } from "./model";
import type {Production} from "./muse/production";

type DB={
  site:Site;courses:Course[];users:User[];orders:Order[];grants:Grant[];progress:Progress[];coupons:Coupon[];audit:Audit[];
  resets:{hash:string;userId:string;until:number}[];limits:Record<string,{count:number;until:number}>;studio:Production[];
};
const initial=():DB=>({site:defaultSite,courses:[defaultCourse],users:[],orders:[],grants:[],progress:[],coupons:[],audit:[],resets:[],limits:{},studio:[]});
export const dataDir=process.env.ACADEMY_DATA_DIR||path.join(process.cwd(),".data");
const file=path.join(dataDir,"db.json");
export function firebase(){
  const account=process.env.FIREBASE_SERVICE_ACCOUNT;
  if(!account) throw new Error("Firebase indisponível.");
  return getApps()[0]||initializeApp({credential:cert(JSON.parse(account)),storageBucket:process.env.FIREBASE_STORAGE_BUCKET});
}
function firestore(){
  if(process.env.FIREBASE_SERVICE_ACCOUNT) return getFirestore(firebase());
  if(process.env.FIRESTORE_EMULATOR_HOST&&process.env.GCLOUD_PROJECT&&!process.env.VERCEL){
    const app=getApps()[0]||initializeApp({projectId:process.env.GCLOUD_PROJECT});
    return getFirestore(app);
  }
  if(process.env.VERCEL) throw new Error("Configure o Firestore para usar esta implantação.");
}
const tables=["courses","users","orders","grants","progress","coupons","audit","resets"] as const;
type Table=typeof tables[number]|"studio";
type Entry=Record<string,unknown>;
type Snapshot=Partial<Record<Table,Map<string,Entry>>>;
const tablePath=(table:Table)=>"academy/data/"+table;
const selectedTables=(studio:boolean):readonly Table[]=>studio?[...tables,"studio"]:tables;
function rows(db:DB,table:Table):Map<string,Entry>{
  return new Map(db[table].map(row=>{
    const value=row as Entry;
    const key="id" in value?String(value.id):table==="resets"?String(value.hash):
      [value.userId,value.courseId,...(table==="progress"?[value.lessonId]:[])].join(":");
    return [key,value];
  }));
}
async function readCloud(db:Firestore,tx?:Transaction,studio=false){
  const siteRef=db.doc("academy/site");
  const site=await (tx?tx.get(siteRef):siteRef.get());
  const active=selectedTables(studio);
  const refs=active.map(table=>db.collection(tablePath(table)));
  const collections:QuerySnapshot[]=[];
  if(tx){
    for(const ref of refs)collections.push(await tx.get(ref));
  }else{
    collections.push(...await Promise.all(refs.map(ref=>ref.get())));
  }
  const state=initial();
  if(site.exists)state.site=site.data() as Site;
  const saved={} as Snapshot;
  active.forEach((table,i)=>{
    const records=new Map(collections[i].docs.map(doc=>[doc.id,doc.data() as Entry]));
    saved[table]=records;
    if(records.size){
      const values=structuredClone([...records.values()]);
      if(table==="orders"||table==="audit")values.sort((a,b)=>String(a.created).localeCompare(String(b.created)));
      if(table==="courses")values.sort((a,b)=>Number(b.id==="motion-ai")-Number(a.id==="motion-ai"));
      Object.assign(state,{[table]:values});
    }
  });
  return {state,saved,site:site.data()};
}
async function local():Promise<DB>{
  try{return {studio:[],...JSON.parse(await readFile(file,"utf8"))}}
  catch(error){if((error as NodeJS.ErrnoException).code==="ENOENT")return initial();throw error}
}
export async function readDB():Promise<DB>{
  const db=firestore();
  if(db)return (await readCloud(db)).state;
  const state=await local();
  return {...state,studio:[]};
}
export async function lookupUser(userId:string){
  const db=firestore();
  if(!db)return (await local()).users.find(user=>user.id===userId);
  return (await db.collection(tablePath("users")).doc(userId).get()).data() as User|undefined;
}
export async function lookupProduction(lessonId:string){
  const db=firestore();
  if(!db)return (await local()).studio.find(item=>item.id===lessonId);
  return (await db.collection(tablePath("studio")).doc(lessonId).get()).data() as Production|undefined;
}
export async function readCatalog():Promise<Pick<DB,"site"|"courses">>{
  const db=firestore();
  if(!db){
    const {site,courses}=await local();
    return {site,courses};
  }
  const [site,courses]=await Promise.all([db.doc("academy/site").get(),db.collection(tablePath("courses")).get()]);
  return {
    site:(site.data() as Site|undefined)??defaultSite,
    courses:courses.empty?[defaultCourse]:courses.docs.map(doc=>doc.data() as Course)
  };
}
let queue:Promise<unknown>=Promise.resolve();
export async function writeDB<T>(change:(db:DB)=>T,studio=false):Promise<T>{
  const db=firestore();
  if(db) return db.runTransaction(async tx=>{
    const {state,saved,site}=await readCloud(db,tx,studio);
    const result=change(state);
    if(JSON.stringify(site)!==JSON.stringify(state.site))tx.set(db.doc("academy/site"),state.site);
    for(const table of selectedTables(studio)){
      const before=saved[table]??new Map<string,Entry>(),after=rows(state,table);
      const collection=db.collection(tablePath(table));
      for(const [key,value] of after)if(JSON.stringify(before.get(key))!==JSON.stringify(value))tx.set(collection.doc(key),value);
      for(const key of before.keys())if(!after.has(key))tx.delete(collection.doc(key));
    }
    return result;
  });
  const task=queue.then(async()=>{
    const db=await local();
    const result=change(db);
    await mkdir(dataDir,{recursive:true});
    await writeFile(file+".tmp",JSON.stringify(db));
    await rename(file+".tmp",file);
    return result;
  });
  queue=task.catch(()=>{});
  return task;
}
export function hasAccess(db:DB,userId:string,courseId:string){
  const grant=db.grants.find(g=>g.userId===userId&&g.courseId===courseId);
  return grant?.manual ? grant.active : db.orders.some(o=>o.userId===userId&&o.courseId===courseId&&o.status==="approved");
}
export async function hitRate(key:string,max:number,period:number){
  const now=Date.now();
  function next(value:{count:number;until:number}|undefined){
    const item=value&&value.until>now?value:{count:0,until:now+period};
    return item.count>=max?null:{...item,count:item.count+1};
  }
  const db=firestore();
  if(db){
    const ref=db.collection("academy/data/limits").doc(key);
    return db.runTransaction(async tx=>{
      const item=next((await tx.get(ref)).data() as DB["limits"][string]|undefined);
      if(item)tx.set(ref,{...item,expiresAt:new Date(item.until)});
      return !!item;
    });
  }
  return writeDB(state=>{
    for(const [id,value] of Object.entries(state.limits))if(value.until<=now)delete state.limits[id];
    const item=next(state.limits[key]);
    if(item)state.limits[key]=item;
    return !!item;
  });
}
