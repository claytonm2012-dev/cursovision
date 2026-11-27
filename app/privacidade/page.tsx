import {readCatalog} from "../../lib/store";
export const dynamic="force-dynamic";
export default async function Page(){
  const {site}=await readCatalog();
  return <section className="panel-page"><div className="shell"><article className="panel"><h1>Privacidade</h1><p>A Vision Code Academy usa nome e e-mail para autenticar sua conta, associar compras e responder às solicitações de suporte. Registra pedidos, acessos e progresso para entregar o treinamento e manter o histórico.</p><p>Os dados do cartão e do Pix são tratados no checkout do Mercado Pago. A Academy recebe o identificador, o valor e o status do pagamento.</p><p>O cookie de sessão mantém sua conta conectada. Ao sair, ele é removido deste navegador.</p>{site.support&&<p>Para solicitar acesso, correção ou exclusão de seus dados, escreva para <a href={"mailto:"+site.support}>{site.support}</a>.</p>}</article></div></section>;
}
