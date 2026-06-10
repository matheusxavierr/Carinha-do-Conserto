import Shop from "@/components/Shop";
import SectionTitle from "@/components/SectionTitle";
import { getCaseStyles, getCaseTaxonomy } from "@/lib/products";

export const metadata = { title: "Capinhas" };
export const dynamic = "force-dynamic";

export default async function ShopPage() {
  const [products, taxonomy] = await Promise.all([getCaseStyles(), getCaseTaxonomy()]);

  return (
    <>
      <section className="shop-hero">
        <div className="shop-hero-copy"><p className="eyebrow">Carinha custom</p><h1>SUA IDEIA.<br /><strong>DO SEU JEITO.</strong></h1><p>Escolha seu celular, encontre um estilo e transforme fotos, frases e momentos em uma capinha única.</p><a className="button button-primary" href="#produtos">Encontrar minha capinha <span>↓</span></a></div>
        <div className="shop-hero-image"><img src="/hero-products.png" alt="Capinhas personalizadas" /><span>100%<br /><b>VOCÊ</b></span></div>
      </section>
      <section className="section" id="produtos">
        <SectionTitle eyebrow="Escolha o seu celular" intro="Primeiro o aparelho. Depois, o estilo que mais combina com você.">
          SUA CAPINHA.<br /><span>SEU ESTILO.</span>
        </SectionTitle>
        <Shop initialProducts={products} initialTaxonomy={taxonomy} />
      </section>
      <section className="custom-process dark-section section">
        <SectionTitle eyebrow="Sem complicação" light>VOCÊ IMAGINA.<br /><span>A GENTE FAZ.</span></SectionTitle>
        <div className="process-grid"><article><span>01</span><h3>Escolha</h3><p>Selecione a marca e o modelo do celular.</p></article><article><span>02</span><h3>Combine</h3><p>Escolha o estilo que tem a sua cara.</p></article><article><span>03</span><h3>Personalize</h3><p>Envie suas referências e conte sua ideia.</p></article><article><span>04</span><h3>Receba</h3><p>Aprove a arte e receba sua capinha.</p></article></div>
      </section>
    </>
  );
}
