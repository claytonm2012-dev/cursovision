import Link from "next/link";
import {redirect} from "next/navigation";
import {currentUser} from "../../../lib/security";
import {lookupProduction} from "../../../lib/store";
import {academyWithMuse} from "../../../lib/muse/import";
import {museId, museTitle} from "../../../lib/muse/catalog";
import {emptyProduction} from "../../../lib/muse/production";
import reference from "../../../lib/muse/reference.json";
import {StudioEditor} from "./studio";

export default async function Page({searchParams}:{searchParams:Promise<{aula?:string}>}){
  const user=await currentUser();
  if(!user)redirect("/conta?next=/admin/estudio");
  if(user.role!=="admin")redirect("/aluno");
  const [{aula},db]=await Promise.all([searchParams,academyWithMuse(user.id)]);
  const modules=db.courses.find(course=>course.id===museId)?.modules??[];
  const lessons=modules.flatMap(module=>module.lessons);
  const lesson=lessons.find(item=>item.id===aula)??lessons[0];
  const production=lesson&&await lookupProduction(lesson.id);
  return <section className="panel-page"><div className="shell">
    <div className="admin-head"><div><span className="eyebrow">{museTitle}</span><h1>Estúdio de Conteúdo</h1></div>
      <Link className="button outline mini" href="/admin">Administração</Link></div>
    <div className="student-grid muse-studio">
      <div>{lesson?<StudioEditor key={lesson.id} title={lesson.title} duration={lesson.muse?.duration??""} initial={production??emptyProduction(lesson.id)}/>:
        <div className="panel"><p>Cadastre uma aula no curso para iniciar a produção.</p></div>}</div>
      <aside className="panel"><h2>Roteiros</h2>{modules.map(module=><details key={module.id} open={module.lessons.some(item=>item.id===lesson?.id)}>
        <summary>{module.title}</summary><div className="lesson-list">{module.lessons.map(item=><Link key={item.id} href={"/admin/estudio?aula="+item.id} prefetch={false}
          aria-current={lesson?.id===item.id?"page":undefined}>{item.muse?.episode?String(item.muse.episode).padStart(2,"0")+" · ":""}{item.title}</Link>)}</div>
      </details>)}</aside>
    </div>
    <div className="panel muse-reference">
      <h2>Referências da série</h2>
      {Object.entries(reference).map(([key,items])=><details key={key}><summary>{items.find(item=>item.tag==="h2")?.text??"Fonte da importação"}</summary>
        {items.map(({tag,text},index)=>tag==="h3"?<h3 key={index}>{text}</h3>:tag==="li"?<p key={index} className="muse-reference-item">{text}</p>:tag==="h2"?null:<p key={index}>{text}</p>)}
      </details>)}
    </div>
  </div></section>;
}
