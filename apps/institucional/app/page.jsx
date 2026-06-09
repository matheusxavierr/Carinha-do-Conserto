import Link from "next/link";
import SectionTitle from "@/components/SectionTitle";
import ContactForm from "@/components/ContactForm";
import GoogleReviews from "@/components/GoogleReviews";

const benefits = [
  ["01", "Peças de qualidade", "Componentes selecionados e serviço pensado para durar."],
  ["02", "Técnicos experientes", "Diagnóstico claro e reparo feito por quem entende."],
  ["03", "Garantia real", "Você sabe o que foi feito e conta com suporte depois."],
  ["04", "Preço transparente", "Orçamento aprovado antes de qualquer intervenção."],
];

const services = [
  ["CELULAR", "Tela, bateria, conectores, câmera, microfone e recuperação de software.", "/servicos/celular", "phone-visual"],
  ["COMPUTADOR", "Diagnóstico, limpeza, upgrades e reparos para seu PC voltar a render.", "/servicos", "desktop-visual"],
  ["NOTEBOOK", "Manutenção de placa, tela, teclado, refrigeração e sistema operacional.", "/servicos", "notebook-visual"],
];

export default function Home() {
  return (
    <>
      <section className="home-hero">
        <div className="hero-grid" />
        <div className="home-hero-copy">
          <p className="eyebrow"><span /> Tecnologia cuidada do jeito certo</p>
          <h1>SEU APARELHO.<br /><strong>NOSSA MISSÃO.</strong></h1>
          <p>Assistência técnica para celulares, computadores e notebooks em Santo Amaro da Imperatriz. Diagnóstico honesto, reparo cuidadoso e delivery gratuito na região.</p>
          <div className="hero-actions">
            <Link className="button button-primary" href="/contato">Pedir orçamento <span>↗</span></Link>
            <Link className="text-link" href="/servicos">Conhecer serviços <span>↓</span></Link>
          </div>
          <div className="hero-proof">
            <strong>+900</strong>
            <span>aparelhos reparados<br />com transparência</span>
          </div>
        </div>
        <div className="repair-visual" aria-label="Ilustração de bancada de assistência técnica">
          <div className="repair-glow" />
          <div className="circuit-board">
            <i /><i /><i /><i /><i />
            <span className="chip">CDC</span>
          </div>
          <div className="tool tool-one" />
          <div className="tool tool-two" />
          <div className="repair-badge"><b>8 KM</b><span>delivery grátis</span></div>
        </div>
        <div className="marquee"><div>CELULARES <span>✦</span> COMPUTADORES <span>✦</span> NOTEBOOKS <span>✦</span> PERSONALIZADOS <span>✦</span> CELULARES <span>✦</span></div></div>
      </section>

      <section className="benefits section dark-section">
        <SectionTitle
          eyebrow="Por que nós?"
          intro="Conserto bom não é só fazer voltar a ligar. É explicar, cuidar e entregar confiança."
          light
        >
          DIFERENÇA QUE<br /><span>VOCÊ PERCEBE.</span>
        </SectionTitle>
        <div className="benefit-grid">
          {benefits.map(([number, title, text]) => (
            <article key={title}><span>{number}</span><div className="line-icon">✦</div><h3>{title}</h3><p>{text}</p></article>
          ))}
        </div>
      </section>

      <section className="section">
        <SectionTitle
          eyebrow="Assistência completa"
          intro="Soluções para os aparelhos que fazem parte da sua rotina."
        >
          FAZEMOS VOLTAR<br /><span>A FUNCIONAR.</span>
        </SectionTitle>
        <div className="service-grid">
          {services.map(([title, text, href, visual]) => (
            <article className="service-card" key={title}>
              <div className={`service-visual ${visual}`}><span>{title.slice(0, 1)}</span></div>
              <p>Assistência técnica</p>
              <h3>{title}</h3>
              <div className="service-card-bottom"><p>{text}</p><Link href={href}>↗</Link></div>
            </article>
          ))}
        </div>
        <div className="center-action"><Link className="button button-dark" href="/servicos">Ver todos os serviços <span>↗</span></Link></div>
      </section>

      <section className="custom-feature">
        <div className="custom-feature-image">
          <img src="/hero-products.png" alt="Capinhas e quadros personalizados" />
        </div>
        <div className="custom-feature-copy">
          <p className="eyebrow">Carinha custom</p>
          <h2>CONSERTO É CUIDADO.<br /><span>PERSONALIZAR É IDENTIDADE.</span></h2>
          <p>Além de cuidar do seu aparelho, transformamos fotos, frases e momentos em capinhas e quadros únicos.</p>
          <a className="button button-light" href={process.env.NEXT_PUBLIC_STORE_URL || "https://loja.carinhadoconserto.com.br"}>Conhecer personalizados <span>↗</span></a>
        </div>
      </section>

      <section className="reviews section">
        <SectionTitle eyebrow="Avaliações do Google">QUEM CONFIA,<br /><span>RECOMENDA.</span></SectionTitle>
        <GoogleReviews />
      </section>

      <section className="home-contact section dark-section">
        <div className="contact-copy">
          <p className="eyebrow">Estamos por perto</p>
          <h2>PODE CHAMAR.<br /><span>A GENTE RESOLVE.</span></h2>
          <p>Atendimento em Santo Amaro da Imperatriz e coleta gratuita em um raio de 8 km.</p>
          <a className="whatsapp-button" href="https://wa.me/5548991594799" target="_blank" rel="noopener noreferrer">Falar pelo WhatsApp ↗</a>
        </div>
        <ContactForm compact />
      </section>
    </>
  );
}
