import Link from "next/link";
import Brand from "./Brand";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <div className="footer-about">
          <Brand footer />
          <p>Assistência técnica e personalizados feitos com cuidado, identidade e transparência.</p>
          <div className="socials"><span>IG</span><span>FB</span><span>YT</span><span>TK</span></div>
        </div>
        <div>
          <h3>Institucional</h3>
          <Link href="/">Home</Link>
          <Link href="/sobre">Sobre nós</Link>
          <Link href="/servicos">Serviços</Link>
          <Link href="/loja">Personalizados</Link>
        </div>
        <div>
          <h3>Assistência</h3>
          <Link href="/servicos/celular">Celulares</Link>
          <Link href="/servicos">Computadores</Link>
          <Link href="/servicos">Notebooks</Link>
          <Link href="/contato">Pedir orçamento</Link>
        </div>
        <div>
          <h3>Nossos contatos</h3>
          <p>contato@carinhadoconserto.com.br</p>
          <p>(48) 9 9159-4799</p>
          <p>Rua João Jacinto Machado, 1631<br />Santo Amaro da Imperatriz - SC</p>
        </div>
      </div>
      <div className="footer-bottom">
        <small>© 2026 Carinha do Conserto. Todos os direitos reservados.</small>
        <Link href="/contato">Política de privacidade</Link>
      </div>
    </footer>
  );
}
