import {readCatalog} from "../lib/store";
import {defaultCourse,defaultSite} from "../lib/model";
import {museId} from "../lib/muse/catalog";
import {FormationCatalog,MuseFormation,MuseHero,MuseQuestions} from "./muse-home";
import TrilhaBackground from "./trilha-background";
import "./muse-home.css";

export const dynamic="force-dynamic";
export const metadata={
  title:"Muse AI",
  description:"Conheça a formação Muse AI da Vision Code Academy. Aprenda a aplicar inteligência artificial na rotina, na criação de conteúdo e nos negócios.",
};

export default async function Home(){
  const {site,courses}=process.env.VERCEL&&!process.env.FIREBASE_SERVICE_ACCOUNT
    ? {site:defaultSite,courses:[defaultCourse]}
    : await readCatalog();
  const muse=courses.find(course=>course.id===museId);
  return <div className="sales-page">
    <TrilhaBackground/>
    <MuseHero course={muse}/>
    <MuseFormation course={muse}/>
    <section id="duvidas" className="section faq"><div className="shell split"><h2>Dúvidas <em>frequentes.</em></h2><div>
      <MuseQuestions/>
      {site.support&&<p><a href={"mailto:"+site.support}>Falar com o suporte</a></p>}
    </div></div></section>
    <FormationCatalog courses={courses}/>
  </div>;
}
