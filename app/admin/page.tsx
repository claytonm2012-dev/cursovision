import {redirect} from "next/navigation";
import {currentUser} from "../../lib/security";
import {hasAccess} from "../../lib/store";
import {available} from "../../lib/model";
import {academyWithMuse} from "../../lib/muse/import";
import {museId} from "../../lib/muse/catalog";
import {Admin} from "./workspace";
export default async function Page(){
  const user=await currentUser();
  if(!user)redirect("/conta?next=/admin");
  if(user.role!=="admin")return <section className="panel-page"><div className="shell"><h1>Acesso restrito</h1><p>Esta conta não tem permissão administrativa.</p></div></section>;
  const db=await academyWithMuse(user.id);
  const muse=db.courses.find(c=>c.id===museId);
  const lessons=new Set(muse?available(muse).flatMap(m=>m.lessons.map(l=>l.id)):[]);
  const completed=new Map<string,number>();
  for(const p of db.progress)if(p.courseId===museId&&p.done&&lessons.has(p.lessonId))
    completed.set(p.userId,(completed.get(p.userId)??0)+1);
  const students=db.users.filter(u=>u.role==="student").map(u=>({id:u.id,name:u.name,email:u.email,
    access:db.courses.filter(c=>hasAccess(db,u.id,c.id)).map(c=>c.id),museDone:completed.get(u.id)??0}));
  return <section className="panel-page"><div className="shell"><Admin courses={db.courses} site={db.site} students={students} orders={db.orders} coupons={db.coupons} audit={db.audit} museTotal={lessons.size}/></div></section>;
}
