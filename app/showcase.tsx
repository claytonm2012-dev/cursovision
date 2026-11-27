"use client";
import {useEffect,useRef,useState} from "react";
import Link from "next/link";
import Image from "next/image";
import dynamic from "next/dynamic";
import gsap from "gsap";
import {ScrollTrigger} from "gsap/ScrollTrigger";
import {ArrowDown,Play,ScanLine,AudioLines,Clapperboard,WandSparkles,MoveHorizontal,ChevronLeft,ChevronRight,Film,Box,Type,Smartphone,Package,Building2,BookOpen,Megaphone,UserRound,EyeOff} from "lucide-react";
gsap.registerPlugin(ScrollTrigger);
const words=["GRAVE.","CRIE.","ANIME.","TRANSFORME."];
const Orbit=dynamic(()=>import("./orbit"),{ssr:false});
export function Hero({headline,subtitle}:{headline:string;subtitle:string}){
  const ref=useRef<HTMLElement>(null);
  const [paused,setPaused]=useState(false);
  useEffect(()=>{
    if(!ref.current)return;
    const scope=gsap.context(()=>{
      const media=gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)",()=>{
        if(!paused){
          const sequence=gsap.timeline({repeat:-1});
          words.forEach((_,i)=>{
            const word=".word-"+i;
            sequence.fromTo(word,{autoAlpha:0},{autoAlpha:1,duration:.01})
              .fromTo(word+" span",{yPercent:105,rotateX:-50,scale:.85},{yPercent:0,rotateX:0,scale:1,stagger:.038,duration:.65,ease:"back.out(1.25)"})
              .to(word,{autoAlpha:0,y:-25,duration:.3},"+=1.35").set(word,{y:0});
          });
        }
        gsap.to(".hero-picture",{scale:1.23,yPercent:12,ease:"none",scrollTrigger:{trigger:ref.current,start:"top top",end:"bottom top",scrub:true}});
      });
      return ()=>media.revert();
    },ref);
    return ()=>scope.revert();
  },[paused]);
  return <section className="hero" ref={ref}>
    <div className="hero-picture"><Image src="/brand/eye.webp" alt="" fill priority sizes="100vw"/></div>
    <div className="hero-grid" aria-hidden="true"/>
    <div className="hero-overlay"/>
    {!paused&&<Orbit/>}
    <div className="hero-meta shell"><span><ScanLine size={17}/> VISION CODE ACADEMY</span><span><i/> MOTION AI</span></div>
    <div className="hero-center shell"><div className="kinetic" aria-hidden="true">{words.map((word,i)=><div key={word} className={"kinetic-word word-"+i}>{Array.from(word).map((char,j)=><span key={j}>{char}</span>)}</div>)}</div>
      <h1>{headline}</h1><p>{subtitle}</p>
      <div className="hero-actions"><Link href="#oferta" className="button">Quero aprender</Link><Link href="#estilos" className="button outline"><Play size={16}/> Veja o que você pode criar</Link></div>
    </div>
    <div className="hero-bottom shell"><a href="#metodo" aria-label="Explore o método"><ArrowDown size={19}/></a><span><AudioLines size={20}/> EDIÇÃO · MOTION · IA</span><button className="motion-toggle" onClick={()=>setPaused(v=>!v)} aria-pressed={paused}>{paused?"Animar título":"Pausar título"}</button></div>
  </section>;
}
const steps=[
  {title:"Tudo começa com uma ideia.",tag:"GRAVAÇÃO",description:"Importe a gravação e escolha o que precisa ficar na história."},
  {title:"Dê o comando.",tag:"INTELIGÊNCIA ARTIFICIAL",description:"Descreva o ritmo, as legendas, os cortes e a direção visual."},
  {title:"Construa o movimento.",tag:"TRANSFORMAÇÃO",description:"Retire pausas, destaque palavras e organize os efeitos na timeline."},
  {title:"Da gravação ao impacto.",tag:"RESULTADO",description:"Explore como a edição altera a leitura, o ritmo e a ênfase."}
];
const prompt="Transforme essa gravação em um vídeo publicitário profissional, remova as pausas, adicione legendas animadas, efeitos sonoros e Motion Design.";
export function Story({original,edited}:{original:string;edited:string}){
  const ref=useRef<HTMLElement>(null);
  const [step,setStep]=useState(0);
  const [compare,setCompare]=useState(50);
  const comparison=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    if(!ref.current||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    const controls=ref.current.querySelectorAll(".story-step");
    const triggers=Array.from(controls).map((element,i)=>ScrollTrigger.create({
      trigger:element,start:"top 72%",end:"bottom 50%",onEnter:()=>setStep(i),onEnterBack:()=>setStep(i)
    }));
    return ()=>triggers.forEach(t=>t.kill());
  },[]);
  const real=!!(original&&edited);
  const baseVideo=real?original:"/demos/vision-code.mp4";
  const finalVideo=real?edited:"/demos/vision-cut.mp4";
  async function playPair(){
    const clips=Array.from(comparison.current?.querySelectorAll("video")??[]);
    if(clips.some(clip=>!clip.paused)){clips.forEach(clip=>clip.pause());return}
    clips.forEach(clip=>{clip.currentTime=0});
    const status=await Promise.allSettled(clips.map(clip=>clip.play()));
    if(status.some(outcome=>outcome.status==="rejected"))clips.forEach(clip=>clip.pause());
  }
  return <section className="section story" id="metodo" ref={ref}><div className="shell"><span className="eyebrow"><Clapperboard size={17}/> O MÉTODO EM MOVIMENTO</span><h2>O CORTE MUDA<br/><em>TUDO.</em></h2><div className="story-grid">
    <div className="workstation"><div className="window"><span className="window-dots"><i/><i/><i/></span><span>{real?"ESTÚDIO DE EDIÇÃO":"DEMONSTRAÇÃO DO MÉTODO"}</span><ScanLine size={17}/></div>
    <div className={"stage stage-"+step}>
      {step===1?<div className="prompt"><WandSparkles size={25}/><strong>Comando de edição</strong><p>{prompt}</p></div>:step===3?<div className="compare-videos" ref={comparison}><video src={finalVideo} playsInline muted preload="metadata"/><video src={baseVideo} playsInline muted preload="metadata" style={{clipPath:"inset(0 "+(100-compare)+"% 0 0)"}}/></div>:step===0?<video src={baseVideo} poster="/brand/eye.webp" controls playsInline preload="none"/>:<>
        <Image src="/brand/eye.webp" alt="" fill sizes="(max-width:740px) 100vw, 640px"/>
        <div className="edit-treatment"><span>DÊ <b>MOVIMENTO.</b></span></div>
      </>}
      {step===3&&<div className="wipe" style={{left:compare+"%"}}><MoveHorizontal size={19}/></div>}
    </div>
    {step===3?<div className="slider"><button type="button" className="button outline mini" onClick={playPair}>Play / pausa</button><span>{real?"Original":"Trecho base"}</span><input aria-label="Comparar original e edição" type="range" min="0" max="100" value={compare} onChange={e=>setCompare(+e.target.value)}/><span>Editado</span></div>:<div className={"timeline track-"+step} aria-hidden="true"><span/><span/><span/><span/><span/><i/></div>}
    </div>
    <div className="story-steps">{steps.map((item,i)=><button key={item.tag} className={"story-step "+(step===i?"selected":"")} aria-pressed={step===i} onClick={()=>setStep(i)}><span className="step-number">0{i+1}</span><span><span className="eyebrow">{item.tag}</span><strong>{item.title}</strong><span>{item.description}</span></span></button>)}</div>
  </div></div></section>;
}
const gallery=[
  ["Rosto e legendas","Marque as palavras-chave com legendas animadas e preserve as pausas de intenção.",UserRound],
  ["Vídeo sem aparecer","Monte a narrativa com planos de detalhe, locução e elementos gráficos.",EyeOff],
  ["Comercial para empresas","Abra com o problema, mostre o serviço e encerre com uma chamada clara.",Clapperboard],
  ["Tipografia cinética","Sincronize palavras com a locução e use escala para marcar a virada.",Type],
  ["Motion Design 3D","Anime um objeto em órbita e crie profundidade com luz lateral.",Box],
  ["Apresentação de aplicativos","Faça a câmera acompanhar três ações essenciais dentro da interface.",Smartphone],
  ["Vídeos de produtos","Mostre textura, uso e acabamento em planos curtos com cortes alinhados à trilha.",Package],
  ["Vídeos institucionais","Combine planos de operação e equipe com uma mensagem central.",Building2],
  ["Reels educativos","Apresente uma pergunta, três passos e uma conclusão visual.",BookOpen],
  ["Anúncios publicitários","Teste duas aberturas e preserve a mesma mensagem e chamada final.",Megaphone]
] as const;
export function Gallery(){
  const viewport=useRef<HTMLDivElement>(null);
  const section=useRef<HTMLElement>(null);
  const [playing,setPlaying]=useState<number|null>(null);
  useEffect(()=>{
    const area=viewport.current;
    if(!area||!section.current)return;
    const state={x:0};
    const media=gsap.matchMedia();
    media.add("(min-width: 1000px) and (prefers-reduced-motion: no-preference)",()=>{
      const tween=gsap.to(state,{x:1,ease:"none",onUpdate:()=>{
        area.scrollLeft=state.x*(area.scrollWidth-area.clientWidth);
      },scrollTrigger:{trigger:section.current,start:"top top",end:"+=1100",scrub:.25,pin:true,invalidateOnRefresh:true}});
      return ()=>{tween.scrollTrigger?.kill();tween.kill()};
    });
    return ()=>media.revert();
  },[]);
  return <section id="estilos" className="section gallery" ref={section}><div className="shell"><div className="gallery-head"><div><span className="eyebrow"><Film size={17}/> ESTILOS DE EDIÇÃO</span><h2>UM MÉTODO.<br/><em>VÁRIOS ESTILOS.</em></h2></div><div className="controls"><button aria-label="Estilo anterior" onClick={()=>viewport.current?.scrollBy({left:-350,behavior:"smooth"})}><ChevronLeft/></button><button aria-label="Próximo estilo" onClick={()=>viewport.current?.scrollBy({left:350,behavior:"smooth"})}><ChevronRight/></button></div></div>
    <div className="gallery-track" ref={viewport}>{gallery.map(([title,example,Icon],i)=><article className={"format format-"+i} key={title}><div className="format-art">
      {playing===i?<video src={i===7?"/demos/vision-code.mp4":"/demos/style-"+i+".mp4"} controls autoPlay playsInline preload="none" aria-label={"Demonstração de "+title}/>:<><div className="format-orbit"/><Icon size={69}/><button aria-label={"Reproduzir demonstração de "+title} onClick={()=>setPlaying(i)}><Play size={19} fill="currentColor"/></button></>}
    </div><h3>{title}</h3><p>{example}</p></article>)}</div><p className="fine">Pré-visualizações gráficas do Motion AI e um trecho de produção da Vision Code em Vídeos institucionais.</p>
  </div></section>;
}
