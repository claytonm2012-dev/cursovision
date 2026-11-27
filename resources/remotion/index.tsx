import React from "react";
import {AbsoluteFill,Composition,interpolate,registerRoot,spring,useCurrentFrame,useVideoConfig} from "remotion";
type Props={title:string;accent:string;background:string};
function Title({title,accent,background}:Props){
  const frame=useCurrentFrame(),{fps,durationInFrames}=useVideoConfig();
  const letters=Array.from(title).slice(0,36);
  const opacity=interpolate(frame,[durationInFrames-12,durationInFrames-1],[1,0],{extrapolateLeft:"clamp",extrapolateRight:"clamp"});
  return <AbsoluteFill style={{background,color:accent,fontFamily:"system-ui",overflow:"hidden",justifyContent:"center",alignItems:"center"}}>
    <AbsoluteFill style={{backgroundImage:"linear-gradient(#fff2 1px, transparent 1px),linear-gradient(90deg,#fff2 1px,transparent 1px)",backgroundSize:"80px 80px"}}/>
    <div style={{textAlign:"center",padding:"0 90px",fontSize:letters.length<12?132:83,fontWeight:900,lineHeight:1.05,opacity,whiteSpace:"pre-wrap"}}>
      {letters.map((letter,i)=>{
        const scale=spring({fps,frame:frame-i*2,config:{damping:14,stiffness:170}});
        return <span key={i} style={{display:"inline-block",opacity:scale,transform:"translateY("+((1-scale)*150)+"px) scale("+(.8+scale*.2)+")"}}>{letter===" "?"\u00a0":letter}</span>;
      })}
    </div>
  </AbsoluteFill>;
}
function Root(){
  return <Composition id="VisionTitulo" width={1080} height={1920} fps={30} durationInFrames={105}
    component={Title} defaultProps={{title:"DÊ MOVIMENTO.",accent:"#ffd23d",background:"#2340e0"}}/>;
}
registerRoot(Root);
