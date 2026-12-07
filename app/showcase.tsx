"use client";
import {useEffect,useRef,useState} from "react";
import type {ReactNode,SyntheticEvent} from "react";
import Link from "next/link";
import gsap from "gsap";
import {ScrollTrigger} from "gsap/ScrollTrigger";
import {ArrowDown,Play,Pause,ScanLine,AudioLines,Clapperboard,ChevronLeft,ChevronRight,Film,Box,Type,Smartphone,Package,Building2,BookOpen,Megaphone,UserRound,EyeOff,Volume2,VolumeX} from "lucide-react";
gsap.registerPlugin(ScrollTrigger);
const words=["GRAVE.","CRIE.","ANIME.","TRANSFORME."];
export function Hero({headline,subtitle}:{headline:string;subtitle:string}){
  const ref=useRef<HTMLElement>(null);
  const animation=useRef<gsap.core.Timeline|null>(null);
  const [paused,setPaused]=useState(false);
  useEffect(()=>{
    if(!ref.current)return;
    const media=gsap.matchMedia(ref);
    media.add("(prefers-reduced-motion: no-preference)",()=>{
      const titles=gsap.utils.toArray<HTMLElement>(".kinetic-word",ref.current);
      const sequence=gsap.timeline({repeat:-1,repeatDelay:2.1});
      animation.current=sequence;
      titles.forEach((title,i)=>{
        const at=i*2.8;
        sequence.set(titles,{visibility:(index:number)=>index===i?"visible":"hidden",immediateRender:false},at)
          .fromTo(title.children,{yPercent:18,rotateX:-24},{yPercent:0,rotateX:0,stagger:.025,duration:.45,ease:"power2.out",immediateRender:false},at);
      });
      return ()=>{animation.current=null};
    });
    return ()=>media.revert();
  },[]);
  function toggleAnimation(){
    animation.current?.paused(!paused);
    setPaused(!paused);
  }
  return <section id="motion-design" className="hero" ref={ref}>
    <div className="hero-overlay"/>
    <div className="hero-meta shell"><span><ScanLine size={17}/> EDIÇÃO COM IA</span><span><i/> MOTION AI</span></div>
    <div className="hero-center shell"><div className="kinetic" aria-hidden="true">{words.map((word,i)=><div key={word} className={"kinetic-word word-"+i}>{Array.from(word).map((char,j)=><span key={j}>{char}</span>)}</div>)}</div>
      <h1>{headline}</h1><p>{subtitle}</p>
      <div className="hero-actions"><Link href="#oferta" className="button">Quero aprender</Link><Link href="#estilos" className="button outline"><Play size={16}/> Veja o que você pode criar</Link></div>
    </div>
    <div className="hero-bottom shell"><a href="#metodo" aria-label="Explore o método"><ArrowDown size={19}/></a><span><AudioLines size={20}/> EDIÇÃO · MOTION · IA</span><button className="motion-toggle" onClick={toggleAnimation} aria-pressed={paused}>{paused?"Animar título":"Pausar título"}</button></div>
  </section>;
}
const steps=[
  {title:"Tudo começa com uma ideia.",tag:"GRAVAÇÃO",description:"Importe a gravação e escolha o que precisa ficar na história."},
  {title:"Dê o comando.",tag:"INTELIGÊNCIA ARTIFICIAL",description:"Descreva o ritmo, as legendas, os cortes e a direção visual."},
  {title:"Construa o movimento.",tag:"TRANSFORMAÇÃO",description:"Retire pausas, destaque palavras e organize os efeitos na timeline."},
  {title:"Da gravação ao impacto.",tag:"RESULTADO",description:"Explore como a edição altera a leitura, o ritmo e a ênfase."}
];
const prompt="Transforme essa gravação em um vídeo publicitário profissional, remova as pausas, adicione legendas animadas, efeitos sonoros e Motion Design.";
const methodReferences=[
  {file:"comando-ia",title:"Do comando à animação",detail:"Veja como um pedido curto descreve o tema e o formato de um vídeo explicativo."},
  {file:"fluxo-edicao",title:"Edição assistida por IA",detail:"Observe como a referência apresenta etapas de edição com texto, interface e exemplos."}
];
const styleReferences=[
  {file:"narrativa-2d",title:"Narrativa em animação 2D",detail:"Compare enquadramentos e movimentos de câmera para contar uma história."},
  {file:"camera-rally",title:"Movimentos de câmera em ação",detail:"Veja como POV, planos baixos e câmera de acompanhamento mudam a sensação de velocidade."},
  {file:"estilos-animacao",title:"Estilos de animação",detail:"Compare diferentes direções visuais em cenas curtas."},
  {file:"motion-interface",title:"Motion para interfaces",detail:"Observe como transições e mudanças de escala conduzem o olhar entre telas."}
];
export function MotionMedia({children}:{children:ReactNode}){
  function quietOtherVideos(event:SyntheticEvent<HTMLDivElement>){
    const clip=event.target;
    if(!(clip instanceof HTMLVideoElement)||(event.type==="volumechange"&&clip.muted))return;
    event.currentTarget.querySelectorAll("video").forEach(other=>{
      if(other===clip)return;
      other.muted=true;
      if(!other.paused)other.pause();
    });
  }
  return <div className="motion-media" onPlayCapture={quietOtherVideos} onVolumeChangeCapture={quietOtherVideos}>{children}</div>;
}
function ReferenceClips({title,clips}:{title:string;clips:typeof methodReferences}){
  const [volumes,setVolumes]=useState<Record<string,number>>({});
  const [active,setActive]=useState<string|null>(null);
  const videos=useRef<Record<string,HTMLVideoElement|null>>({});
  return <section className="reference-clips" aria-label={title}>
    <h3>{title}</h3>
    <div className="reference-grid">{clips.map(clip=>{
      const source="/demos/referencias/"+clip.file;
      const volume=volumes[clip.file]??0;
      function changeVolume(value:number){
        const video=videos.current[clip.file];
        if(!video)return;
        video.volume=value/100;
        video.muted=value===0;
        setVolumes(previous=>({...previous,[clip.file]:value}));
      }
      return <article key={clip.file} className="reference-clip">
        <div className="reference-media">
          <video ref={element=>{videos.current[clip.file]=element}}
            onPlay={()=>setActive(clip.file)}
            onPause={()=>setActive(previous=>previous===clip.file?null:previous)}
            poster={source+".webp"} aria-label={clip.title} controls muted playsInline preload="none" onVolumeChange={event=>{
              const video=event.currentTarget;
              const value=video.muted?0:Math.round(video.volume*100);
              setVolumes(previous=>(previous[clip.file]??0)===value?previous:{...previous,[clip.file]:value});
            }}>
            <source src={source+".webm"} type={'video/webm; codecs="vp9, opus"'}/>
            <source src={source+".mp4"} type={'video/mp4; codecs="avc1, mp4a.40.2"'}/>
          </video>
        </div>
        <button type="button" className="reference-play" onClick={()=>{
          const video=videos.current[clip.file];
          if(!video)return;
          if(video.paused)void video.play().catch(()=>{});
          else video.pause();
        }}>{active===clip.file?<><Pause size={16}/> Pausar</>:<><Play size={16}/> Reproduzir</>}</button>
        <div className="reference-volume">
          <button type="button" aria-label={(volume===0?"Ativar som de ":"Silenciar ")+clip.title} onClick={()=>changeVolume(volume===0?100:0)}>
            {volume===0?<VolumeX size={17}/>:<Volume2 size={17}/>}
          </button>
          <input type="range" min="0" max="100" value={volume} aria-label={"Volume de "+clip.title} onChange={event=>changeVolume(+event.target.value)}/>
          <span aria-hidden="true">{volume}%</span>
        </div>
        <h4>{clip.title}</h4><p>{clip.detail}</p>
      </article>;
    })}</div>
  </section>;
}
function PhoneVideo({src,label}:{src:string;label:string}){
  const video=useRef<HTMLVideoElement>(null);
  const [muted,setMuted]=useState(true);
  useEffect(()=>{
    const clip=video.current;
    if(!clip)return;
    const visibility=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting)return;
      visibility.disconnect();
      const otherPlaying=Array.from(clip.closest(".motion-media")?.querySelectorAll("video")??[])
        .some(other=>other!==clip&&!other.paused);
      if(!otherPlaying)void clip.play().catch(()=>{});
    },{threshold:.45});
    visibility.observe(clip);
    return ()=>visibility.disconnect();
  },[]);
  function toggleSound(){
    const clip=video.current;
    if(!clip)return;
    clip.muted=!clip.muted;
    if(!clip.muted&&clip.paused)void clip.play().catch(()=>{});
  }
  return <div className="phone">
    <video ref={video} src={src} aria-label={label} muted loop playsInline controls preload="none" onVolumeChange={e=>setMuted(e.currentTarget.muted)}/>
    <button type="button" className="phone-sound" onClick={toggleSound}>{muted?<><VolumeX size={16}/> Ativar som</>:<><Volume2 size={16}/> Silenciar</>}</button>
  </div>;
}
export function Story(){
  const ref=useRef<HTMLElement>(null);
  const [step,setStep]=useState(0);
  useEffect(()=>{
    if(!ref.current||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    const controls=ref.current.querySelectorAll(".story-step");
    const triggers=Array.from(controls).map((element,i)=>ScrollTrigger.create({
      trigger:element,start:"top 72%",end:"bottom 50%",onEnter:()=>setStep(i),onEnterBack:()=>setStep(i)
    }));
    return ()=>triggers.forEach(t=>t.kill());
  },[]);
  return <section className="section story" id="metodo" ref={ref}><div className="shell"><span className="eyebrow"><Clapperboard size={17}/> O MÉTODO EM MOVIMENTO</span><h2>O CORTE MUDA<br/><em>TUDO.</em></h2><div className="story-grid">
    <div className="phone-stage"><PhoneVideo src="/demos/comando.mp4" label={"Demonstração do método: "+prompt}/></div>
    <div className="story-steps">{steps.map((item,i)=><button key={item.tag} className={"story-step "+(step===i?"selected":"")} aria-pressed={step===i} onClick={()=>setStep(i)}><span className="step-number">0{i+1}</span><span><span className="eyebrow">{item.tag}</span><strong>{item.title}</strong><span>{item.description}</span></span></button>)}</div>
  </div><ReferenceClips title="Referências de processo" clips={methodReferences}/></div></section>;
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
  const scrollTrigger=useRef<ScrollTrigger|null>(null);
  const [playing,setPlaying]=useState<number|null>(null);
  const [position,setPosition]=useState(0);
  const [edges,setEdges]=useState({start:true,end:false});
  function sync(area:HTMLDivElement){
    const cards=Array.from(area.querySelectorAll<HTMLElement>(".format"));
    const origin=cards[0]?.offsetLeft??0;
    const end=area.scrollLeft>=area.scrollWidth-area.clientWidth-2;
    const current=cards.reduce((closest,card,index)=>
      Math.abs(card.offsetLeft-origin-area.scrollLeft)<Math.abs(cards[closest].offsetLeft-origin-area.scrollLeft)?index:closest,0);
    setPosition(end?gallery.length-1:current);
    setEdges(previous=>{
      const start=area.scrollLeft<=2;
      return previous.start===start&&previous.end===end?previous:{start,end};
    });
  }
  function move(direction:number){
    const area=viewport.current;
    if(!area)return;
    const cards=Array.from(area.querySelectorAll<HTMLElement>(".format"));
    const origin=cards[0]?.offsetLeft??0;
    const limit=area.scrollWidth-area.clientWidth;
    const next=direction>0?cards.find(card=>card.offsetLeft-origin>area.scrollLeft+4):
      cards.findLast(card=>card.offsetLeft-origin<area.scrollLeft-4);
    const left=Math.max(0,Math.min(limit,next?next.offsetLeft-origin:direction>0?limit:0));
    const trigger=scrollTrigger.current;
    if(trigger&&trigger.isActive&&limit>0){
      window.scrollTo({top:trigger.start+(trigger.end-trigger.start)*left/limit,behavior:"smooth"});
      return;
    }
    const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
    area.scrollTo({left,behavior:reduced?"instant":"smooth"});
  }
  useEffect(()=>{
    const area=viewport.current;
    if(!area||!section.current)return;
    const state={x:0};
    const media=gsap.matchMedia();
    media.add("(min-width: 1000px) and (prefers-reduced-motion: no-preference)",()=>{
      const tween=gsap.to(state,{x:1,ease:"none",onUpdate:()=>{
        area.scrollLeft=state.x*(area.scrollWidth-area.clientWidth);
      },scrollTrigger:{trigger:section.current,start:"top top",end:"+=1100",scrub:.25,pin:true,invalidateOnRefresh:true}});
      scrollTrigger.current=tween.scrollTrigger??null;
      return ()=>{scrollTrigger.current=null;tween.scrollTrigger?.kill();tween.kill()};
    });
    const resize=new ResizeObserver(()=>sync(area));
    resize.observe(area);
    return ()=>{resize.disconnect();media.revert()};
  },[]);
  return <><section id="estilos" className="section gallery" ref={section}><div className="shell"><div className="gallery-head"><div><span className="eyebrow"><Film size={17}/> ESTILOS DE EDIÇÃO</span><h2>UM MÉTODO.<br/><em>VÁRIOS ESTILOS.</em></h2></div><div className="controls" aria-label="Controles do carrossel"><button aria-label="Estilo anterior" disabled={edges.start} onClick={()=>move(-1)}><ChevronLeft/></button><button aria-label="Próximo estilo" disabled={edges.end} onClick={()=>move(1)}><ChevronRight/></button></div></div>
    <div className="gallery-track" ref={viewport} role="region" aria-label="Carrossel de estilos" tabIndex={0} onScroll={event=>sync(event.currentTarget)}
      onKeyDown={event=>{if(event.target===event.currentTarget&&(event.key==="ArrowLeft"||event.key==="ArrowRight")){event.preventDefault();move(event.key==="ArrowLeft"?-1:1)}}}>
    {gallery.map(([title,example,Icon],i)=><article className={"format format-"+i} key={title}><div className="format-art">
      {playing===i?<video src={i===7?"/demos/vision-code.mp4":"/demos/style-"+i+".mp4"} controls muted autoPlay playsInline preload="none" aria-label={"Demonstração de "+title}/>:<><div className="format-orbit"/><Icon size={69}/><button aria-label={"Reproduzir demonstração de "+title} onClick={()=>setPlaying(i)}><Play size={19} fill="currentColor"/></button></>}
    </div><h3>{title}</h3><p>{example}</p></article>)}</div>
    <div className="gallery-position"><span>{String(position+1).padStart(2,"0")} / {gallery.length}</span><progress aria-label="Posição no carrossel" max={gallery.length} value={position+1}/></div>
    <p className="fine">Pré-visualizações gráficas do Motion AI e um trecho de produção da Vision Code em Vídeos institucionais.</p>
  </div></section><div className="reference-gallery"><div className="shell"><ReferenceClips title="Referências de câmera e animação" clips={styleReferences}/></div></div></>;
}
