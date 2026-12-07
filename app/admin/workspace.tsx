"use client";
import {useState} from "react";
import type {ReactNode} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {brl,type Course,type Site,type Coupon,type Order,type Audit,type Lesson,type Material,type Module} from "../../lib/model";
import {api,Field,Logout,Notice} from "../forms";
import {museId} from "../../lib/muse/catalog";
const uid=()=>crypto.randomUUID();
const tabs=["Indicadores","Cursos","Página comercial","Cupons","Alunos","Auditoria"];
type Student={id:string;name:string;email:string;access:string[];museDone:number};
const newMuseLesson=(category:string):NonNullable<Lesson["muse"]>=>({category,level:"",duration:"",steps:[],prompts:[],example:"",comingSoon:true,reviewed:false});
function Text({label,value,onChange,area=false}:{label:string;value:string;onChange:(value:string)=>void;area?:boolean}){
  return <Field label={label}>{area?<textarea value={value} onChange={e=>onChange(e.target.value)}/>:<input value={value} onChange={e=>onChange(e.target.value)}/>}</Field>;
}
function Check({label,value,onChange}:{label:string;value:boolean;onChange:(v:boolean)=>void}){
  return <label className="row"><input type="checkbox" checked={value} onChange={e=>onChange(e.target.checked)}/>{label}</label>;
}
function Action({children,onClick}:{children:ReactNode;onClick:()=>void}){
  return <button type="button" className="button outline mini" onClick={onClick}>{children}</button>;
}
function Upload({set,video=false}:{set:(source:string)=>void;video?:boolean}){
  const [message,setMessage]=useState("");
  const [busy,setBusy]=useState(false);
  return <div><Field label="Enviar arquivo"><input disabled={busy} type="file" accept={video?"video/mp4,video/webm":undefined} onChange={async e=>{
    const input=e.currentTarget,file=input.files?.[0];
    if(!file)return;
    const form=new FormData();
    setBusy(true);setMessage("");
    try{
      if(video&&!["video/mp4","video/webm"].includes(file.type))throw new Error("Selecione um vídeo MP4 ou WebM.");
      if(file.size<=3500000){
        form.set("file",file);
        set((await api("upload",form)).source);
      }else{
        const policy=await api("upload-ticket",{size:file.size,type:file.type||"application/octet-stream"});
        for(const [key,value] of Object.entries(policy.fields))form.set(key,String(value));
        form.set("file",file);
        const response=await fetch(policy.url,{method:"POST",body:form});
        if(!response.ok)throw new Error("O Cloud Storage recusou o envio.");
        set(policy.source);
      }
    }
    catch(error){setMessage((error as Error).message)}
    finally{input.value="";setBusy(false)}
  }}/></Field>{busy&&<p role="status">Enviando…</p>}<Notice message={message} error/></div>;
}
function LessonEditor({lesson,index,module,update,move,remove,isMuse}:{lesson:Lesson;index:number;module:Module;update:(fields:Partial<Lesson>)=>void;move:(from:number,to:number)=>void;remove:()=>void;isMuse:boolean}){
  const muse=lesson.muse??newMuseLesson(module.title);
  const patch=(fields:Partial<typeof muse>)=>update({muse:{...muse,...fields}});
  return <details className="admin-item" onDragOver={e=>e.preventDefault()} onDrop={e=>{
    e.preventDefault();
    const source=e.dataTransfer.getData("text/plain").split(":");
    if(source[0]===module.id&&source[1])move(+source[1],index);
  }}>
    <summary draggable onDragStart={e=>e.dataTransfer.setData("text/plain",module.id+":"+index)}>{lesson.title}</summary>
    <div className="row"><Action onClick={()=>move(index,index-1)}>Subir</Action><Action onClick={()=>move(index,index+1)}>Descer</Action>
    {isMuse&&<><Link href={"/admin/estudio?aula="+lesson.id} className="button outline mini" prefetch={false}>Roteiro de produção</Link>
      <Action onClick={()=>{if(window.confirm("Excluir esta aula ao salvar o curso?"))remove()}}>Excluir aula</Action></>}</div>
    <Text label="Título da aula" value={lesson.title} onChange={title=>update({title})}/>
    <Text label="Descrição da aula" value={lesson.description} onChange={description=>update({description})} area/>
    <Text label="Vídeo HTTPS ou referência do upload" value={lesson.video} onChange={video=>update({video})}/>
    <Upload set={video=>update({video})} video={isMuse}/>
    {isMuse&&<>
      <div className="form-grid cols">{([["category","Categoria"],["level","Nível"],["duration","Duração"]] as const).map(([key,label])=><Text key={key} label={label} value={muse[key]} onChange={value=>patch({[key]:value})}/>)}</div>
      <Text label="Tutorial (um passo por linha)" value={muse.steps.join("\n")} onChange={value=>patch({steps:value?value.split("\n"):[]})} area/>
      <Text label="Exemplo prático e resultado esperado" value={muse.example} onChange={example=>patch({example})} area/>
      {muse.prompts.map((prompt,i)=><div key={i}><Text label={"Prompt "+(i+1)} value={prompt} onChange={value=>patch({prompts:muse.prompts.map((p,j)=>i===j?value:p)})} area/>
        <Action onClick={()=>patch({prompts:muse.prompts.filter((_,j)=>j!==i)})}>Remover prompt</Action></div>)}
      <Action onClick={()=>patch({prompts:[...muse.prompts,""]})}>Adicionar prompt</Action>
      <Check label="Mostrar vídeo em breve enquanto não houver gravação" value={muse.comingSoon} onChange={comingSoon=>patch({comingSoon})}/>
      <Check label="Funcionalidades, informações e valores do Muse conferidos" value={muse.reviewed} onChange={reviewed=>patch({reviewed})}/>
    </>}
    <Check label="Aula publicada" value={lesson.published} onChange={published=>update({published})}/>
  </details>;
}
type SaveResult={revision?:number};
function CourseEditor({courses,save}:{courses:Course[];save:(action:string,data:object)=>Promise<SaveResult|undefined>}){
  const [course,setCourse]=useState(courses[0]);
  const [saving,setSaving]=useState(false);
  const isMuse=course.id===museId;
  const set=(value:Partial<Course>)=>setCourse(c=>({...c,...value}));
  const changeModule=(id:string,value:Partial<Module>)=>setCourse(c=>({...c,modules:c.modules.map(m=>m.id===id?{...m,...value}:m)}));
  const changeMaterial=(id:string,value:Partial<Material>)=>setCourse(c=>({...c,materials:c.materials.map(m=>m.id===id?{...m,...value}:m)}));
  function move(m:Module,from:number,to:number){
    if(!Number.isInteger(from)||from<0||from>=m.lessons.length||to<0||to>=m.lessons.length||from===to)return;
    const lessons=[...m.lessons];lessons.splice(to,0,lessons.splice(from,1)[0]);changeModule(m.id,{lessons});
  }
  return <div className="panel form-grid">
    <div className="row"><Field label="Curso"><select value={course.id} onChange={e=>{const selected=courses.find(c=>c.id===e.target.value);if(selected)setCourse(selected)}}>{!courses.some(c=>c.id===course.id)&&<option value={course.id}>Novo curso</option>}{courses.map(c=><option key={c.id} value={c.id}>{c.title}</option>)}</select></Field>
      <Action onClick={()=>setCourse({id:uid(),title:"Novo curso",description:"",published:false,price:0,promo:0,promoFrom:"",promoUntil:"",installments:1,conditions:"",cancellation:"",certificate:false,modules:[],materials:[]})}>Novo curso</Action></div>
    <div className="form-grid cols">
      <Text label="Título" value={course.title} onChange={title=>set({title})}/>
      <Text label="Descrição" value={course.description} onChange={description=>set({description})}/>
      {([["price","Preço normal (centavos)"],["promo","Preço promocional (centavos)"],["installments","Parcelas máximas"]] as const).map(([key,label])=><Field key={key} label={label}><input type="number" min={key==="installments"?1:0} max={key==="installments"?12:100000000} value={course[key]} onChange={e=>set({[key]:+e.target.value})}/></Field>)}
      {([["promoFrom","Início da promoção"],["promoUntil","Fim da promoção"]] as const).map(([key,label])=><Field key={key} label={label}><input type="datetime-local" value={course[key]?new Date(Date.parse(course[key])-new Date(course[key]).getTimezoneOffset()*60000).toISOString().slice(0,16):""} onChange={e=>set({[key]:e.target.value?new Date(e.target.value).toISOString():""})}/></Field>)}
    </div>
    <Text label="Condições de acesso" value={course.conditions} onChange={conditions=>set({conditions})} area/>
    <Text label="Política de cancelamento e garantia" value={course.cancellation} onChange={cancellation=>set({cancellation})} area/>
    <Check label="Curso publicado" value={course.published} onChange={published=>set({published})}/>
    <Check label="Emitir certificado após concluir as aulas publicadas" value={course.certificate} onChange={certificate=>set({certificate})}/>
    <section><h2>Módulos e aulas</h2><Action onClick={()=>set({modules:[...course.modules,{id:uid(),title:"Novo módulo",published:false,lessons:[]}]})}>Adicionar módulo</Action>
    {course.modules.map(m=><details key={m.id} className="admin-item"><summary>{m.title} · {m.published?"Publicado":"Rascunho"}</summary>
      <Text label="Título do módulo" value={m.title} onChange={title=>changeModule(m.id,{title})}/>
      <Check label="Módulo publicado" value={m.published} onChange={published=>changeModule(m.id,{published})}/>
      <Action onClick={()=>changeModule(m.id,{lessons:[...m.lessons,{id:uid(),title:"Nova aula",description:"",video:"",published:false,...(isMuse?{muse:newMuseLesson(m.title)}:{})}]})}>Adicionar aula</Action>
      {m.lessons.map((l,i)=><LessonEditor key={l.id} lesson={l} module={m} index={i} isMuse={isMuse} move={(from,to)=>move(m,from,to)} update={fields=>setCourse(c=>({...c,modules:c.modules.map(module=>module.id===m.id?{...module,lessons:module.lessons.map(item=>item.id===l.id?{...item,...fields}:item)}:module)}))}
        remove={()=>setCourse(c=>({...c,modules:c.modules.map(module=>module.id===m.id?{...module,lessons:module.lessons.filter(item=>item.id!==l.id)}:module),materials:c.materials.filter(material=>material.lessonId!==l.id)}))}/>)}
    </details>)}</section>
    <section><h2>Materiais e bônus</h2><Action onClick={()=>set({materials:[...course.materials,{id:uid(),title:"Novo recurso",kind:"material",source:"",published:false}]})}>Adicionar recurso</Action>
    {course.materials.map(m=><details className="admin-item" key={m.id}><summary>{m.title}</summary>
      <Text label="Título" value={m.title} onChange={title=>changeMaterial(m.id,{title})}/>
      <Field label="Tipo de recurso"><select value={m.kind} onChange={e=>changeMaterial(m.id,{kind:e.target.value as Material["kind"]})}>{["material","bônus","prompt","3D"].map(t=><option key={t}>{t}</option>)}</select></Field>
      <Text label="Arquivo ou endereço HTTPS" value={m.source} onChange={source=>changeMaterial(m.id,{source})}/>
      <Upload set={source=>changeMaterial(m.id,{source})}/>
      {isMuse&&<Field label="Disponível em"><select value={m.lessonId??""} onChange={e=>changeMaterial(m.id,{lessonId:e.target.value||undefined})}>
        <option value="">Todo o curso</option>{course.modules.map(module=><optgroup key={module.id} label={module.title}>{module.lessons.map(lesson=><option key={lesson.id} value={lesson.id}>{lesson.title}</option>)}</optgroup>)}
      </select></Field>}
      <Check label="Recurso publicado" value={m.published} onChange={published=>changeMaterial(m.id,{published})}/>
      {isMuse&&<Action onClick={()=>set({materials:course.materials.filter(item=>item.id!==m.id)})}>Remover recurso</Action>}
    </details>)}</section>
    <button className="button" disabled={saving} onClick={async()=>{
      setSaving(true);
      try{
        const result=await save("course",course);
        if(result?.revision!==undefined)setCourse(current=>current.id===course.id?{...current,revision:result.revision}:current);
      }finally{setSaving(false)}
    }}>Salvar curso</button>
  </div>;
}
function SiteEditor({site,save}:{site:Site;save:(action:string,data:object)=>Promise<SaveResult|undefined>}){
  const [draft,set]=useState(site);
  return <div className="panel form-grid">
    {([["headline","Título principal"],["subtitle","Chamada comercial"],["support","E-mail de suporte"],["original","Vídeo original (HTTPS)"],["edited","Vídeo editado (HTTPS)"]] as const).map(([key,label])=><Text key={key} label={label} value={draft[key]} onChange={v=>set({...draft,[key]:v})}/>)}
    <h2>Perguntas frequentes</h2>
    {draft.faq.map((f,i)=><div key={i} className="admin-item">
      <Text label="Pergunta" value={f.question} onChange={question=>set({...draft,faq:draft.faq.map((x,j)=>i===j?{...x,question}:x)})}/>
      <Text label="Resposta" value={f.answer} onChange={answer=>set({...draft,faq:draft.faq.map((x,j)=>i===j?{...x,answer}:x)})} area/>
      <Action onClick={()=>set({...draft,faq:draft.faq.filter((_,j)=>i!==j)})}>Remover pergunta</Action></div>)}
    <Action onClick={()=>set({...draft,faq:[...draft.faq,{question:"",answer:""}]})}>Adicionar pergunta</Action>
    <h2>Depoimentos</h2>
    {draft.testimonials.map((t,i)=><div key={i} className="admin-item">
      <Text label="Nome" value={t.name} onChange={name=>set({...draft,testimonials:draft.testimonials.map((x,j)=>i===j?{...x,name}:x)})}/>
      <Text label="Depoimento" value={t.quote} onChange={quote=>set({...draft,testimonials:draft.testimonials.map((x,j)=>i===j?{...x,quote}:x)})} area/>
      <Action onClick={()=>set({...draft,testimonials:draft.testimonials.filter((_,j)=>i!==j)})}>Remover depoimento</Action></div>)}
    <Action onClick={()=>set({...draft,testimonials:[...draft.testimonials,{name:"",quote:""}]})}>Adicionar depoimento</Action>
    <button className="button" onClick={()=>save("site",draft)}>Salvar página</button>
  </div>;
}
export function Admin({courses,site,students,orders,coupons,audit,museTotal}:{courses:Course[];site:Site;students:Student[];orders:Order[];coupons:Coupon[];audit:Audit[];museTotal:number}){
  const router=useRouter();
  const [tab,setTab]=useState("Indicadores");
  const [status,setStatus]=useState({message:"",error:false});
  const [coupon,setCoupon]=useState<Coupon>({id:"",percent:10,expires:"",active:true});
  const [person,setPerson]=useState("");
  const [course,setCourse]=useState(courses[0].id);
  const paid=orders.filter(o=>o.status==="approved");
  async function save(action:string,data:object){
    try{const result:SaveResult=await api(action,data);setStatus({message:"Alterações salvas.",error:false});router.refresh();return result}
    catch(error){setStatus({message:(error as Error).message,error:true})}
  }
  return <><div className="admin-head"><div><span className="eyebrow">GESTÃO DA ACADEMIA</span><h1>Administração</h1></div><Logout/></div>
  <div className="admin-tabs" aria-label="Seções administrativas">{tabs.map(t=><button key={t} className={"button mini "+(tab===t?"":"outline")} aria-pressed={tab===t} onClick={()=>{setTab(t);setStatus({message:"",error:false})}}>{t}</button>)}<Link href="/admin/estudio" prefetch={false} className="button outline mini">Estúdio de Conteúdo</Link></div><Notice {...status}/>
  {tab==="Indicadores"&&<div className="panel"><h2>Vendas e pagamentos</h2><p>{paid.length} vendas aprovadas · {brl(paid.reduce((sum,o)=>sum+o.amount,0))} em vendas aprovadas · {students.length} alunos cadastrados</p><Link prefetch={false} download className="button outline mini" href="/api/report">Exportar vendas em CSV</Link><div className="sheet"><table><thead><tr><th>Curso</th><th>Valor</th><th>Status</th><th>Data</th><th>Pagamento</th></tr></thead><tbody>{orders.slice().reverse().map(o=><tr key={o.id}><td>{courses.find(c=>c.id===o.courseId)?.title}</td><td>{brl(o.amount)}</td><td>{o.status}</td><td>{o.created.slice(0,10)}</td><td>{o.paymentId??"—"}</td></tr>)}</tbody></table></div></div>}
  {tab==="Cursos"&&<CourseEditor courses={courses} save={save}/>}
  {tab==="Página comercial"&&<SiteEditor site={site} save={save}/>}
  {tab==="Cupons"&&<div className="panel form-grid"><h2>Gerenciar cupons</h2>
    <div className="row">{coupons.map(c=><Action key={c.id} onClick={()=>setCoupon(c)}>{c.id} · {c.percent}%</Action>)}</div>
    <Text label="Código" value={coupon.id} onChange={id=>setCoupon({...coupon,id})}/>
    <Field label="Percentual"><input type="number" min="1" max="99" value={coupon.percent} onChange={e=>setCoupon({...coupon,percent:+e.target.value})}/></Field>
    <Text label="Expiração ISO 8601 (opcional)" value={coupon.expires} onChange={expires=>setCoupon({...coupon,expires})}/>
    <Check label="Ativo" value={coupon.active} onChange={active=>setCoupon({...coupon,active})}/>
    <button className="button" onClick={()=>save("coupon",coupon)}>Salvar cupom</button></div>}
  {tab==="Alunos"&&<div className="panel form-grid"><h2>Acesso ao treinamento</h2>
    <Field label="Aluno"><select value={person} onChange={e=>setPerson(e.target.value)}><option value="">Selecione</option>{students.map(s=><option key={s.id} value={s.id}>{s.name} · {s.email}</option>)}</select></Field>
    <Field label="Curso"><select value={course} onChange={e=>setCourse(e.target.value)}>{courses.map(c=><option key={c.id} value={c.id}>{c.title}</option>)}</select></Field>
    {person&&<><p>{students.find(s=>s.id===person)?.access.includes(course)?"Acesso ativo":"Sem acesso ativo"}</p><div className="row"><Action onClick={()=>save("grant",{userId:person,courseId:course,active:true})}>Liberar acesso</Action><Action onClick={()=>save("grant",{userId:person,courseId:course,active:false})}>Revogar acesso</Action></div></>}
    {course===museId&&<div className="sheet"><table><thead><tr><th>Aluno</th><th>Acesso</th><th>Aulas concluídas</th></tr></thead><tbody>
      {students.filter(s=>!person||s.id===person).map(s=><tr key={s.id}><td>{s.name}</td><td>{s.access.includes(museId)?"Ativo":"Inativo"}</td><td>{s.museDone} de {museTotal}</td></tr>)}
    </tbody></table></div>}
  </div>}
  {tab==="Auditoria"&&<div className="panel sheet"><h2>Auditoria</h2><table><thead><tr><th>Data</th><th>Ação</th><th>Registro</th><th>Administrador</th></tr></thead><tbody>{audit.slice().reverse().map(a=><tr key={a.id}><td>{a.created}</td><td>{a.action}</td><td>{a.subject}</td><td>{a.actor}</td></tr>)}</tbody></table></div>}</>;
}
