import Link from "next/link";

export const metadata = { title: "Assistência para celular" };

const repairs = ["Troca de tela", "Troca de bateria", "Desoxidação interna", "Restauração de apps e dados", "Atualização", "Alto-falante e microfone", "Conectores", "Reparo de placa", "Troca de flex", "Problemas de Wi-Fi"];

export default function PhoneServicePage() {
  return (
    <>
      <section className="detail-hero">
        <div><p className="eyebrow">Especialidade Carinha</p><h1>SEU CELULAR<br /><strong>EM BOAS MÃOS.</strong></h1><p>Reparo técnico para todas as marcas e modelos, com diagnóstico completo e atendimento transparente.</p><Link className="button button-primary" href="/contato">Quero um diagnóstico <span>↗</span></Link></div>
        <div className="detail-phone"><div className="phone-speaker" /><span>CDC</span><i /></div>
      </section>
      <section className="editorial-copy section">
        <p className="eyebrow">Assistência técnica celular</p>
        <div><h2>NÃO É SÓ TROCAR UMA PEÇA.<br /><span>É ENTENDER O PROBLEMA.</span></h2><div><p>Nossos técnicos identificam a origem da falha antes de recomendar qualquer reparo. Isso evita gastos desnecessários e aumenta a vida útil do aparelho.</p><p>Utilizamos componentes selecionados, ferramentas adequadas e testes completos antes da entrega. A proposta é simples: você entende o serviço, aprova o orçamento e recebe seu celular funcionando.</p></div></div>
      </section>
      <section className="repair-catalog">
        <p className="eyebrow">O que fazemos</p>
        <div className="repair-grid">{repairs.map((repair, index) => <article key={repair}><span>{String(index + 1).padStart(2, "0")}</span><div className="repair-symbol">+</div><h3>{repair}</h3></article>)}</div>
      </section>
      <section className="cta-band light-cta"><p>Conte o que está acontecendo</p><h2>DIAGNÓSTICO SEM ENROLAÇÃO.</h2><Link className="button button-dark" href="/contato">Falar com um técnico <span>↗</span></Link></section>
    </>
  );
}
