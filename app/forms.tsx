"use client";
import {cloneElement,useId,useState} from "react";
import type {FormEvent,ReactElement} from "react";
import {useRouter} from "next/navigation";
export async function api(action:string,body:object){
  const file=body instanceof FormData;
  const response=await fetch("/api/"+action,{
    method:"POST",headers:file?undefined:{"Content-Type":"application/json"},body:file?body:JSON.stringify(body)
  });
  const data=await response.json();
  if(!response.ok)throw new Error(data.error??"Operação indisponível.");
  return data;
}
export function Field({label,children}:{label:string;children:ReactElement<{"aria-labelledby"?:string}>}){
  const labelId=useId();
  return <label className="field"><span id={labelId}>{label}</span>{cloneElement(children,{"aria-labelledby":labelId})}</label>;
}
export function Notice({message,error}:{message:string;error?:boolean}){
  return message?<p className={error?"error":"success"} role={error?"alert":"status"}>{message}</p>:null;
}
export function Account({mode,next,token}:{mode:string;next:string;token:string}){
  const router=useRouter();
  const [kind,setKind]=useState(mode);
  const [status,setStatus]=useState({message:"",error:false});
  const [busy,setBusy]=useState(false);
  const reset=kind==="reset",recover=kind==="recover",register=kind==="register",setup=kind==="setup";
  async function submit(e:FormEvent<HTMLFormElement>){
    e.preventDefault();
    setStatus({message:"",error:false});setBusy(true);
    try{
      const data=Object.fromEntries(new FormData(e.currentTarget));
      const result=await api(setup?"register":kind,reset?{...data,token}:data);
      if(recover)setStatus({message:"Se a conta existir, você receberá as instruções por e-mail.",error:false});
      else if(reset){setKind("login");setStatus({message:"Senha atualizada. Entre para continuar.",error:false})}
      else{router.push(result.role==="admin"&&next==="/aluno"?"/admin":next);router.refresh()}
    }catch(error){setStatus({message:(error as Error).message,error:true})}
    finally{setBusy(false)}
  }
  function change(value:string){setKind(value);setStatus({message:"",error:false})}
  return <div className="panel narrow">
    <span className="eyebrow">VISION CODE ACADEMY</span>
    <h1>{setup?"Configurar administração":reset?"Nova senha":recover?"Recuperar senha":register?"Criar conta":"Entrar"}</h1>
    <form key={kind} onSubmit={submit}>
      {(register||setup)&&<Field label="Nome"><input name="name" required autoComplete="name"/></Field>}
      {!reset&&<Field label="E-mail"><input name="email" type="email" required autoComplete="email"/></Field>}
      {!recover&&<Field label={reset?"Nova senha":"Senha"}><input name="password" type="password" required minLength={8} autoComplete={register||setup||reset?"new-password":"current-password"}/></Field>}
      {setup&&<Field label="Código de configuração"><input name="setup" type="password" required autoComplete="off"/></Field>}
      <Notice {...status}/><button className="button" disabled={busy}>{busy?"Aguarde…":reset?"Alterar senha":recover?"Enviar instruções":register||setup?"Criar conta":"Entrar"}</button>
    </form>
    {!setup&&<div className="switches" style={{marginTop:16}}>{kind!=="login"&&<button className="text-button" onClick={()=>change("login")}>Entrar</button>}{!register&&<button className="text-button" onClick={()=>change("register")}>Criar conta</button>}{!recover&&<button className="text-button" onClick={()=>change("recover")}>Esqueci a senha</button>}</div>}
  </div>;
}
export function Logout(){
  const router=useRouter();
  const [message,setMessage]=useState("");
  async function exit(){
    try{await api("logout",{});router.push("/conta");router.refresh()}catch(error){setMessage((error as Error).message)}
  }
  return <div><button className="button outline mini" onClick={exit}>Sair</button><Notice message={message} error/></div>;
}
export function CheckoutForm({courseId}:{courseId:string}){
  const [message,setMessage]=useState("");
  const [busy,setBusy]=useState(false);
  async function pay(event:FormEvent<HTMLFormElement>){
    event.preventDefault();setBusy(true);setMessage("");
    const code=String(new FormData(event.currentTarget).get("code")??"");
    try{location.assign((await api("checkout",{courseId,code})).url)}
    catch(error){setMessage((error as Error).message);setBusy(false)}
  }
  return <form onSubmit={pay}><Field label="Cupom (opcional)"><input name="code" maxLength={80}/></Field><Notice message={message} error/><button disabled={busy} className="button">{busy?"Abrindo checkout…":"Pagar no Mercado Pago"}</button></form>;
}
