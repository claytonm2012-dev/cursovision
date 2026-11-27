# Vision Code Academy · Motion AI

Projeto independente em Next.js para a página comercial, checkout, área do aluno e administração. A trilha inicial está cadastrada em rascunho. A oferta só abre com curso publicado, condição comercial preenchida, preço positivo e ao menos um módulo publicado com aula em vídeo.

## Direção visual e referências

- A [Vision Code](https://visioncode-site.vercel.app/) fornece o símbolo, a imagem do olho, Lilita One em peso 400 e Bricolage Grotesque variável de 200 a 800. A paleta base preserva azul `#2340e0`, laranja `#ff5a26`, amarelo `#ffd23d`, creme `#faf3e3`, rosa `#ffc4dd` e marinho `#070d2e`. O site adapta o formato de pílula com sombra dos botões oficiais e cria novos gradientes a partir das cores da marca.
- A [página do Reel Pronto](https://reelpronto.eduardoia.com.br/checkout-novo/) orienta a sequência comercial de demonstração por comando, exemplos de estilos, materiais e perguntas frequentes. O Motion AI usa uma trilha mais ampla de edição, movimento, áudio e produção comercial.
- A gravação local `studio-motion/public/referencias/vision/animacao-referencia.mp4` foi observada para as entradas tipográficas, o ritmo e o escalonamento dos elementos do primeiro plano. O arquivo com o nome exato do briefing não foi localizado. A abertura usa a imagem oficial do olho e geometria original em Three.js.

## Ambiente local

1. Use Node.js 24 e rode `npm ci`.
2. Copie `.env.example` para `.env.local`. Gere `SESSION_SECRET` e `ADMIN_SETUP_TOKEN` separadamente com `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`.
3. Rode `npm run dev` e acesse http://localhost:3000/conta?modo=configurar&next=/admin para criar a primeira conta administrativa. Depois remova `ADMIN_SETUP_TOKEN` do ambiente.
4. Para cadastrar um aluno, use a tela Conta. No painel Alunos, selecione a pessoa e o curso para liberar acesso de avaliação.

Neste checkout local, `.env.local` já contém os segredos gerados. O primeiro acesso ao painel usa o valor de `ADMIN_SETUP_TOKEN` desse arquivo.

O modo local grava dados e arquivos em `.data/`. Para uma instância Node local, `ACADEMY_DATA_DIR` permite definir outro diretório. Mantenha essa pasta privada e faça backup antes de substituir dados.

## Vercel e serviços

Importe o repositório como projeto **Next.js** e defina `APP_URL` com o endereço HTTPS da implantação. Configure `SESSION_SECRET`, `FIREBASE_SERVICE_ACCOUNT` (JSON inteiro em variável privada) e `FIREBASE_STORAGE_BUCKET`. Habilite Cloud Firestore e Cloud Storage no projeto Firebase. As regras incluídas bloqueiam o acesso direto pelo SDK cliente. O backend usa Firebase Admin com IAM da conta de serviço.

O Firestore mantém cursos, usuários, pedidos, progresso, cupons e auditoria em coleções separadas. A página pública consulta apenas o catálogo e a configuração editorial. As operações autenticadas ainda carregam as coleções em conjunto. Valide capacidade e concorrência com o volume previsto antes de abrir as inscrições. A autenticação é feita pelo backend com bcrypt e sessão assinada. Firebase fornece persistência e armazenamento.

Configure `SMTP_URL` e `SMTP_FROM` para confirmação de acesso e recuperação de senha. E-mails de recuperação usam tokens de uso único com validade de 30 minutos. Preencha o suporte e revise o aviso de privacidade com os dados reais do controlador e os prazos de retenção antes da abertura pública.

### Checkout de teste

- Use `MP_MODE=sandbox`, o token de teste `MP_ACCESS_TOKEN`, o segredo `MP_WEBHOOK_SECRET` e, se disponível, o recebedor `MP_COLLECTOR_ID`.
- No Mercado Pago, habilite notificações de pagamento para `https://SEU-DOMINIO/api/webhook`. Cadastre um preço, uma aula publicada e as condições comerciais no painel.
- Abra o checkout com um comprador de teste. Confirme em Compras que a aprovação gera acesso e que um reembolso o remove. Confira também pendência e cancelamento.
- O retorno do navegador mostra instruções. A confirmação depende da assinatura do webhook e da consulta do pagamento pelo servidor.

[Preferências de Checkout Pro](https://www.mercadopago.com.br/developers/pt/reference/online-payments/checkout-pro-preferences/overview) · [Notificações Webhooks](https://www.mercadopago.com.br/developers/pt/docs/checkout-pro-preferences/payment-notifications)

### Conteúdo e edição

O painel recebe arquivos de até 3,5 MB pelo backend. Com Cloud Storage configurado, arquivos maiores de até 750 MB usam uma política assinada e são enviados direto ao bucket. Mantenha o bucket privado e configure CORS para POST com a origem de `APP_URL`. A reprodução no Firebase usa uma URL temporária emitida após validação de acesso. Para URLs HTTPS de terceiros, use um provedor com controle próprio, pois o endereço é enviado ao navegador.

[Envio com formulário assinado](https://docs.cloud.google.com/storage/docs/xml-api/post-object-forms) · [Configuração de CORS](https://docs.cloud.google.com/storage/docs/using-cors)

Os vídeos da galeria são demonstrações gráficas originais e incluem um trecho comprimido do vídeo institucional local da Vision Code. O comparador inicial contrapõe esse trecho de base a uma edição demonstrativa com tipografia. Cadastre sua captação bruta e o resultado final, de mesma duração, em **Página comercial**.

Os materiais originais em `resources/` ficam fora da pasta pública. Os seis pacotes iniciais aparecem em rascunho em **Cursos → Materiais e bônus**, onde podem ser revisados e publicados. Os clipes gráficos podem ser reproduzidos com `scripts/demos.ps1` no Windows com FFmpeg.

## Verificação

```sh
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium webkit
npm run test:e2e
```

O Playwright usa um banco isolado em diretório temporário. Testa a área comercial no Chromium e WebKit com viewport de iPhone, além de cadastro, recuperação por SMTP local, autorização, reprodução, download, progresso, certificado, cupons, preço e capa no Chromium. A compra usa respostas controladas do Mercado Pago para exercitar webhook assinado, liberação, repetição, cancelamento e reembolso. O sandbox remoto requer credenciais e um endereço HTTPS que receba webhooks.

Para repetir os testes com o Firestore Emulator, use um projeto demo vazio e execute `firebase emulators:exec --only firestore --project demo-vision-academy "npm run test:e2e"`.
