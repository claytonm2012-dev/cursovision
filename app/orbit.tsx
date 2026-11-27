"use client";
import {useEffect,useRef} from "react";
import type {WebGLRenderer} from "three";

export default function Orbit(){
  const host=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const element=host.current;
    if(!element||!matchMedia("(min-width: 850px) and (prefers-reduced-motion: no-preference)").matches)return;
    let cleanup=()=>{};
    let cancelled=false;
    void import("three").then(THREE=>{
      if(cancelled)return;
      let renderer:WebGLRenderer;
      try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:true})}
      catch{return}
      renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(270,270);
      element.append(renderer.domElement);
      const scene=new THREE.Scene();
      const camera=new THREE.PerspectiveCamera(35,1,.1,100);
      camera.position.z=7;
      const object=new THREE.Group();scene.add(object);
      const torus=new THREE.TorusGeometry(1,.035,10,68);
      const core=new THREE.IcosahedronGeometry(.49,0);
      const gold=new THREE.MeshBasicMaterial({color:0xffd23d,transparent:true,opacity:.85});
      const blue=new THREE.MeshBasicMaterial({color:0x8ba4ff,wireframe:true});
      for(let i=0;i<3;i++){
        const ring=new THREE.Mesh(torus,i===1?gold:blue);
        ring.rotation.set(.6+i*.7,.7+i*.8,0);object.add(ring);
      }
      object.add(new THREE.Mesh(core,blue));
      let frame=0,visible=false,x=0,y=0;
      const draw=(time:number)=>{
        if(!visible)return;
        object.rotation.x=time*.00034+y*.25;
        object.rotation.y=time*.00054+x*.4;
        renderer.render(scene,camera);
        frame=requestAnimationFrame(draw);
      };
      const io=new IntersectionObserver(([entry])=>{
        visible=entry.isIntersecting;cancelAnimationFrame(frame);
        if(visible)frame=requestAnimationFrame(draw);
      });io.observe(element);
      const move=(e:PointerEvent)=>{x=e.clientX/innerWidth-.5;y=e.clientY/innerHeight-.5};
      window.addEventListener("pointermove",move,{passive:true});
      cleanup=()=>{
        io.disconnect();cancelAnimationFrame(frame);window.removeEventListener("pointermove",move);
        torus.dispose();core.dispose();gold.dispose();blue.dispose();renderer.dispose();renderer.domElement.remove();
      };
    }).catch(()=>{});
    return ()=>{cancelled=true;cleanup()};
  },[]);
  return <div className="hero-orbit" ref={host} aria-hidden="true"/>;
}
