import Link from "next/link";
import SectionTitle from "@/components/SectionTitle";

export const metadata = { title: "Sobre nós" };

const values = [
  ["01", "Clareza", "Explicamos o problema e as opções antes de começar."],
  ["02", "Cuidado", "Cada aparelho e cada criação carregam a história de alguém."],
  ["03", "Capricho", "Do reparo à impressão, detalhe não é um extra: é o padrão."],
];

export default function AboutPage() {
  return (
    <>
      <section className="about-hero">
        <div className="about-copy"><p className="eyebrow">Sobre o Carinha</p><h1>TECNOLOGIA É SOBRE<br /><strong>PESSOAS.</strong></h1><p>Antes de ser um aparelho quebrado, existe uma rotina parada. Antes de ser uma capinha, existe uma ideia querendo ganhar forma.</p></div>
        <div className="about-art"><span>DESDE</span><b>2016</b><i>SC</i></div>
      </section>
      <section className="story section">
        <SectionTitle eyebrow="Nossa história">UMA MARCA FEITA<br /><span>PARA CUIDAR.</span></SectionTitle>
        <div className="story-grid"><div className="story-lead">O Carinha do Conserto nasceu em Santo Amaro da Imperatriz com uma proposta simples: tornar a assistência técnica mais humana, honesta e fácil de entender.</div><div><p>Ao longo dos anos, acompanhamos a evolução da tecnologia e ampliamos nossos serviços sem abrir mão da proximidade. Celulares, computadores e notebooks passam por diagnóstico cuidadoso, comunicação transparente e testes antes da entrega.</p><p>Essa mesma atenção abriu espaço para a linha de personalizados. Percebemos que tecnologia também é expressão, memória e presente. Hoje, o Carinha une reparo técnico e criação visual sob a mesma promessa: fazer bem feito.</p></div></div>
      </section>
      <section className="numbers"><div><b>+900</b><span>aparelhos reparados</span></div><div><b>+2.500</b><span>criações personalizadas</span></div><div><b>10</b><span>anos de experiência</span></div></section>
      <section className="values section dark-section">
        <SectionTitle eyebrow="O que guia a gente" light>O JEITO CARINHA<br /><span>DE FAZER.</span></SectionTitle>
        <div className="value-grid">{values.map(([number, title, text]) => <article key={title}><span>{number}</span><h3>{title}</h3><p>{text}</p></article>)}</div>
      </section>
      <section className="cta-band"><p>Da assistência à personalização</p><h2>CONTE COM A GENTE.</h2><Link className="button button-light" href="/contato">Fale conosco <span>↗</span></Link></section>
    </>
  );
}
