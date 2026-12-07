import Image from "next/image";
import Link from "next/link";
import {ArrowDown,ArrowRight,BookOpen,CalendarDays,Check,FileText,Film,Layers3,ListChecks,Search,Sparkles} from "lucide-react";
import {available,brl,price,purchasable,type Course} from "../lib/model";
import {museId,museTitle} from "../lib/muse/catalog";
import {plannedMuseModules} from "../lib/muse/import";
import MuseMotion from "./muse-motion";

const official="https://about.fb.com/br/news/2026/12/muse-o-agente-pessoal-de-ia-da-meta-chega-ao-brasil/";
const moduleDetails=[
  {description:"Comece pela primeira conversa e aprenda a incorporar a IA à rotina.",skills:["Escrever pedidos claros","Organizar estudos e compromissos","Conferir informações"]},
  {description:"Passe da pesquisa de pauta ao roteiro e ao planejamento da publicação.",skills:["Pesquisar ideias","Estruturar roteiros","Montar um calendário editorial"]},
  {description:"Use IA para estruturar decisões e preparar materiais do dia a dia de um negócio.",skills:["Pesquisar oportunidades","Organizar processos","Preparar comunicação com clientes"]},
  {description:"Explore tarefas de várias etapas e reúna ferramentas em fluxos de trabalho.",skills:["Planejar automações","Avaliar conectores","Documentar um fluxo de trabalho"]},
];
const audiences=[
  ["Pessoas que nunca usaram IA","Escreva seu primeiro pedido e refine a resposta com uma conversa curta."],
  ["Estudantes","Crie um plano de revisão e perguntas para testar o que você aprendeu."],
  ["Influenciadores digitais","Planeje uma série, organize pautas e prepare variações de gancho."],
  ["Criadores de conteúdo","Transforme uma pauta em roteiro, legenda e calendário editorial."],
  ["Empreendedores","Pesquise uma oportunidade e estruture hipóteses para testar com clientes."],
  ["Profissionais autônomos","Organize entregas e prepare rascunhos de propostas e mensagens."],
  ["Donos de empresas","Documente rotinas e prepare respostas para perguntas recorrentes de clientes."],
  ["Pessoas explorando novas carreiras","Crie exercícios para praticar IA e registrar exemplos em um portfólio."],
] as const;
type Example={title:string;Icon:typeof CalendarDays;prompt:string;result:string[];video?:string;poster?:string};
const examples:Example[]=[
  {title:"Organize a semana",Icon:CalendarDays,prompt:"Organize meus horários de trabalho e estudo em blocos. Reserve tempo para pausas.",result:["Segunda · revisar prioridades","Terça a quinta · estudar em blocos curtos","Sexta · revisar o que ficou pendente"]},
  {title:"Planeje uma série de conteúdo",Icon:FileText,prompt:"Proponha três vídeos curtos para uma série introdutória e organize os roteiros em um documento.",result:["Vídeo 1 · problema e gancho","Vídeo 2 · demonstração passo a passo","Vídeo 3 · exemplo para praticar"]},
  {title:"Pesquise antes de decidir",Icon:Search,prompt:"Pesquise como o meu segmento apresenta seus serviços. Separe exemplos e indique as fontes.",result:["Exemplos de posicionamento","Pontos em comum para comparar","Fontes para abrir e conferir"]},
];
const questions=[
  ["O que é o Muse AI?","É um agente pessoal de inteligência artificial da Meta. Você descreve uma tarefa ou um objetivo em linguagem natural e acompanha as etapas e os resultados."],
  ["Como acessar a plataforma?","Abra muse.ai no navegador ou procure o aplicativo oficial Muse da Meta na loja do seu celular."],
  ["Como criar uma conta?","No site do Muse, escolha entrar ou criar uma conta. Informe seu e-mail ou número de celular, avance e siga as instruções de confirmação."],
  ["É necessário pagar para utilizar?","O Muse oferece uso gratuito com limites e opções de assinatura próprias. Consulte os preços e a disponibilidade no aplicativo. A matrícula na Vision Code Academy é uma compra separada e não inclui uma assinatura do Muse."],
  ["Quais são as principais funcionalidades?","Pesquisa na web, organização de agenda e lembretes, criação de documentos e imagens e execução de tarefas em aplicativos conectados. Os recursos dependem da conta, da região e das permissões concedidas."],
  ["Como utilizar no cotidiano?","Monte uma rotina de estudo, planeje a semana e acompanhe tarefas e lembretes."],
  ["Como utilizar para criar conteúdos?","Pesquise pautas, esboce roteiros e agrupe as entregas em um calendário editorial."],
  ["Como utilizar para trabalhar e empreender?","Pesquise o mercado, documente processos e prepare rascunhos de propostas e respostas para clientes."],
  ["Preciso ter experiência com inteligência artificial?","A formação começa com o primeiro acesso e a primeira conversa. Os exercícios avançam à medida que você aprende a escrever e revisar seus pedidos."],
  ["Quais equipamentos são necessários?","Um celular ou computador com acesso à internet é suficiente para começar. As atividades de planejamento, pesquisa e escrita podem ser feitas no navegador."],
  ["Como funciona a formação da Vision Code Academy?","A trilha tem 30 aulas planejadas, em quatro módulos. Na área do aluno, cada aula publicada reúne tutorial, prompts e material de prática. O progresso acompanha sua conta e as gravações são liberadas conforme a publicação."],
] as const;

export function MuseHero({course}:{course?:Course}){
  const enroll=course&&purchasable(course);
  return <section id="inicio" className="muse-masthead" aria-labelledby="muse-heading">
    <MuseMotion/>
    <div className="shell muse-mast-grid">
      <div className="muse-mast-copy">
        <p className="eyebrow muse-slogan"><Sparkles size={17}/> Aprenda inteligência artificial. Crie novas possibilidades.</p>
        <h1 id="muse-heading">Domine a <em>inteligência artificial.</em></h1>
        <p className="muse-lead">Aprenda a utilizar o Muse AI para facilitar sua rotina, criar conteúdos profissionais, desenvolver negócios e descobrir novas possibilidades com inteligência artificial.</p>
        <div className="muse-hero-actions">
          <Link className="button" href={enroll?"/checkout/"+museId:"#matricula-muse"}>Quero aprender Muse AI <ArrowRight size={18}/></Link>
          <Link className="button outline" href="#muse-ai">Conheça a formação <ArrowDown size={17}/></Link>
        </div>
      </div>
      <div className="muse-mast-visual">
        <div className="muse-mast-stage">
          <Image src="/brand/muse-3d.webp" alt="Mascote do Muse AI usando fones e trabalhando no notebook" fill preload sizes="(max-width: 760px) 100vw, 50vw"/>
        </div>
      </div>
      <ul className="muse-highlights">
        {([[BookOpen,"30 aulas planejadas"],[Layers3,"4 módulos de aprendizado"],[Sparkles,"Do iniciante ao avançado"],[ListChecks,"Aprendizado prático"],[Check,"Não exige experiência prévia"]] as const)
          .map(([Icon,label])=><li key={label}><Icon size={17}/>{label}</li>)}
      </ul>
    </div>
  </section>;
}

export function MuseFormation({course}:{course?:Course}){
  const modules=course?.modules??plannedMuseModules();
  const recorded=new Set((course?available(course):[]).flatMap(module=>module.lessons.filter(lesson=>lesson.video).map(lesson=>lesson.id)));
  const enroll=course&&purchasable(course);
  return <>
    <section id="muse-ai" className="section muse-curriculum" aria-labelledby="muse-title">
      <div className="shell">
        <header className="muse-section-head" data-muse-reveal><span className="eyebrow"><BookOpen size={17}/> Formação Muse AI</span>
          <h2 id="muse-title">{museTitle}</h2>
          <p>Quatro módulos para aprender a conversar com a IA, aplicar o Muse em situações reais e estruturar fluxos de trabalho.</p>
          <Link className="muse-practice-link" href="#demonstracoes-muse">Veja o Muse na prática <ArrowRight size={16}/></Link>
        </header>
        <div className="muse-module-grid">
          {modules.map((module,index)=>{
            const details=moduleDetails[index];
            return <article className="muse-module" data-muse-reveal key={module.id}>
              <div className="muse-module-kicker"><span>Módulo {String(index+1).padStart(2,"0")}</span><span>{module.lessons.length} aulas</span></div>
              <h3>{module.title}</h3>
              {details&&<><p>{details.description}</p><ul aria-label="Competências desenvolvidas">{details.skills.map(skill=><li key={skill}><Check size={15}/>{skill}</li>)}</ul></>}
              <details><summary>Conteúdo programático</summary>
                <ol>{module.lessons.map((lesson,i)=><li key={lesson.id}><span>{String(lesson.muse?.episode??i+1).padStart(2,"0")}</span>
                  <span>{lesson.title}</span><small>{recorded.has(lesson.id)?"Publicada":"Planejada"}</small></li>)}</ol>
              </details>
            </article>;
          })}
        </div>
        <div id="matricula-muse" className="muse-enrollment" data-muse-reveal>
          <div><h3>{enroll?"Inscrições abertas":"Matrícula na Vision Code Academy"}</h3>
          <p>{enroll?"Consulte as condições no checkout da formação.":"As inscrições ainda não estão abertas. Os conteúdos serão liberados conforme as gravações forem publicadas."}</p></div>
          {enroll&&course?<Link className="button" href={"/checkout/"+museId}>Ir para matrícula · {brl(price(course))}</Link>:
            <Link className="button outline" href={"/aluno?curso="+museId}>Acessar área do aluno</Link>}
        </div>
      </div>
    </section>
    <section id="demonstracoes-muse" className="section muse-examples" aria-labelledby="muse-examples-title">
      <div className="shell">
        <header className="muse-section-head" data-muse-reveal><span className="eyebrow">Aplicações práticas</span>
          <h2 id="muse-examples-title">Veja o que você pode fazer com o Muse</h2>
          <p>Exemplos ilustrativos para experimentar na ferramenta.</p>
        </header>
        <div className="muse-examples-grid">{examples.map(({title,Icon,prompt,result,video,poster})=><article className="muse-example" data-muse-reveal key={title}>
          <Icon size={25}/><h3>{title}</h3>
          {video&&<video controls playsInline preload="metadata" poster={poster} src={video} aria-label={"Demonstração: "+title}/>}
          <div className="muse-demo-ui"><span>Seu pedido</span><p>{prompt}</p></div>
          <details><summary>Ver exemplo de resposta</summary><ul>{result.map(item=><li key={item}><Check size={15}/>{item}</li>)}</ul></details>
        </article>)}</div>
      </div>
    </section>
    <section className="section muse-audience" aria-labelledby="muse-audience-title">
      <div className="shell">
        <header className="muse-section-head" data-muse-reveal><h2 id="muse-audience-title">Para quem é o curso</h2></header>
        <div className="muse-audience-grid">{audiences.map(([title,body])=><article data-muse-reveal key={title}><h3>{title}</h3><p>{body}</p></article>)}</div>
      </div>
    </section>
  </>;
}

export function MuseQuestions(){
  return <div className="muse-faq-group">
    <h3>Muse AI e a formação</h3>
    {questions.map(([question,body])=><details key={question}><summary>{question}</summary><p>{body}</p></details>)}
    <div className="muse-source-links"><a href="https://muse.ai/">Acessar o Muse <ArrowRight size={15}/></a><a href={official}>Disponibilidade e condições de uso <ArrowRight size={15}/></a></div>
  </div>;
}

export function FormationCatalog({courses}:{courses:Course[]}){
  const trainings=[
    {id:museId,title:museTitle,description:"IA na rotina, na criação de conteúdo e nos negócios.",href:"#muse-ai",Icon:Sparkles},
    {id:"motion-ai",title:"Motion AI — Edição e Motion Design",description:"Edição audiovisual, animação e produção de vídeos com inteligência artificial.",href:"/motion-design",Icon:Film},
    ...courses.filter(course=>course.id!==museId&&course.id!=="motion-ai"&&purchasable(course))
      .map(course=>({id:course.id,title:course.title,description:course.description,href:"/checkout/"+course.id,Icon:BookOpen})),
  ];
  return <section id="formacoes" className="section muse-formations" aria-labelledby="formations-title"><div className="shell">
    <header className="muse-section-head" data-muse-reveal><h2 id="formations-title">Nossas formações</h2></header>
    <div className="muse-formations-grid">{trainings.map(({id,title,description,href,Icon})=><article key={id} data-muse-reveal className={id===museId?"muse-formation-primary":undefined}>
      <Icon size={26}/><h3>{title}</h3><p>{description}</p>
      <a className={id===museId?"button mini":"button outline mini"} href={href}>Conhecer {title.split(" — ")[0]} <ArrowRight size={16}/></a>
    </article>)}</div>
  </div></section>;
}
