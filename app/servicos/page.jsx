import Link from "next/link";
import SectionTitle from "@/components/SectionTitle";

export const metadata = { title: "Serviços" };

const categories = [
  { title: "Celulares", lead: "Do vidro quebrado ao aparelho que não liga.", items: ["Troca de tela", "Troca de bateria", "Conectores e flex", "Câmera e áudio", "Desoxidação", "Software e dados"], code: "01", href: "/servicos/celular" },
  { title: "Computadores", lead: "Mais desempenho, estabilidade e vida útil.", items: ["Diagnóstico completo", "Limpeza preventiva", "Upgrade de peças", "Formatação", "Remoção de vírus", "Montagem de PC"], code: "02", href: "/contato" },
  { title: "Notebooks", lead: "Reparo técnico sem trocar o que ainda funciona.", items: ["Tela e teclado", "Reparo de placa", "Conector de carga", "Refrigeração", "Sistema operacional", "Recuperação de dados"], code: "03", href: "/contato" },
];

export default function ServicesPage() {
  return (
    <>
      <section className="page-hero">
        <p className="eyebrow">Assistência técnica</p>
        <h1>TUDO QUE SEU APARELHO<br /><strong>PRECISA PARA VOLTAR.</strong></h1>
        <p>Diagnóstico responsável, peças de qualidade e comunicação clara do começo ao fim.</p>
      </section>
      <section className="section service-list-section">
        <SectionTitle eyebrow="Nossas especialidades" intro="Você aprova o orçamento antes. Nós cuidamos do resto.">
          SOLUÇÕES PARA<br /><span>CADA PROBLEMA.</span>
        </SectionTitle>
        <div className="service-list">
          {categories.map((service) => (
            <article key={service.title}>
              <span className="service-number">{service.code}</span>
              <div><p className="eyebrow">Assistência</p><h2>{service.title}</h2><p>{service.lead}</p></div>
              <ul>{service.items.map((item) => <li key={item}>↗ {item}</li>)}</ul>
              <Link className="round-link" href={service.href}>↗</Link>
            </article>
          ))}
        </div>
      </section>
      <section className="process-strip">
        <div><span>01</span><b>Você chama</b><p>Conte o que aconteceu.</p></div>
        <div><span>02</span><b>Nós avaliamos</b><p>Diagnóstico e orçamento claros.</p></div>
        <div><span>03</span><b>Você aprova</b><p>Nada é feito sem sua autorização.</p></div>
        <div><span>04</span><b>Nós entregamos</b><p>Teste final e garantia do serviço.</p></div>
      </section>
      <section className="cta-band"><p>Seu aparelho precisa de ajuda?</p><h2>VAMOS RESOLVER.</h2><Link className="button button-light" href="/contato">Pedir orçamento <span>↗</span></Link></section>
    </>
  );
}
