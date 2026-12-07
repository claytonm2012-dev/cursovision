"use client";
import {useEffect,useRef,useState} from "react";
import {Monitor,UserRound} from "lucide-react";
import {api,Field,Notice} from "../../forms";
import {productionStatuses,recordingChecklist,sceneFields,type Production,type Scene} from "../../../lib/muse/production";

function Teleprompter({script}:{script:string}){
  const viewport=useRef<HTMLDivElement>(null);
  const [playing,setPlaying]=useState(false);
  const [speed,setSpeed]=useState(42);
  useEffect(()=>{
    const node=viewport.current;
    if(!node||!playing)return;
    let frame=0,previous=performance.now(),position=node.scrollTop;
    function tick(now:number){
      if(!node)return;
      position+=speed*Math.min(now-previous,64)/1000;
      previous=now;
      node.scrollTop=position;
      if(position>=node.scrollHeight-node.clientHeight)setPlaying(false);
      else frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
    return ()=>cancelAnimationFrame(frame);
  },[playing,speed]);
  return <section>
    <h3>Teleprompter</h3>
    <div className="muse-prompter" ref={viewport} tabIndex={0} aria-label="Texto do teleprompter">
      {script||"Escreva o roteiro para iniciar a leitura."}
    </div>
    <div className="row">
      <button type="button" className="button mini" disabled={!script.trim()} onClick={()=>setPlaying(!playing)}>{playing?"Pausar":"Iniciar leitura"}</button>
      <button type="button" className="button outline mini" onClick={()=>{setPlaying(false);if(viewport.current)viewport.current.scrollTop=0}}>Voltar ao início</button>
      <Field label={`Velocidade · ${speed} px/s`}><input type="range" min="12" max="150" value={speed} onChange={event=>setSpeed(Number(event.target.value))}/></Field>
    </div>
  </section>;
}

const blankScene:Scene={t:"",type:"",typeLabel:"",fala:"",quad:"",tela:"",texto:"",anim:"",trans:"",sfx:""};
export function StudioEditor({title,duration,initial}:{title:string;duration:string;initial:Production}){
  const [draft,setDraft]=useState(initial);
  const [notice,setNotice]=useState({message:"",error:false});
  const [busy,setBusy]=useState(false);
  const patch=(fields:Partial<Production>)=>setDraft(value=>({...value,...fields}));
  const board=draft.board;
  async function save(){
    setBusy(true);
    try{
      const {revision}=await api("studio",draft);
      patch({revision});
      setNotice({message:"Produção salva.",error:false});
    }
    catch(error){setNotice({message:(error as Error).message,error:true})}
    finally{setBusy(false)}
  }
  return <div className="panel form-grid">
    <span className="eyebrow">Produção {duration&&"· "+duration+" · 9:16"}</span>
    <h2>{title}</h2>
    <Teleprompter script={draft.script}/>
    <Field label="Status de produção"><select value={draft.status} onChange={event=>patch({status:event.target.value as Production["status"]})}>
      {productionStatuses.map(status=><option key={status} value={status}>{status[0].toUpperCase()+status.slice(1)}</option>)}
    </select></Field>
    <fieldset className="muse-checklist"><legend>Checklist de gravação e revisão</legend>
      {recordingChecklist.map(([key,label])=><label key={key} className="row"><input type="checkbox" checked={draft.checklist.includes(key)}
        onChange={event=>patch({checklist:event.target.checked?[...draft.checklist,key]:draft.checklist.filter(value=>value!==key)})}/>{label}</label>)}
    </fieldset>
    {([["hook","Gancho"],["script","Roteiro completo da fala"],["cta","Chamada para ação"],["caption","Legenda para publicação"],["cover","Sugestão de capa"]] as const).map(([key,label])=>
      <Field key={key} label={label}><textarea value={draft[key]} onChange={event=>patch({[key]:event.target.value})}/></Field>)}
    {board?<section className="form-grid">
      <h3>Storyboard</h3>
      <div className="muse-scenes">{board.scenes.map((scene,index)=><details className="admin-item muse-scene" key={index}>
        <summary><span>{scene.t} · {scene.typeLabel||"Nova cena"}</span>
          <span className="muse-frame" data-plan={scene.type}>
            <span className="muse-frame-layout" aria-hidden="true">
              {scene.type!=="rosto"&&<Monitor/>}
              {scene.type!=="tela"&&<UserRound/>}
            </span>
            <strong>{scene.texto}</strong>
          </span>
        </summary>
        <Field label="Composição do quadro"><select value={scene.type} onChange={event=>patch({board:{...board,scenes:board.scenes.map((value,i)=>i===index?{...value,type:event.target.value}:value)}})}>
          <option value="">Selecionar</option><option value="rosto">Rosto</option><option value="tela">Tela</option><option value="split">Rosto e tela</option>
        </select></Field>
        {sceneFields.map(([key,label])=><Field key={key} label={label}><textarea value={scene[key]}
          onChange={event=>patch({board:{...board,scenes:board.scenes.map((value,i)=>i===index?{...value,[key]:event.target.value}:value)}})}/></Field>)}
        <button type="button" className="button outline mini" onClick={()=>patch({board:{...board,scenes:board.scenes.filter((_,i)=>i!==index)}})}>Remover cena</button>
      </details>)}</div>
      <button type="button" className="button outline mini" onClick={()=>patch({board:{...board,scenes:[...board.scenes,blankScene]}})}>Adicionar cena</button>
      <Field label="Direção de edição (uma instrução por linha)"><textarea value={board.dir.join("\n")}
        onChange={event=>patch({board:{...board,dir:event.target.value.split("\n")}})}/></Field>
    </section>:<button type="button" className="button outline mini" onClick={()=>patch({board:{dir:[],scenes:[blankScene]}})}>Criar storyboard</button>}
    <div className="row"><button type="button" className="button" disabled={busy} onClick={save}>{busy?"Salvando…":"Salvar produção"}</button><Notice {...notice}/></div>
  </div>;
}
