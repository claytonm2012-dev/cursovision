import {readFile,writeFile} from "node:fs/promises";
import {join} from "node:path";
if(process.env.ACADEMY_E2E_PROVIDER==="enabled"){
  const nativeFetch=globalThis.fetch;
  const file=name=>join(process.env.ACADEMY_DATA_DIR,name+".json");
  globalThis.fetch=async (input,options)=>{
    const url=new URL(typeof input==="string"||input instanceof URL?input:input.url);
    if(url.origin!=="https://api.mercadopago.com")return nativeFetch(input,options);
    if(url.pathname==="/checkout/preferences"&&options?.method==="POST"){
      await writeFile(file("preference"),options.body);
      return Response.json({sandbox_init_point:"https://sandbox.mercadopago.com.br/checkout/v1/redirect?pref_id=test"});
    }
    if(/^\/v1\/payments\/\d+$/.test(url.pathname))return Response.json(JSON.parse(await readFile(file("payment"),"utf8")));
    return Response.json({error:"unsupported"},{status:404});
  };
}
