import {test,expect} from "@playwright/test";
import {readFileSync,writeFileSync} from "node:fs";
import {createHmac,randomUUID} from "node:crypto";
import {join} from "node:path";
import {SMTPServer} from "smtp-server";
const base="http://127.0.0.1:4317";
const headers={origin:base};
const messages:string[]=[];
let mail:SMTPServer|undefined;
test.beforeAll(async({browserName})=>{
  if(browserName!=="chromium")return;
  const server=new SMTPServer({
    disabledCommands:["STARTTLS","AUTH"],
    onData(stream,_session,done){
      let body="";
      stream.on("data",chunk=>{body+=chunk.toString()});
      stream.on("end",()=>{messages.push(body);done()});
    }
  });
  mail=server;
  await new Promise<void>((resolve,reject)=>{
    server.once("error",reject);
    server.listen(4318,"127.0.0.1",resolve);
  });
});
test.afterAll(async()=>{if(mail)await new Promise<void>(resolve=>mail!.close(()=>resolve()))});
test("comercial, animações e comparação",async({page})=>{
  const errors:string[]=[];
  page.on("pageerror",error=>errors.push(error.message));
  await page.goto("/");
  await expect(page.getByRole("heading",{name:/VOCÊ TEM A IDEIA/})).toBeVisible();
  await page.getByRole("button",{name:"Pausar título"}).click();
  await expect(page.getByRole("button",{name:"Animar título"})).toHaveAttribute("aria-pressed","true");
  if((page.viewportSize()?.width??0)>=1000){
    await page.getByRole("button",{name:/Construa o movimento/}).evaluate(element=>{
      window.scrollTo({top:element.getBoundingClientRect().top+window.scrollY-innerHeight*.59,behavior:"instant"});
    });
    await expect(page.getByRole("button",{name:/Construa o movimento/})).toHaveAttribute("aria-pressed","true");
    await page.locator("#estilos").evaluate(element=>{
      window.scrollTo({top:element.getBoundingClientRect().top+window.scrollY+550,behavior:"instant"});
    });
    await expect.poll(()=>page.locator(".gallery-track").evaluate(element=>element.scrollLeft)).toBeGreaterThan(100);
  }
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.reload();
  await page.getByRole("button",{name:/Da gravação ao impacto/}).click();
  await page.getByRole("slider").fill("70");
  await expect(page.getByRole("slider")).toHaveValue("70");
  await page.getByRole("button",{name:"Reproduzir demonstração de Rosto e legendas"}).click();
  await expect(page.locator("#estilos video")).toHaveAttribute("src","/demos/style-0.mp4");
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(await page.evaluate(()=>innerWidth));
  await expect(page.getByRole("heading",{name:"Inscrições em breve"})).toBeVisible();
  expect(errors).toEqual([]);
});
test("cadastro, gestão, mídia protegida, progresso, capa e certificado",async({browser,page,browserName})=>{
  test.skip(browserName!=="chromium","Fluxo administrativo executado uma vez no Chromium.");
  const tag=randomUUID().slice(0,8);
  const student={email:tag+"@example.com",name:"Aluno Motion",password:"SenhaSegura123!"};
  const admin={email:"gestao-"+tag+"@example.com",name:"Gestão",password:"SenhaSegura123!",setup:process.env.ACADEMY_E2E_SETUP};
  const editor=await browser.newContext();
  const ui=await editor.newPage();
  await ui.goto("/conta?modo=configurar&next=/admin");
  await ui.getByLabel("Nome",{exact:true}).fill(admin.name);
  await ui.getByLabel("E-mail").fill(admin.email);
  await ui.getByLabel("Senha",{exact:true}).fill(admin.password);
  await ui.getByLabel("Código de configuração").fill(admin.setup!);
  await ui.getByRole("button",{name:"Criar conta"}).click();
  await expect(ui.getByRole("heading",{name:"Administração",exact:true})).toBeVisible({timeout:15000});
  await page.goto("/conta?modo=cadastro");
  await page.getByLabel("Nome",{exact:true}).fill(student.name);
  await page.getByLabel("E-mail").fill(student.email);
  await page.getByLabel("Senha").fill(student.password);
  await page.getByRole("button",{name:"Criar conta",exact:true}).click();
  await expect(page.getByRole("heading",{name:/Olá, Aluno/})).toBeVisible();
  const post=(url:string,data:object)=>editor.request.post(base+"/api/"+url,{headers,data});
  const upload=await editor.request.post(base+"/api/upload",{headers,multipart:{
    file:{name:"aula.mp4",mimeType:"video/mp4",buffer:readFileSync("public/demos/style-0.mp4")}
  }});
  expect(upload.ok(),await upload.text()).toBeTruthy();
  const {source}=await upload.json();
  const courseId="curso-"+tag,lessonId="aula-"+tag;
  const course={id:courseId,title:"Curso QA "+tag,description:"Curso verificável",published:true,price:12000,promo:10000,promoFrom:"",promoUntil:"",installments:3,conditions:"Acesso de teste",cancellation:"Política de teste",certificate:true,modules:[{id:"mod-qa",title:"Módulo QA",published:true,lessons:[{id:lessonId,title:"Aula QA",description:"Vídeo de teste",video:source,published:true}]}],materials:[{id:"material-qa",title:"Material QA",kind:"material",source,published:true}]};
  expect((await post("course",course)).ok()).toBeTruthy();
  await ui.reload();
  await ui.getByRole("button",{name:"Cursos",exact:true}).click();
  await ui.getByLabel("Curso",{exact:true}).selectOption(courseId);
  await ui.getByLabel("Preço normal (centavos)").fill("13000");
  await ui.getByRole("button",{name:"Salvar curso"}).click();
  await expect(ui.getByRole("status")).toContainText("Alterações salvas");
  await ui.getByRole("button",{name:"Cupons",exact:true}).click();
  await ui.getByLabel("Código",{exact:true}).fill("MOTION"+tag);
  await ui.getByRole("button",{name:"Salvar cupom"}).click();
  await expect(ui.getByRole("status")).toContainText("Alterações salvas");
  const video=base+"/api/video?course="+courseId+"&id="+lessonId;
  expect((await page.request.get(video)).status()).toBe(403);
  await page.goto("/admin");
  await expect(page.getByRole("heading",{name:"Acesso restrito"})).toBeVisible();
  expect((await page.request.post(base+"/api/course",{headers,data:course})).status()).toBe(403);
  expect((await page.request.post(base+"/api/webhook?data.id=123",{headers})).status()).toBe(401);
  await page.goto("/checkout/"+courseId);
  await expect(page.getByRole("button",{name:"Pagar no Mercado Pago"})).toBeVisible();
  const checkout=await page.request.post(base+"/api/checkout",{headers,data:{courseId,code:"MOTION"+tag}});
  expect(checkout.ok()).toBeTruthy();
  expect((await checkout.json()).url).toContain("sandbox.mercadopago.com.br");
  const dataDir=process.env.ACADEMY_E2E_DATA!;
  const preference=JSON.parse(readFileSync(join(dataDir,"preference.json"),"utf8"));
  expect(preference.items[0].unit_price).toBe(90);
  const ts=String(Date.now()),requestId="e2e-webhook",paymentId=123;
  const hash=createHmac("sha256","fixture-signature").update("id:"+paymentId+";request-id:"+requestId+";ts:"+ts+";").digest("hex");
  async function payment(status:string,minute:number){
    writeFileSync(join(dataDir,"payment.json"),JSON.stringify({id:paymentId,external_reference:preference.external_reference,
      currency_id:"BRL",live_mode:false,transaction_amount:90,status,date_last_updated:new Date(20260101+minute*60000).toISOString()}));
    const response=await page.request.post(base+"/api/webhook?data.id="+paymentId,{headers:{"x-request-id":requestId,"x-signature":"ts="+ts+",v1="+hash}});
    expect(response.ok()).toBeTruthy();
  }
  await page.goto("/aluno?pagamento=retorno");
  await expect(page.getByRole("heading",{name:"Seus treinamentos aparecem aqui"})).toBeVisible();
  await payment("pending",1);
  expect((await page.request.get(video)).status()).toBe(403);
  await payment("cancelled",2);
  expect((await page.request.get(video)).status()).toBe(403);
  await payment("approved",3);
  await payment("approved",3);
  expect((await page.request.get(video)).status()).toBe(200);
  expect(messages.filter(message=>message.includes(student.email)&&message.includes("Pagamento confirmado"))).toHaveLength(1);
  await payment("refunded",4);
  await payment("approved",3);
  expect((await page.request.get(video)).status()).toBe(403);
  await ui.reload();
  await ui.getByRole("button",{name:"Alunos",exact:true}).click();
  await ui.getByLabel("Aluno",{exact:true}).selectOption({label:student.name+" · "+student.email});
  await ui.getByLabel("Curso",{exact:true}).selectOption(courseId);
  await ui.getByRole("button",{name:"Liberar acesso"}).click();
  await expect(ui.getByText("Acesso ativo",{exact:true})).toBeVisible();
  await page.goto("/aluno?curso="+courseId);
  await expect(page.getByRole("heading",{name:"Aula QA"})).toBeVisible();
  expect((await page.request.get(video,{headers:{Range:"bytes=0-100"}})).status()).toBe(206);
  await page.locator("video").evaluate((video:HTMLVideoElement)=>video.play());
  await expect.poll(()=>page.locator("video").evaluate((video:HTMLVideoElement)=>video.currentTime)).toBeGreaterThan(0);
  await page.getByRole("button",{name:"Salvar nos favoritos"}).click();
  await expect(page.getByRole("button",{name:"Remover dos favoritos"})).toBeVisible();
  await page.getByRole("button",{name:"Concluir aula"}).click();
  await expect(page.getByText("1 de 1 aulas concluídas")).toBeVisible();
  await page.getByRole("link",{name:"Ver certificado"}).click();
  await expect(page.getByRole("heading",{name:"Certificado de conclusão"})).toBeVisible();
  await page.goto("/aluno?curso="+courseId+"&secao=biblioteca");
  expect((await page.request.get(base+"/api/material?course="+courseId+"&id=material-qa")).headers()["content-disposition"]).toContain("attachment");
  await page.getByRole("link",{name:"Gerador de capas"}).click();
  await page.getByLabel("Título",{exact:true}).fill("MOVIMENTO");
  const [file]=await Promise.all([page.waitForEvent("download"),page.getByRole("button",{name:/Exportar PNG/}).click()]);
  const png=readFileSync((await file.path())!);
  expect([png.readUInt32BE(16),png.readUInt32BE(20)]).toEqual([1080,1920]);
  await ui.getByRole("button",{name:"Revogar acesso"}).click();
  await expect(ui.getByText("Sem acesso ativo",{exact:true})).toBeVisible();
  expect((await page.request.get(video)).status()).toBe(403);
  await page.goto("/aluno");
  await page.getByRole("button",{name:"Sair"}).click();
  await expect(page.getByRole("heading",{name:"Entrar"})).toBeVisible();
  await page.getByLabel("E-mail").fill(student.email);
  await page.getByLabel("Senha").fill(student.password);
  await page.getByRole("button",{name:"Entrar",exact:true}).click();
  await expect(page.getByRole("heading",{name:/Olá, Aluno/})).toBeVisible();
  await editor.close();
});
test("recuperação usa e-mail e token descartável",async({page,browserName})=>{
  test.skip(browserName!=="chromium","Fluxo de SMTP local executado uma vez.");
    const email=randomUUID()+"@example.com";
    const data={email,name:"Conta Recuperação",password:"SenhaAnterior123!"};
    expect((await page.request.post(base+"/api/register",{headers,data})).ok()).toBeTruthy();
    await page.goto("/conta");
    await page.getByRole("button",{name:"Esqueci a senha"}).click();
    await page.getByLabel("E-mail").fill(email);
    await page.getByRole("button",{name:"Enviar instruções"}).click();
    await expect(page.getByRole("status")).toContainText("receberá as instruções");
    const lookup=()=>messages.find(message=>message.includes(email))?.replace(/=\r?\n/g,"").match(/reset(?:=3D|=)([a-f0-9]{64})/)?.[1];
    await expect.poll(lookup).toBeTruthy();
    const token=lookup();
    expect(token).toBeTruthy();
    await page.goto("/conta?reset="+token);
    await page.getByLabel("Nova senha").fill("SenhaNova123!");
    await page.getByRole("button",{name:"Alterar senha"}).click();
    await expect(page.getByRole("status")).toContainText("Senha atualizada");
    expect((await page.request.post(base+"/api/reset",{headers,data:{token,password:"OutraSenha123!"}})).status()).toBe(400);
    expect((await page.request.post(base+"/api/login",{headers,data})).status()).toBe(401);
    expect((await page.request.post(base+"/api/login",{headers,data:{email,password:"SenhaNova123!"}})).ok()).toBeTruthy();
});
