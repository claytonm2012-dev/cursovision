import type {Metadata} from "next";
import Link from "next/link";
import Image from "next/image";
import "./styles.css";
export const metadata:Metadata={
  title:{default:"Vision Code Academy | Muse AI e Motion Design",template:"%s | Vision Code Academy"},
  description:"Aprenda inteligência artificial, produtividade, criação de conteúdo, automação e Motion Design na Vision Code Academy.",
  icons:{icon:"/brand/symbol.svg"},
  openGraph:{title:"Vision Code Academy",description:"Aprenda inteligência artificial. Crie novas possibilidades.",images:["/brand/muse-3d.webp"],locale:"pt_BR",type:"website"},
  metadataBase:new URL(process.env.APP_URL||"http://localhost:3000")
};
export default function Layout({children}:{children:React.ReactNode}){
  return <html lang="pt-BR"><body>
    <a className="skip" href="#conteudo">Ir para o conteúdo</a>
    <header className="topbar"><div className="nav-inner">
      <Link href="/" className="logo"><Image src="/brand/symbol.svg" alt="" width={31} height={31}/> <span>VISION CODE<small>ACADEMY</small></span></Link>
      <nav aria-label="Principal"><Link href="/#inicio">Início</Link><Link href="/#muse-ai">Muse AI</Link><a href="/motion-design">Motion Design</a><Link href="/#formacoes">Formações</Link><Link href="/#duvidas">Dúvidas frequentes</Link></nav>
      <Link className="button outline mini" href="/aluno">Área do aluno</Link>
    </div></header>
    <main id="conteudo">{children}</main>
    <footer>
      <div className="shell footer-inner"><Link href="/" className="logo"><Image src="/brand/symbol.svg" alt="" width={31} height={31}/> VISION CODE ACADEMY</Link><Link href="/privacidade">Privacidade</Link><Link href="/admin">Administração</Link></div>
      <div className="shell footer-verification"><small>Impact-Site-Verification: 6ce1cd06-706d-4db8-9df3-b6c5f7f52539</small></div>
    </footer>
  </body></html>;
}
