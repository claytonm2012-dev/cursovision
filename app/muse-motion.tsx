"use client";
import {useEffect} from "react";

export default function MuseMotion(){
  useEffect(()=>{
    const media=matchMedia("(prefers-reduced-motion: reduce)");
    if(media.matches)return;
    const hero=document.querySelector<HTMLElement>(".muse-masthead");
    if(!hero)return;
    const elements=document.querySelectorAll("[data-muse-reveal]");
    const visual=hero.querySelector<HTMLElement>(".muse-mast-visual");
    const pointer=matchMedia("(hover: hover) and (pointer: fine)");
    let frame=0;
    let active=false;
    function update(){
      frame=0;
      if(!hero||!active||media.matches)return;
      const progress=Math.min(1,Math.max(0,-hero.getBoundingClientRect().top)/hero.offsetHeight);
      const offset=progress*(pointer.matches?120:45);
      hero.style.setProperty("--muse-drift",offset+"px");
      hero.style.setProperty("--muse-depth",String(1+progress*.08));
    }
    function schedule(){
      if(active&&!frame)frame=requestAnimationFrame(update);
    }
    function aim(event:PointerEvent){
      if(!visual||!pointer.matches||media.matches)return;
      const box=visual.getBoundingClientRect();
      visual.style.setProperty("--muse-tilt-x",((.5-(event.clientY-box.top)/box.height)*9)+"deg");
      visual.style.setProperty("--muse-tilt-y",(((event.clientX-box.left)/box.width-.5)*13)+"deg");
    }
    function resetAim(){
      visual?.style.removeProperty("--muse-tilt-x");
      visual?.style.removeProperty("--muse-tilt-y");
    }
    visual?.addEventListener("pointermove",aim,{passive:true});
    visual?.addEventListener("pointerleave",resetAim);
    const viewport=new IntersectionObserver(([entry])=>{
      active=entry.isIntersecting;
      schedule();
    });
    viewport.observe(hero);
    const reveal=new IntersectionObserver(entries=>{
      for(const entry of entries)if(entry.isIntersecting){
        entry.target.classList.add("muse-enter");
        reveal.unobserve(entry.target);
      }
    },{threshold:.12});
    elements.forEach(element=>reveal.observe(element));
    window.addEventListener("scroll",schedule,{passive:true});
    return ()=>{
      cancelAnimationFrame(frame);
      viewport.disconnect();
      reveal.disconnect();
      window.removeEventListener("scroll",schedule);
      visual?.removeEventListener("pointermove",aim);
      visual?.removeEventListener("pointerleave",resetAim);
      resetAim();
      hero.style.removeProperty("--muse-drift");
      hero.style.removeProperty("--muse-depth");
    };
  },[]);
  return null;
}
