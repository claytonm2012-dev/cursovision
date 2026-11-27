import {randomUUID} from "node:crypto";
import {price,purchasable,type User} from "./model";
import {hasAccess,writeDB} from "./store";
import {HttpError} from "./security";
import {eligibleStatus,validSignature} from "./payments";
import {mailReady,sendMail} from "./mail";
async function mercado(path:string,body?:unknown){
  const token=process.env.MP_ACCESS_TOKEN;
  if(!token||!process.env.MP_WEBHOOK_SECRET||!process.env.APP_URL)throw new HttpError(503,"Checkout em configuração.");
  const response=await fetch("https://api.mercadopago.com"+path,{
    method:body?"POST":"GET",headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},
    body:body?JSON.stringify(body):undefined,cache:"no-store",signal:AbortSignal.timeout(12000)
  });
  if(!response.ok)throw new HttpError(502,"O Mercado Pago não respondeu à solicitação.");
  return response.json();
}
export const sandbox=()=>process.env.MP_MODE!=="production";
export async function startCheckout(user:User,courseId:string,code:string){
  const order=await writeDB(db=>{
    const course=db.courses.find(c=>c.id===courseId);
    if(!course||!purchasable(course))throw new HttpError(409,"As inscrições ainda não estão abertas.");
    if(hasAccess(db,user.id,courseId))throw new HttpError(409,"Este curso já está disponível na sua área do aluno.");
    const coupon=code?db.coupons.find(c=>c.id===code&&c.active&&(!c.expires||Date.parse(c.expires)>Date.now())):undefined;
    if(code&&!coupon)throw new HttpError(400,"Cupom inválido ou expirado.");
    const amount=Math.max(1,Math.round(price(course)*(100-(coupon?.percent??0))/100));
    const order={id:randomUUID(),userId:user.id,courseId,amount,status:"pending",created:new Date().toISOString()};
    db.orders.push(order);
    return {...order,title:course.title,installments:course.installments};
  });
  const base=process.env.APP_URL?.replace(/\/$/,"");
  try{
    const preference=await mercado("/checkout/preferences",{
      items:[{id:courseId,title:order.title,quantity:1,currency_id:"BRL",unit_price:order.amount/100}],
      payer:{email:user.email},external_reference:order.id,
      notification_url:base+"/api/webhook?source_news=webhooks",
      back_urls:{success:base+"/aluno?pagamento=retorno",pending:base+"/aluno?pagamento=pendente",failure:base+"/aluno?pagamento=falhou"},
      payment_methods:{installments:order.installments},
      expires:true,expiration_date_to:new Date(Date.now()+3600000).toISOString()
    });
    const url=sandbox()?preference.sandbox_init_point:preference.init_point;
    if(typeof url!=="string"||new URL(url).protocol!=="https:")throw new HttpError(502,"Link de pagamento indisponível.");
    return {url};
  }catch(error){
    await writeDB(db=>{const saved=db.orders.find(o=>o.id===order.id);if(saved&&saved.status==="pending")saved.status="checkout_error"});
    throw error;
  }
}
export async function webhook(request:Request){
  const url=new URL(request.url);
  const id=url.searchParams.get("data.id")??"";
  const requestId=request.headers.get("x-request-id")??"";
  if(!/^\d+$/.test(id)||!validSignature(id,requestId,request.headers.get("x-signature")??"",process.env.MP_WEBHOOK_SECRET??"")){
    throw new HttpError(401,"Assinatura inválida.");
  }
  const payment=await mercado("/v1/payments/"+id);
  if(String(payment.id)!==id||payment.currency_id!=="BRL"||payment.live_mode!==!sandbox())throw new HttpError(400,"Pagamento incompatível.");
  if(process.env.MP_COLLECTOR_ID&&String(payment.collector_id)!==process.env.MP_COLLECTOR_ID)throw new HttpError(400,"Recebedor incompatível.");
  const notification=await writeDB(db=>{
    const order=db.orders.find(o=>o.id===payment.external_reference);
    if(!order||Math.round(payment.transaction_amount*100)!==order.amount)return;
    const updated=String(payment.date_last_updated??"");
    if(order.paymentId===id&&order.updated&&updated<=order.updated)return;
    const status=eligibleStatus(payment.status,Number(payment.transaction_amount_refunded??0));
    if(order.paymentId&&order.paymentId!==id&&((status!=="approved")||order.status==="approved"))return;
    const approved=status==="approved"&&order.status!=="approved";
    order.paymentId=id;
    order.updated=updated;
    order.status=status;
    if(approved){
      const user=db.users.find(u=>u.id===order.userId);
      if(user)return {email:user.email,courseId:order.courseId};
    }
  });
  if(notification&&mailReady()){
    const link=new URL("/aluno",process.env.APP_URL);
    link.searchParams.set("curso",notification.courseId);
    try{await sendMail(notification.email,"Seu curso está disponível | Vision Code Academy","Pagamento confirmado. Entre com a conta usada na compra para acessar as aulas: "+link)}
    catch{console.error("Academy: falha no envio da confirmação de compra.")}
  }
  return {ok:true};
}
