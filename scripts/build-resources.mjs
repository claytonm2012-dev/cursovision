import {mkdir,writeFile} from "node:fs/promises";
import {TorusGeometry,IcosahedronGeometry,CylinderGeometry} from "three";
const target=new URL("../resources/",import.meta.url);
await mkdir(new URL("3d/",target),{recursive:true});
await mkdir(new URL("sound/",target),{recursive:true});
const items=[
  ["orbital",new TorusGeometry(1,.12,12,48)],
  ["cristal",new IcosahedronGeometry(1,0)],
  ["disco",new CylinderGeometry(1,1,.22,32)]
];
for(const [name,geometry] of items){
  const position=geometry.getAttribute("position");
  const index=geometry.getIndex();
  const lines=["# Vision 3D Pack","o "+name];
  for(let i=0;i<position.count;i++)lines.push("v "+[position.getX(i),position.getY(i),position.getZ(i)].map(n=>n.toFixed(6)).join(" "));
  for(let i=0;i<(index?.count??position.count);i+=3){
    lines.push("f "+[0,1,2].map(offset=>(index?index.getX(i+offset):i+offset)+1).join(" "));
  }
  await writeFile(new URL("3d/"+name+".obj",target),lines.join("\n")+"\n");
  geometry.dispose();
}
const sampleRate=24000;
for(const [name,duration,f1,f2,decay] of [["corte",.16,440,180,24],["entrada",.32,160,620,9],["impacto",.38,110,42,11]]){
  const length=Math.floor(duration*sampleRate);
  const wav=Buffer.alloc(44+length*2);
  wav.write("RIFF",0);wav.writeUInt32LE(wav.length-8,4);wav.write("WAVEfmt ",8);wav.writeUInt32LE(16,16);
  wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);wav.writeUInt32LE(sampleRate,24);wav.writeUInt32LE(sampleRate*2,28);
  wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34);wav.write("data",36);wav.writeUInt32LE(length*2,40);
  for(let i=0;i<length;i++){
    const t=i/sampleRate;
    const phase=2*Math.PI*(f1*t+(f2-f1)*t*t/(2*duration));
    const envelope=Math.min(1,t*130)*Math.exp(-decay*t)*Math.min(1,(duration-t)*120);
    wav.writeInt16LE(Math.round(Math.sin(phase)*envelope*19000),44+i*2);
  }
  await writeFile(new URL("sound/"+name+".wav",target),wav);
}
