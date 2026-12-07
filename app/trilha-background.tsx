"use client";
import {useEffect,useRef} from "react";
import Image from "next/image";
import points from "./trilha-pontos.json";

const width=1672,height=941,overlap=263;
const scenes=["colina","encosta","campo","vale","lago","base"];
const sceneHeight=(height-overlap)*(scenes.length-1)+height;
const plants=[
  {name:"capim",x:-90,y:610,w:560,speed:1.3,at:0},
  {name:"samambaia",x:1330,y:1420,w:540,speed:1.7,at:850},
  {name:"pinheiro",x:1400,y:2620,w:470,speed:1.75,at:2080}
];

const route=points.reduce((path,[x,y],i)=>{
  if(!i)return "M"+x+","+y;
  const [px,py]=points[i-1],[ax,ay]=points[i-2]??points[i-1],[bx,by]=points[i+1]??points[i];
  return path+" C"+[px+(x-ax)/6,py+(y-ay)/6,x-(bx-px)/6,y-(by-py)/6,x,y].map(n=>n.toFixed(1)).join(" ");
},"");

export default function TrilhaBackground(){
  const backdrop=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const world=backdrop.current;
    if(!world)return;
    const page=world.parentElement!;
    const strip=world.querySelector<HTMLElement>(".trilha-strip")!;
    const sky=world.querySelector<HTMLElement>(".trilha-sky")!;
    const ridge=world.querySelector<HTMLElement>(".trilha-ridge")!;
    const terrain=Array.from(strip.querySelectorAll<HTMLImageElement>(".trilha-terrain"));
    const foreground=Array.from(world.querySelectorAll<HTMLElement>(".trilha-plant"));
    const line=world.querySelector<SVGPathElement>(".trilha-line")!;
    const head=world.querySelector<SVGCircleElement>(".trilha-head")!;
    const length=line.getTotalLength();
    const samples=Array.from({length:513},(_,i)=>line.getPointAtLength(length*i/512));
    const motion=matchMedia("(prefers-reduced-motion: reduce)");
    let frame=0;
    line.style.strokeDasharray=String(length);

    function render(){
      frame=0;
      if(!world)return;
      const w=world.clientWidth,h=world.clientHeight;
      const scale=Math.max(w,h*(w<760?1.25:1.05))/width;
      const sceneWidth=width*scale;
      const top=Math.min(h*.63-480*scale,h-height*scale*.77);
      const progress=motion.matches?0:Math.max(0,Math.min(1,-page.getBoundingClientRect().top/Math.max(1,page.offsetHeight-h)));
      const y=progress*Math.max(0,sceneHeight-(h+2-top)/scale);
      const target=y+(h*.62-top)/scale;
      let lower=0,upper=samples.length-1;
      while(lower<upper){
        const middle=Math.ceil((lower+upper)/2);
        if(samples[middle].y<=target)lower=middle;else upper=middle-1;
      }
      const point=samples[lower];
      const centered=(w-sceneWidth)/2;
      const x=w<760?Math.max(w-sceneWidth,Math.min(0,w/2-(point.x*.72+width*.14)*scale)):centered;
      const translateY=top-y*scale;
      sky.style.transform="translate3d(0,"+(-y*scale*.12)+"px,0)";
      ridge.style.width=sceneWidth+"px";
      ridge.style.transform="translate3d("+centered+"px,"+(top-y*scale*.38)+"px,0)";
      strip.style.transform="translate3d("+x+"px,"+translateY+"px,0) scale("+scale+")";
      line.style.strokeDashoffset=String(length*(1-lower/512));
      head.setAttribute("cx",String(point.x));
      head.setAttribute("cy",String(point.y));
      head.style.opacity=lower>0&&lower<512?"1":"0";

      terrain.forEach((image,i)=>{
        const sceneTop=translateY+i*(height-overlap)*scale;
        if(sceneTop<h*1.7&&sceneTop+height*scale>-h*.5&&!image.getAttribute("src")){
          image.src=image.dataset.src!;
        }
      });
      foreground.forEach((element,i)=>{
        const plant=plants[i];
        const yPlant=top+(plant.y-y-(plant.speed-1)*(y-plant.at))*scale;
        element.style.width=plant.w*scale+"px";
        element.style.transform="translate3d("+(x+plant.x*scale)+"px,"+yPlant+"px,0)";
      });
    }
    function schedule(){if(!frame)frame=requestAnimationFrame(render)}
    const resize=new ResizeObserver(schedule);
    resize.observe(page);
    resize.observe(world);
    addEventListener("scroll",schedule,{passive:true});
    motion.addEventListener("change",schedule);
    render();
    return ()=>{
      cancelAnimationFrame(frame);
      resize.disconnect();
      removeEventListener("scroll",schedule);
      motion.removeEventListener("change",schedule);
    };
  },[]);
  return <div className="trilha-background" ref={backdrop} aria-hidden="true">
    <div className="trilha-sky"><Image src="/trilha/ceu.webp" alt="" fill sizes="100vw" priority unoptimized/></div>
    <div className="trilha-ridge"><Image src="/trilha/cordilheira.webp" alt="" width={width} height={height} priority unoptimized/></div>
    <div className="trilha-strip">
      {scenes.map((name,i)=>{
        const source="/trilha/"+name+".webp";
        return i<2
          ? <Image key={name} className="trilha-terrain" src={source} alt="" width={width} height={height} priority={i===0} unoptimized style={{top:i*(height-overlap)}}/>
          // The scroll camera loads approaching layers. Native lazy loading cannot see their transformed positions reliably.
          // eslint-disable-next-line @next/next/no-img-element
          : <img key={name} className="trilha-terrain" data-src={source} alt="" width={width} height={height} decoding="async" style={{top:i*(height-overlap)}}/>;
      })}
      <svg className="trilha-route" width={width} height={sceneHeight} viewBox={"0 0 "+width+" "+sceneHeight}>
        <path className="trilha-guide" d={route}/>
        <path className="trilha-line" d={route}/>
        <circle className="trilha-head" r="7"/>
      </svg>
    </div>
    {plants.map(plant=><div className="trilha-plant" key={plant.name}><Image src={"/trilha/d-"+plant.name+".webp"} alt="" width={plant.w} height={plant.w} unoptimized/></div>)}
    <div className="trilha-shade"/>
  </div>;
}
