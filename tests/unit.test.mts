import test from "node:test";
import assert from "node:assert/strict";
import {createHmac} from "node:crypto";
import {available,defaultCourse,museId,price,purchasable} from "../lib/model.ts";
import {eligibleStatus,validSignature} from "../lib/payments.ts";
test("uma prévia sem aulas e condições comerciais mantém as inscrições fechadas",()=>{
  assert.deepEqual(available(defaultCourse),[]);
  assert.equal(purchasable(defaultCourse),false);
  const draft=structuredClone(defaultCourse);
  draft.published=true;draft.price=19900;draft.conditions="Acesso";draft.cancellation="Cancelamento";
  draft.modules[0].published=true;draft.modules[0].lessons[0].published=true;
  assert.equal(purchasable(draft),false);
  draft.modules[0].lessons[0].video="asset:test";
  assert.equal(purchasable(draft),true);
  assert.equal(available(draft)[0].lessons.length,1);
});
test("preço promocional segue a janela e o valor-base",()=>{
  const draft={...defaultCourse,price:10000,promo:8000,promoFrom:"2026-01-01T00:00:00Z",promoUntil:"2026-01-03T00:00:00Z"};
  assert.equal(price(draft,Date.parse("2026-01-02")),8000);
  assert.equal(price(draft,Date.parse("2026-01-03")),10000);
  assert.equal(price({...draft,promo:12000},Date.parse("2026-01-02")),10000);
});
test("Muse pode liberar o material escrito sem abrir matrícula antes de uma gravação",()=>{
  const course={...structuredClone(defaultCourse),id:museId,published:true,price:9900,conditions:"Acesso",cancellation:"Cancelamento"};
  const firstModule=course.modules[0];
  firstModule.published=true;
  const lesson=firstModule.lessons[0];
  lesson.published=true;
  lesson.muse={category:"Iniciante",level:"",duration:"",steps:[],prompts:[],example:"",comingSoon:true,reviewed:true};
  assert.equal(available(course)[0].lessons.length,1);
  assert.equal(purchasable(course),false);
  lesson.video="https://example.org/aula.mp4";
  assert.equal(purchasable(course),true);
});
test("valida o manifesto do Mercado Pago e reconhece reembolso parcial",()=>{
  const secret="fixture-webhook-secret";
  const signature=createHmac("sha256",secret).update("id:123;request-id:req;ts:1704908010;").digest("hex");
  assert.equal(validSignature("123","req","ts=1704908010,v1="+signature,secret),true);
  assert.equal(validSignature("124","req","ts=1704908010,v1="+signature,secret),false);
  assert.equal(eligibleStatus("approved",20),"partially_refunded");
  assert.equal(eligibleStatus("in_process",0),"in_process");
});
