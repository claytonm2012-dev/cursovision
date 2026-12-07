import Link from "next/link";
import {readCatalog} from "../../../lib/store";
import {currentUser} from "../../../lib/security";
import {brl,museId,price,purchasable} from "../../../lib/model";
import {sandbox} from "../../../lib/commerce";
import {CheckoutForm} from "../../forms";
export default async function Page({params}:{params:Promise<{id:string}>}){
  const {id}=await params;
  const course=(await readCatalog()).courses.find(c=>c.id===id);
  const user=await currentUser();
  const ready=!!(process.env.MP_ACCESS_TOKEN&&process.env.MP_WEBHOOK_SECRET&&process.env.APP_URL);
  return <section className="panel-page"><div className="shell"><div className="panel narrow"><span className="eyebrow">CHECKOUT</span><h1>{course?.title??"Curso indisponível"}</h1>
    {course&&purchasable(course)?<>
      {sandbox()&&<p className="fine">Ambiente de testes do Mercado Pago.</p>}
      <h2>{brl(price(course))}</h2><p>{course.conditions}</p><p>{course.cancellation}</p>
      <p>Pix e cartão conforme as opções apresentadas pelo Mercado Pago.</p>
      {!user?<div className="row"><Link className="button" href={"/conta?next=/checkout/"+id}>Entrar para comprar</Link><Link href={"/conta?modo=cadastro&next=/checkout/"+id}>Criar conta</Link></div>:ready?<CheckoutForm courseId={id}/>:<p>Pagamento em configuração.</p>}
    </>:<><p>As inscrições ainda não estão abertas.</p><Link className="button" href={id===museId?"/#matricula-muse":id==="motion-ai"?"/motion-design#oferta":"/#formacoes"}>Voltar à oferta</Link></>}
  </div></div></section>;
}
