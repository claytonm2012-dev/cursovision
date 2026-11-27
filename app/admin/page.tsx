import {redirect} from "next/navigation";
import {currentUser} from "../../lib/security";
import {hasAccess,readDB} from "../../lib/store";
import {Admin} from "./workspace";
export default async function Page(){
  const user=await currentUser();
  if(!user)redirect("/conta?next=/admin");
  if(user.role!=="admin")return <section className="panel-page"><div className="shell"><h1>Acesso restrito</h1><p>Esta conta não tem permissão administrativa.</p></div></section>;
  const db=await readDB();
  const students=db.users.filter(u=>u.role==="student").map(u=>({id:u.id,name:u.name,email:u.email,access:db.courses.filter(c=>hasAccess(db,u.id,c.id)).map(c=>c.id)}));
  return <section className="panel-page"><div className="shell"><Admin courses={db.courses} site={db.site} students={students} orders={db.orders} coupons={db.coupons} audit={db.audit}/></div></section>;
}
