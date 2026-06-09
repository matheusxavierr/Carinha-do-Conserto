import Link from "next/link";
import Brand from "./Brand";

const storeUrl = process.env.NEXT_PUBLIC_STORE_URL || "https://loja.carinhadoconserto.com.br";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <div className="footer-about">
          <Brand footer />
          <p>Assistencia tecnica feita com cuidado, clareza e transparencia.</p>
          <div className="socials"><span>IG</span><span>FB</span><span>YT</span><span>TK</span></div>
        </div>
        <div>
          <h3>Institucional</h3>
          <Link href="/">Home</Link>
          <Link href="/sobre">Sobre nos</Link>
          <Link href="/servicos">Servicos</Link>
          <a href={storeUrl}>Personalizados</a>
        </div>
        <div>
          <h3>Assistencia</h3>
          <Link href="/servicos/celular">Celulares</Link>
          <Link href="/servicos">Computadores</Link>
          <Link href="/servicos">Notebooks</Link>
          <Link href="/contato">Pedir orcamento</Link>
        </div>
        <div>
          <h3>Nossos contatos</h3>
          <p>contato@carinhadoconserto.com.br</p>
          <p>(48) 9 9159-4799</p>
          <p>Rua Joao Jacinto Machado, 1631<br />Santo Amaro da Imperatriz - SC</p>
        </div>
      </div>
      <div className="footer-bottom">
        <small>© 2026 Carinha do Conserto. Todos os direitos reservados.</small>
        <Link href="/contato">Politica de privacidade</Link>
      </div>
    </footer>
  );
}
