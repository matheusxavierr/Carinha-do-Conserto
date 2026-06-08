import Shop from "@/components/Shop";
import SectionTitle from "@/components/SectionTitle";
import { getCatalogProducts } from "@/lib/products";

export const metadata = { title: "Personalizados" };
export const dynamic = "force-dynamic";

export default async function ShopPage() {
  const products = await getCatalogProducts();

  return (
    <>
      <section className="shop-hero">
        <div className="shop-hero-copy"><p className="eyebrow">Carinha custom</p><h1>SUA IDEIA.<br /><strong>DO SEU JEITO.</strong></h1><p>Fotos, frases e momentos transformados em capinhas e quadros únicos, criados especialmente para você.</p><a className="button button-primary" href="#produtos">Escolher um produto <span>↓</span></a></div>
        <div className="shop-hero-image"><img src="/hero-products.png" alt="Capinhas e quadros personalizados" /><span>100%<br /><b>VOCÊ</b></span></div>
      </section>
      <section className="section" id="produtos">
        <SectionTitle eyebrow="Escolha o seu" intro="Você manda a ideia. Nós criamos a arte e enviamos para sua aprovação.">
          FEITO PRA <span>COMBINAR</span><br />COM VOCÊ.
        </SectionTitle>
        <Shop initialProducts={products} />
      </section>
      <section className="custom-process dark-section section">
        <SectionTitle eyebrow="Sem complicação" light>VOCÊ IMAGINA.<br /><span>A GENTE FAZ.</span></SectionTitle>
        <div className="process-grid"><article><span>01</span><h3>Escolha</h3><p>Selecione sua capinha, quadro ou kit.</p></article><article><span>02</span><h3>Personalize</h3><p>Envie foto, frase ou conte sua ideia.</p></article><article><span>03</span><h3>Aprove</h3><p>Receba a arte antes da produção.</p></article><article><span>04</span><h3>Receba</h3><p>Produzimos e enviamos com cuidado.</p></article></div>
      </section>
    </>
  );
}
