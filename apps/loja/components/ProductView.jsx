"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/components/CartContext";

function money(cents) {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(cents / 100);
}

export default function ProductView({ product, phoneModel, brand }) {
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const { addItem } = useCart();
  const router = useRouter();

  function add() {
    addItem({
      slug: product.slug,
      title: product.title,
      priceCents: product.priceCents,
      price: product.price,
      imageUrl: product.imageUrl,
      art: product.art,
      phoneModel,
      brand,
      quantity,
    });
    setAdded(true);
  }

  return (
    <section className="product-page">
      <div className="product-breadcrumb"><Link href="/">Capinhas</Link><span>/</span><span>{product.title}</span></div>
      <div className="product-detail-grid">
        <div className={`product-detail-art product-art ${product.art}`}>
          {product.imageUrl ? <img className="product-image" src={product.imageUrl} alt={product.title} /> : (
            <div className="case-mock product-case"><i /><b>{product.title}</b></div>
          )}
        </div>
        <div className="product-detail-copy">
          <p className="eyebrow">{product.metadata?.style_slug || "Capinhas"} · {product.metadata?.collection_slug || "Colecao"}</p>
          <h1>{product.title}</h1>
          <div className="product-detail-price">
            <strong>{money(product.priceCents)}</strong>
            <span>ou em até 3x sem juros</span>
          </div>
          <div className="product-device">
            <span>Modelo selecionado</span>
            <b>{phoneModel || "Selecione um aparelho no catálogo"}</b>
            <Link href="/">Trocar aparelho</Link>
          </div>
          <div className="product-benefits">
            <p><b>Arte exclusiva</b><span>Produzida para o modelo selecionado.</span></p>
            <p><b>Proteção e acabamento</b><span>Encaixe preciso e impressão resistente.</span></p>
            <p><b>Compra segura</b><span>Pix ou cartão via checkout protegido.</span></p>
          </div>
          <div className="product-buy-row">
            <div className="quantity-control">
              <button type="button" onClick={() => setQuantity((value) => Math.max(1, value - 1))}>−</button>
              <span>{quantity}</span>
              <button type="button" onClick={() => setQuantity((value) => value + 1)}>+</button>
            </div>
            <button className="button button-primary" disabled={!phoneModel} type="button" onClick={add}>
              {added ? "Adicionado ao carrinho" : "Adicionar ao carrinho"}
            </button>
          </div>
          {added && <button className="product-checkout-link" type="button" onClick={() => router.push("/carrinho")}>Ver carrinho e finalizar</button>}
          {!phoneModel && <p className="product-warning">Volte ao catálogo e escolha o modelo do celular antes de comprar.</p>}
        </div>
      </div>
    </section>
  );
}
