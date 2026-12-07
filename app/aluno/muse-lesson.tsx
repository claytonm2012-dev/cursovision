import Link from "next/link";
import {Download,ChevronLeft,ChevronRight} from "lucide-react";
import type {Lesson,Material} from "../../lib/model";
import {CopyPrompt} from "./tools";

export function MuseLessonContent({lesson,materials,courseId,previous,next}:{lesson:Lesson;materials:Material[];courseId:string;previous?:Lesson;next?:Lesson}){
  const content=lesson.muse;
  if(!content)return null;
  const link=(id:string)=>"/aluno?curso="+courseId+"&aula="+id;
  return <div className="muse-lesson">
    <ul className="muse-meta" aria-label="Informações da aula">{[content.category,content.level,content.duration].filter(Boolean).map((value,index)=><li key={index}>{value}</li>)}</ul>
    {content.steps.some(step=>step.trim())&&<section><h3>Tutorial passo a passo</h3><ol className="muse-steps">{content.steps.filter(step=>step.trim()).map((step,index)=><li key={index}>{step}</li>)}</ol></section>}
    {content.prompts.some(prompt=>prompt.trim())&&<section className="form-grid"><h3>Prompts da demonstração</h3>{content.prompts.filter(prompt=>prompt.trim()).map((prompt,index)=>
      <div key={index} className="muse-prompt"><p>{prompt}</p><CopyPrompt text={prompt}/></div>)}</section>}
    {content.example&&<section><h3>Exemplo prático e resultado esperado</h3><p>{content.example}</p></section>}
    <section><h3>Materiais complementares</h3>
      <div className="material-list">
        <a href={"/api/practice-sheet?course="+courseId+"&id="+lesson.id}><Download size={16}/> Ficha de prática da aula</a>
        {materials.map(material=><a key={material.id} href={"/api/material?course="+courseId+"&id="+material.id}><Download size={16}/> {material.title}</a>)}
      </div>
    </section>
    {(previous||next)&&<nav className="muse-lesson-nav" aria-label="Navegação entre aulas">
      {previous&&<Link className="button outline mini" href={link(previous.id)}><ChevronLeft size={16}/> Aula anterior</Link>}
      {next&&<Link className="button outline mini" href={link(next.id)}>Próxima aula <ChevronRight size={16}/></Link>}
    </nav>}
  </div>;
}
