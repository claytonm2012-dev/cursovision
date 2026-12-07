export const museId = "muse-ai";
export type MuseLesson = {
  episode?:number; category:string; level:string; duration:string; steps:string[];
  prompts:string[]; example:string; comingSoon:boolean; reviewed:boolean;
};
export type Lesson = {id:string; title:string; description:string; video:string; published:boolean; muse?:MuseLesson};
export type Module = {id:string; title:string; published:boolean; lessons:Lesson[]};
export type Material = {id:string; title:string; kind:"material"|"bônus"|"prompt"|"3D"; source:string; published:boolean; lessonId?:string};
export type Course = {
  id:string; title:string; description:string; published:boolean; price:number; promo:number; promoFrom:string; promoUntil:string; installments:number;
  conditions:string; cancellation:string; certificate:boolean; modules:Module[]; materials:Material[]; revision?:number;
};
export type Site = {headline:string; subtitle:string; support:string; original:string; edited:string; faq:{question:string;answer:string}[]; testimonials:{name:string;quote:string}[]};
export const defaultSite:Site={
  headline:"VOCÊ TEM A IDEIA. A INTELIGÊNCIA ARTIFICIAL DÁ MOVIMENTO.",
  subtitle:"Aprenda a transformar suas ideias em vídeos profissionais, com cortes, legendas, animações, efeitos cinematográficos e inteligência artificial.",
  support:"",original:"",edited:"",
  testimonials:[],
  faq:[
    {question:"Preciso ter experiência com edição?",answer:"A trilha planejada começa pela configuração do ambiente e pela primeira edição. Você poderá consultar as aulas publicadas antes de comprar."},
    {question:"O que vou aprender?",answer:"Do corte e das legendas à tipografia cinética, animação 3D e criação de vídeos comerciais."},
    {question:"Como recebo o acesso?",answer:"Quando as inscrições estiverem abertas, o acesso será vinculado à conta usada no checkout após a confirmação do pagamento."}
  ]
};
export const training=[
  ["IA aplicada ao audiovisual","Introdução à edição com IA","Ferramentas disponíveis","Claude, ChatGPT e Codex","Configuração do ambiente","Organização dos arquivos"],
  ["Ambiente de edição","Visual Studio Code","Claude Code","Codex","Node.js","Remotion","FFmpeg","Estrutura de projetos","Instalação de recursos"],
  ["Primeiros vídeos","Importação","Análise de conteúdo","Remoção de pausas","Cortes automáticos","Legendas","Exportação"],
  ["Motion Design profissional","Tipografia cinética","Palavras em movimento","Máscaras","Transições","Zoom e câmera","Parallax","Efeitos cinematográficos"],
  ["Animações 3D","Three.js","Objetos","Iluminação","Câmeras","Modelos 3D","Integração com Remotion"],
  ["Locução e Sound Design","ElevenLabs","Vozes publicitárias","Efeitos sonoros","Sincronização","Mixagem","Trilhas","Identidade sonora"],
  ["Vídeos comerciais","Roteiros","Produtos","Comerciais","Aplicativos","Redes sociais","Referências"],
  ["Monetização","Portfólio","Propostas","Precificação","Prospecção","Entregas","Venda de serviços"]
];
export const builtins={
  "prompts.md":{title:"Biblioteca de prompts profissionais",kind:"prompt",type:"text/markdown",path:"prompts.md"},
  "calendario.csv":{title:"Calendário de conteúdo",kind:"bônus",type:"text/csv",path:"calendario.csv"},
  "vision-3d.zip":{title:"Vision 3D Pack",kind:"3D",type:"application/zip",path:"downloads/vision-3d.zip"},
  "vision-engine.zip":{title:"Skill e presets do Vision Motion Engine",kind:"material",type:"application/zip",path:"downloads/vision-engine.zip"},
  "vision-remotion.zip":{title:"Projeto editável Vision Título",kind:"bônus",type:"application/zip",path:"downloads/vision-remotion.zip"},
  "vision-sound.zip":{title:"Efeitos de sound design",kind:"material",type:"application/zip",path:"downloads/vision-sound.zip"}
} as const;
export const defaultCourse:Course={
  id:"motion-ai",title:"Motion AI",description:"Da primeira gravação ao vídeo profissional.",
  published:false,price:0,promo:0,promoFrom:"",promoUntil:"",installments:1,conditions:"",cancellation:"",certificate:false,
  materials:Object.entries(builtins).map(([file,item],i)=>({id:"material-"+i,title:item.title,kind:item.kind,source:"builtin:"+file,published:false})),modules:training.map(([title,...topics],i)=>({
    id:"mod-"+i,title,published:false,lessons:topics.map((topic,j)=>({id:"lesson-"+i+"-"+j,title:topic,description:"",video:"",published:false}))
  }))
};
export type User={id:string;email:string;name:string;password:string;role:"admin"|"student";version:number};
export type Order={id:string;userId:string;courseId:string;amount:number;status:string;created:string;paymentId?:string;updated?:string};
export type Grant={userId:string;courseId:string;active:boolean;manual:boolean};
export type Progress={userId:string;courseId:string;lessonId:string;done:boolean;favorite:boolean;updated:string};
export type Coupon={id:string;percent:number;expires:string;active:boolean};
export type Audit={id:string;actor:string;action:string;subject:string;created:string};
export const brl=(value:number)=>new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format(value/100);
export function available(course:Course){
  if(course.id===museId&&!course.published)return [];
  return course.modules.filter(m=>m.published)
    .map(m=>({...m,lessons:m.lessons.filter(l=>lessonReady(course.id,l))}))
    .filter(m=>m.lessons.length>0);
}
export function lessonReady(courseId:string,lesson:Lesson){
  return lesson.published&&(courseId===museId
    ? !!lesson.muse?.reviewed&&(!!lesson.video||lesson.muse.comingSoon)
    : !!lesson.video);
}
export function visibleMaterials(course:Course){
  const lessons=available(course).flatMap(module=>module.lessons);
  return course.materials.filter(m=>m.published&&m.source&&
    (course.id!==museId||course.published)&&
    (!m.lessonId||lessons.some(l=>l.id===m.lessonId)));
}
export function price(course:Course,now=Date.now()){
  return course.promo>0&&course.promo<course.price&&(!course.promoFrom||Date.parse(course.promoFrom)<=now)&&
    (!course.promoUntil||Date.parse(course.promoUntil)>now)?course.promo:course.price;
}
export function purchasable(course:Course){
  const modules=available(course);
  const ready=course.id===museId?modules.some(module=>module.lessons.some(lesson=>lesson.video)):modules.length>0;
  return course.published&&price(course)>0&&ready&&!!course.conditions.trim()&&!!course.cancellation.trim();
}
