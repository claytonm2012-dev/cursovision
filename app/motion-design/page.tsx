import Link from "next/link";
import {ArrowDown,Clapperboard,Box,BookOpen,Layers3,CalendarDays,Images} from "lucide-react";
import {readCatalog} from "../../lib/store";
import {available,brl,defaultCourse,price,purchasable} from "../../lib/model";
import {Hero,Story,Gallery,MotionMedia} from "../showcase";
import TrilhaBackground from "../trilha-background";

export const dynamic="force-dynamic";
export const metadata={title:"Motion Design",description:"Conheça a formação Motion AI em edição, animação e motion design."};
const tools=[
  [BookOpen,"Prompts profissionais","Briefings e comandos para diferentes formatos."],
  [Box,"Vision 3D Pack","Elementos para composições tridimensionais."],
  [Images,"Gerador de capas","Crie capas de Reels em 1080 × 1920."],
  [CalendarDays,"Calendário de conteúdo","Planejamento de ideias, roteiros e publicações."],
  [Layers3,"Projetos editáveis","Composições para explorar e personalizar."]
] as const;
export default async function MotionDesign(){
  const {site,courses}=await readCatalog();
  const course=courses.find(c=>c.id==="motion-ai")??defaultCourse;
  const live=available(course);
  return <div className="sales-page">
    <TrilhaBackground/>
    <Hero headline={site.headline} subtitle={site.subtitle}/>
    <div className="stripe" role="marquee" aria-label="50 alunos cadastrados. Vem fazer parte deste time. Edição com IA, tipografia cinética, Motion Design, animação 3D e Sound Design."><div className="stripe-track" aria-hidden="true">{[0,1].map(copy=><div className="stripe-group" key={copy}>{["50 ALUNOS CADASTRADOS · VEM FAZER PARTE DESTE TIME","EDIÇÃO COM IA","TIPOGRAFIA CINÉTICA","MOTION DESIGN","ANIMAÇÃO 3D","SOUND DESIGN"].map((t,i)=><span key={t} className={i===0?"stripe-highlight":undefined}><b>✦</b>{t}</span>)}</div>)}</div></div>
    <MotionMedia><Story/><Gallery/></MotionMedia>
    <section className="section cream" id="trilha"><div className="shell split">
      <div><span className="eyebrow"><Clapperboard size={17}/> O TREINAMENTO</span><h2>DA IDEIA<br/>AO <em>PLAY.</em></h2><p>Uma trilha para criadores, editores, social media e profissionais que querem produzir vídeos com inteligência artificial.</p></div>
      <div className="syllabus">{course.modules.map((m,i)=><details key={m.id}><summary><span className="lesson-index">{String(i+1).padStart(2,"0")}</span>{m.title}<small>{course.published&&live.some(x=>x.id===m.id)?"Publicado":"Em desenvolvimento"}</small></summary><ul>{(course.published?live.find(x=>x.id===m.id)?.lessons??m.lessons:m.lessons).map(l=><li key={l.id}>{l.title}</li>)}</ul></details>)}</div>
    </div></section>
    <section className="section engine"><div className="shell"><span className="eyebrow">RECURSOS DO ALUNO</span><h2>VISION<br/><em>MOTION ENGINE.</em></h2><p>Recursos de produção para aplicar o método nos seus próprios projetos.</p><div className="resource-grid">{tools.map(([Icon,title,description])=><article key={title}><Icon size={25}/><h3>{title}</h3><p>{description}</p></article>)}</div><p className="fine">Os arquivos ficam disponíveis na área do aluno conforme a publicação.</p></div></section>
    <section id="oferta" className="section offer"><div className="shell split"><div><span className="eyebrow"><ArrowDown size={17}/> INSCRIÇÕES</span><h2>MOTION <em>AI.</em></h2><p>{course.description}</p></div><div className="offer-card">
      {purchasable(course)?<><h3>{brl(price(course))}</h3><p>Pix ou cartão pelo Mercado Pago. Até {course.installments} parcelas, conforme as condições do checkout.</p><p>{course.conditions}</p><p>{course.cancellation}</p><p>{live.length} módulos publicados · {course.materials.filter(m=>m.published).length} recursos publicados</p><Link className="button" href="/checkout/motion-ai">Ir para o checkout</Link></>:<><h3>Inscrições em breve</h3><p>A abertura será exibida aqui quando as aulas e as condições de compra forem publicadas.</p><Link className="button" href="/aluno">Acessar área do aluno</Link></>}
    </div></div></section>
    {!!site.testimonials.length&&<section className="section cream"><div className="shell"><h2>EM AULA.</h2>{site.testimonials.map((t,i)=><blockquote key={i}><p>{t.quote}</p><cite>{t.name}</cite></blockquote>)}</div></section>}
    <section className="section faq"><div className="shell split"><h2>Dúvidas <em>frequentes.</em></h2><div>
      {site.faq.map((item,i)=><details key={i}><summary>{item.question}</summary><p>{item.answer}</p></details>)}
      {site.support&&<p><a href={"mailto:"+site.support}>Falar com o suporte</a></p>}
    </div></div></section>
  </div>;
}
