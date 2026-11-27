import {Account} from "../forms";
export default async function Page({searchParams}:{searchParams:Promise<{next?:string;reset?:string;modo?:string}>}){
  const query=await searchParams;
  const next=query.next&&/^(\/aluno|\/admin|\/checkout\/[\w-]+)$/.test(query.next)?query.next:"/aluno";
  const mode=query.reset?"reset":query.modo==="configurar"?"setup":query.modo==="cadastro"?"register":"login";
  return <section className="panel-page"><div className="shell"><Account mode={mode} next={next} token={query.reset??""}/></div></section>;
}
