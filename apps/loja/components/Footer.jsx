import Brand from "./Brand";

const institutionalUrl = process.env.NEXT_PUBLIC_INSTITUTIONAL_URL || "https://carinhadoconserto.com.br";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <div className="footer-about">
          <Brand footer />
          <p>Capinhas, quadros e kits personalizados do seu jeito.</p>
          <div className="socials"><span>IG</span><span>FB</span><span>YT</span><span>TK</span></div>
        </div>
        <div>
          <h3>Loja</h3>
          <a href="/">Personalizados</a>
          <a href="#produtos">Produtos</a>
          <a href="/admin">Administracao</a>
        </div>
        <div>
          <h3>Institucional</h3>
          <a href={institutionalUrl}>Site principal</a>
          <a href={`${institutionalUrl}/sobre`}>Sobre nos</a>
          <a href={`${institutionalUrl}/servicos`}>Assistencia tecnica</a>
          <a href={`${institutionalUrl}/contato`}>Contato</a>
        </div>
        <div>
          <h3>Atendimento</h3>
          <p>contato@carinhadoconserto.com.br</p>
          <p>(48) 9 9159-4799</p>
          <p>Santo Amaro da Imperatriz - SC</p>
        </div>
      </div>
      <div className="footer-bottom">
        <small>© 2026 Carinha do Conserto. Todos os direitos reservados.</small>
        <a href={`${institutionalUrl}/contato`}>Politica de privacidade</a>
      </div>
    </footer>
  );
}
