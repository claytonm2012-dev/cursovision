"use client";
import {useEffect,useRef,useState} from "react";
import type {FormEvent} from "react";
import {useRouter} from "next/navigation";
import {Field,Notice,api} from "../forms";

export function CopyPrompt({text}:{text:string}){
  const [status,setStatus]=useState("");
  async function copy(){
    try{await navigator.clipboard.writeText(text);setStatus("Prompt copiado.")}
    catch{
      const field=document.createElement("textarea");
      field.value=text;
      field.readOnly=true;
      field.style.cssText="position:fixed;top:0;left:0;opacity:0;font-size:16px";
      const focus=document.activeElement;
      document.body.appendChild(field);
      field.select();
      field.setSelectionRange(0,text.length);
      try{setStatus(document.execCommand("copy")?"Prompt copiado.":"Selecione o texto para copiar.")}
      catch{setStatus("Selecione o texto para copiar.")}
      finally{field.remove();if(focus instanceof HTMLElement)focus.focus()}
    }
  }
  return <div className="row"><button className="button outline mini" onClick={copy}>Copiar prompt</button><span role="status">{status}</span></div>;
}

export function LessonActions({courseId,lessonId,done,favorite,hasVideo=true,embed,external=false}:{courseId:string;lessonId:string;done:boolean;favorite:boolean;hasVideo?:boolean;embed?:string;external?:boolean}){
  const router=useRouter();
  const [message,setMessage]=useState("");
  const [busy,setBusy]=useState(false);
  const tracked=useRef(false);
  const videoUrl="/api/video?course="+courseId+"&id="+lessonId;
  async function update(value:{done?:boolean;favorite?:boolean},refresh=true){
    setMessage("");if(refresh)setBusy(true);
    try{await api("progress",{courseId,lessonId,...value});if(refresh)router.refresh()}
    catch(error){setMessage((error as Error).message)}
    finally{if(refresh)setBusy(false)}
  }
  return <>{!hasVideo?<div className="muse-video-pending" role="status"><strong>Vídeo em breve</strong><p>A gravação será adicionada a esta aula.</p></div>:
    embed?<iframe className="player muse-embed" title="Vídeo da aula" src={embed} loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen/>:
    <video className="player" aria-label="Vídeo da aula" controls playsInline preload="metadata" src={videoUrl} onPlay={()=>{if(!tracked.current){tracked.current=true;void update({},false)}}}/>}
  {external&&<p><a href={videoUrl} target="_blank" rel="noreferrer">Abrir vídeo no provedor</a></p>}
  <div className="row"><button disabled={busy} className="button mini" onClick={()=>update({done:!done})}>{done?"Marcar como pendente":"Concluir aula"}</button><button disabled={busy} className="button outline mini" onClick={()=>update({favorite:!favorite})}>{favorite?"Remover dos favoritos":"Salvar nos favoritos"}</button></div><Notice message={message} error/></>;
}
export function Profile({name,email}:{name:string;email:string}){
  const router=useRouter();const [status,setStatus]=useState({message:"",error:false});
  async function save(e:FormEvent<HTMLFormElement>){
    e.preventDefault();
    try{await api("profile",{name:new FormData(e.currentTarget).get("name")});setStatus({message:"Perfil atualizado.",error:false});router.refresh()}
    catch(error){setStatus({message:(error as Error).message,error:true})}
  }
  return <div className="panel"><h2>Meu perfil</h2><form onSubmit={save}><Field label="Nome"><input name="name" defaultValue={name} minLength={2} required/></Field><Field label="E-mail"><input type="email" value={email} readOnly/></Field><Notice {...status}/><button className="button">Salvar perfil</button></form></div>;
}
export function Print(){return <button className="button no-print" onClick={()=>print()}>Imprimir ou salvar PDF</button>}
export function Cover(){
  const canvas=useRef<HTMLCanvasElement>(null);
  const image=useRef<HTMLImageElement|null>(null);
  const [title,setTitle]=useState("IDEIAS EM\nMOVIMENTO");
  const [color,setColor]=useState("#ffd23d");
  const [background,setBackground]=useState("#2340e0");
  const [font,setFont]=useState("Lilita");
  const [element,setElement]=useState("Anéis");
  const [safe,setSafe]=useState(true);
  const [revision,setRevision]=useState(0);
  const [error,setError]=useState("");
  useEffect(()=>{
    const ctx=canvas.current?.getContext("2d");
    if(!ctx)return;
    let live=true;
    async function draw(){
      await document.fonts.load("96px "+font);
      if(!live||!ctx)return;
      ctx.fillStyle=background;ctx.fillRect(0,0,1080,1920);
      const visual=image.current;
      if(visual){
        const scale=Math.max(1080/visual.width,1920/visual.height);
        ctx.drawImage(visual,(1080-visual.width*scale)/2,(1920-visual.height*scale)/2,visual.width*scale,visual.height*scale);
        ctx.fillStyle="#070d2e88";ctx.fillRect(0,0,1080,1920);
      }
      ctx.strokeStyle=color;ctx.lineWidth=8;
      if(element==="Anéis"){
        for(let i=0;i<4;i++){ctx.beginPath();ctx.ellipse(540,910,280+i*75,450+i*85,.45,0,2*Math.PI);ctx.stroke()}
      }
      if(element==="Moldura"){ctx.strokeRect(80,280,920,1360);ctx.strokeRect(106,306,868,1308)}
      const lines=title.slice(0,100).split("\n").flatMap(line=>line.match(/.{1,22}/g)??[""]).slice(0,8);
      ctx.font="96px "+font;ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle=color;
      ctx.shadowColor="#0008";ctx.shadowBlur=20;
      lines.forEach((line,i)=>ctx.fillText(line,540,960+(i-(lines.length-1)/2)*102,880));
      ctx.shadowBlur=0;
    }
    void draw();
    return ()=>{live=false};
  },[title,color,background,font,element,revision]);
  function exportPNG(){
    canvas.current?.toBlob(blob=>{
      if(!blob)return;
      const url=URL.createObjectURL(blob),link=document.createElement("a");
      link.href=url;link.download="capa-motion-ai.png";link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
    });
  }
  return <div className="panel"><h2>Gerador de capas</h2><div className="cover-grid"><div className="form-grid">
    <Field label="Imagem de fundo"><input type="file" accept="image/*" onChange={e=>{
      const file=e.target.files?.[0];
      if(!file)return;
      if(file.size>15_000_000){setError("Escolha uma imagem de até 15 MB.");return}
      setError("");
      const url=URL.createObjectURL(file),next=new Image();
      next.onload=()=>{image.current=next;setRevision(r=>r+1);URL.revokeObjectURL(url)};
      next.onerror=()=>{setError("Não foi possível abrir a imagem.");URL.revokeObjectURL(url)};
      next.src=url;
    }}/></Field><Notice message={error} error/>
    {revision>0&&<button className="text-button" onClick={()=>{image.current=null;setRevision(0)}}>Remover imagem</button>}
    <Field label="Título"><textarea value={title} maxLength={100} onChange={e=>setTitle(e.target.value)}/></Field>
    <Field label="Fonte"><select value={font} onChange={e=>setFont(e.target.value)}><option value="Lilita">Lilita One</option><option value="Bricolage">Bricolage Grotesque</option><option value="serif">Serifada</option></select></Field>
    <div className="row"><Field label="Cor do título"><input type="color" value={color} onChange={e=>setColor(e.target.value)}/></Field><Field label="Cor do fundo"><input type="color" value={background} onChange={e=>setBackground(e.target.value)}/></Field></div>
    <Field label="Elemento gráfico"><select value={element} onChange={e=>setElement(e.target.value)}><option>Anéis</option><option>Moldura</option><option>Nenhum</option></select></Field>
    <label className="row"><input type="checkbox" checked={safe} onChange={e=>setSafe(e.target.checked)}/> Mostrar área segura</label>
    <button className="button" onClick={exportPNG}>Exportar PNG · 1080 × 1920</button></div>
    <div style={{position:"relative"}}><canvas aria-label="Prévia da capa de Reels" ref={canvas} width={1080} height={1920}/>{safe&&<div aria-hidden="true" style={{position:"absolute",inset:"17% 9%",pointerEvents:"none",border:"1px dashed white"}}/>}</div></div></div>;
}
