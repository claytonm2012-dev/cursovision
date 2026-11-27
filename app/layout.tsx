import type {Metadata} from "next";
import Link from "next/link";
import Image from "next/image";
import "./styles.css";
export const metadata:Metadata={
  title:{default:"Motion AI | Vision Code Academy",template:"%s | Vision Code Academy"},
  description:"Aprenda edição audiovisual, Motion Design e inteligência artificial com a Vision Code Academy.",
  icons:{icon:"/brand/symbol.svg"},
  openGraph:{title:"Motion AI | Vision Code Academy",description:"Você tem a ideia. A inteligência artificial dá movimento.",images:["/brand/eye.webp"],locale:"pt_BR",type:"website"},
  metadataBase:new URL(process.env.APP_URL||"http://localhost:3000")
};
export default function Layout({children}:{children:React.ReactNode}){
  return <html lang="pt-BR"><body>
    <a className="skip" href="#conteudo">Ir para o conteúdo</a>
    <header className="topbar"><div className="nav-inner">
      <Link href="/" className="logo"><Image src="/brand/symbol.svg" alt="" width={31} height={31}/> <span>VISION CODE<small>ACADEMY</small></span></Link>
      <nav aria-label="Principal"><Link href="/#metodo">O método</Link><Link href="/#estilos">Estilos</Link><Link href="/#trilha">Treinamento</Link></nav>
      <Link className="button outline mini" href="/aluno">Área do aluno</Link>
    </div></header>
    <main id="conteudo">{children}</main>
    <footer><div className="shell footer-inner"><Link href="/" className="logo"><Image src="/brand/symbol.svg" alt="" width={31} height={31}/> VISION CODE ACADEMY</Link><Link href="/privacidade">Privacidade</Link><Link href="/admin">Administração</Link></div></footer>
  </body></html>;
}
