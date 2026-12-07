import Link from "next/link";
import {redirect} from "next/navigation";
import {Bookmark, CirclePlay, Download, GraduationCap} from "lucide-react";
import {available,brl,visibleMaterials} from "../../lib/model";
import {museId} from "../../lib/muse/catalog";
import {videoEmbed} from "../../lib/muse/player";
import {currentUser} from "../../lib/security";
import {hasAccess,readDB} from "../../lib/store";
import {Logout} from "../forms";
import {Cover,LessonActions,Profile,Print} from "./tools";
import {MuseLessonContent} from "./muse-lesson";

export default async function Page({searchParams}:{searchParams:Promise<{curso?:string;aula?:string;secao?:string;pagamento?:string}>}){
  const user=await currentUser();
  if(!user)redirect("/conta");
  const db=await readDB(),query=await searchParams;
  const courses=db.courses.filter(c=>hasAccess(db,user.id,c.id));
  const course=courses.find(c=>c.id===query.curso)??courses[0];
  const modules=course?available(course):[];
  const lessons=modules.flatMap(m=>m.lessons);
  const progress=db.progress.filter(p=>p.userId===user.id&&p.courseId===course?.id&&lessons.some(l=>l.id===p.lessonId))
    .sort((a,b)=>b.updated.localeCompare(a.updated));
  const lesson=lessons.find(l=>l.id===query.aula)??lessons.find(l=>l.id===progress[0]?.lessonId)??lessons[0];
  const record=progress.find(p=>p.lessonId===lesson?.id);
  const lessonIndex=lessons.findIndex(l=>l.id===lesson?.id);
  const isMuse=course?.id===museId;
  const materials=course?visibleMaterials(course):[];
  const done=progress.filter(p=>p.done).length;
  const purchased=db.orders.filter(o=>o.userId===user.id);
  const tab=query.secao??"aulas";
  const nav=(section:string)=>"/aluno?secao="+section+(course?"&curso="+course.id:"");
  if(tab==="certificado"&&course?.certificate&&done===lessons.length&&done>0)return <section className="panel-page"><div className="shell"><div className="certificate"><span className="eyebrow">VISION CODE ACADEMY</span><h1>Certificado de conclusão</h1><h2>{user.name}</h2><p>Concluiu as aulas publicadas de {course.title}.</p></div><Print/></div></section>;
  return <section className="panel-page student-page"><div className="shell">
    <div className="admin-head"><div><span className="eyebrow"><GraduationCap size={19}/> ÁREA DO ALUNO</span><h1>Olá, {user.name.split(" ")[0]}.</h1></div><div className="row">{user.role==="admin"&&<Link href="/admin" className="button outline mini">Administração</Link>}<Logout/></div></div>
    {query.pagamento&&<div className="panel" role="status">Consulte o status do pedido em Compras. A liberação ocorre após a confirmação do Mercado Pago.</div>}
    <div className="admin-tabs">{[["aulas","Meu treinamento"],["biblioteca","Biblioteca"],["favoritos","Favoritos e histórico"],["capas","Gerador de capas"],["compras","Compras"],["perfil","Perfil"]].filter(([s])=>course||!["biblioteca","favoritos","capas"].includes(s)).map(([s,t])=><Link key={s} className={"button mini "+(tab===s?"":"outline")} href={nav(s)}>{t}</Link>)}</div>
    {courses.length>1&&<div className="switches">{courses.map(c=><Link key={c.id} className="button outline mini" href={"/aluno?curso="+c.id}>{c.title}</Link>)}</div>}
    {tab==="perfil"?<Profile name={user.name} email={user.email}/>:tab==="compras"?<div className="panel"><h2>Compras</h2>{purchased.length? <div className="sheet"><table><thead><tr><th>Curso</th><th>Valor</th><th>Status</th><th>Data</th></tr></thead><tbody>{purchased.map(o=><tr key={o.id}><td>{db.courses.find(c=>c.id===o.courseId)?.title}</td><td>{brl(o.amount)}</td><td>{({approved:"Aprovado",pending:"Pendente",in_process:"Em análise",cancelled:"Cancelado",rejected:"Recusado",refunded:"Reembolsado",partially_refunded:"Reembolso parcial",checkout_error:"Checkout indisponível"} as Record<string,string>)[o.status]??o.status}</td><td>{o.created.slice(0,10)}</td></tr>)}</tbody></table></div>:<p>Nenhuma compra registrada.</p>}</div>:
    !course?<div className="panel"><h2>Seus treinamentos aparecem aqui</h2><p>O acesso é liberado após a confirmação da compra ou pelo suporte.</p><Link className="button" href="/#formacoes">Conhecer as formações</Link></div>:
    tab==="capas"?<Cover/>:
    tab==="biblioteca"?<div className="panel"><h2>Biblioteca de {course.title}</h2>{(["prompt","3D","material","bônus"] as const).map(kind=>{
      const items=materials.filter(m=>m.kind===kind);
      return <section key={kind}><h3>{({prompt:"Prompts","3D":"Elementos 3D",material:"Materiais",bônus:"Bônus"})[kind]}</h3>{items.length?<div className="material-list">{items.map(m=><a key={m.id} href={"/api/material?course="+course.id+"&id="+m.id}><Download size={16}/> {m.title}</a>)}</div>:<p>Nenhum recurso publicado nesta seção.</p>}</section>;
    })}</div>:
    tab==="favoritos"?<div className="student-grid">{[true,false].map(f=>{const items=progress.filter(p=>!f||p.favorite);return <div className="panel" key={String(f)}><h2>{f?"Favoritos":"Últimas aulas"}</h2><div className="lesson-list">{items.map(p=><Link key={p.lessonId} href={"/aluno?curso="+course.id+"&aula="+p.lessonId}>{lessons.find(l=>l.id===p.lessonId)?.title}</Link>)}</div>{!items.length&&<p>{f?"As aulas salvas aparecem aqui.":"Nenhuma aula iniciada."}</p>}</div>})}</div>:
    <div className="student-grid">
      <div className="panel"><span className="eyebrow"><CirclePlay size={17}/> {course.title}</span><h2>{lesson?.title??"Aulas em preparação"}</h2>
      {lesson&&<><p>{lesson.description}</p><LessonActions key={lesson.id} courseId={course.id} lessonId={lesson.id} done={record?.done??false} favorite={record?.favorite??false}
        hasVideo={!!lesson.video} embed={isMuse?videoEmbed(lesson.video):undefined} external={isMuse&&lesson.video.startsWith("https://")}/>
        {isMuse&&<MuseLessonContent lesson={lesson} courseId={course.id} previous={lessons[lessonIndex-1]} next={lessons[lessonIndex+1]} materials={materials.filter(material=>!material.lessonId||material.lessonId===lesson.id)}/>}</>}</div>
      <aside className="panel"><h2>Sua trilha</h2><progress max={lessons.length||1} value={done} aria-label="Progresso do curso"/><p>{done} de {lessons.length} aulas concluídas</p>
      {course.certificate&&done>0&&done===lessons.length&&<Link className="button mini" href={nav("certificado")}>Ver certificado</Link>}
      {modules.map(m=><details key={m.id} open={m.lessons.some(l=>l.id===lesson?.id)}><summary>{m.title}</summary><div className="lesson-list">{m.lessons.map(l=><Link key={l.id} aria-current={l.id===lesson?.id?"page":undefined} href={"/aluno?curso="+course.id+"&aula="+l.id}>{progress.some(p=>p.lessonId===l.id&&p.favorite)&&<Bookmark size={14}/>} {l.title}{isMuse&&progress.some(p=>p.lessonId===l.id&&p.done)&&<span className="muse-complete">Concluída</span>}</Link>)}</div></details>)}
      {isMuse&&course.modules.filter(m=>!modules.some(visible=>visible.id===m.id)).map(m=><p className="muse-locked" key={m.id}>{m.title} <small>Em preparação</small></p>)}</aside>
    </div>}
    {db.site.support&&<p><a href={"mailto:"+db.site.support}>Falar com o suporte</a></p>}
  </div></section>;
}
