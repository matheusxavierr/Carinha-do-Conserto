"use client";

import Link from "next/link";
import { useCart } from "@/components/CartContext";

function money(cents) {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(cents / 100);
}

export default function CartPage() {
  const { items, ready, subtotalCents, updateQuantity, removeItem } = useCart();

  if (!ready) return <section className="cart-page"><p>Carregando carrinho...</p></section>;

  return (
    <section className="cart-page">
      <div className="cart-title"><p className="eyebrow">Sua seleção</p><h1>Carrinho</h1></div>
      {!items.length ? (
        <div className="empty-cart">
          <h2>Seu carrinho está vazio</h2>
          <p>Escolha seu aparelho e encontre uma capinha com a sua cara.</p>
          <Link className="button button-primary" href="/">Ver capinhas</Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-items">
            {items.map((item) => (
              <article className="cart-item" key={item.key}>
                <div className={`cart-item-art product-art ${item.art}`}>
                  {item.imageUrl ? <img className="product-image" src={item.imageUrl} alt="" /> : <div className="case-mock"><i /><b>{item.title}</b></div>}
                </div>
                <div className="cart-item-copy">
                  <span>{item.brand}</span>
                  <h2>{item.title}</h2>
                  <p>{item.phoneModel}</p>
                  <button type="button" onClick={() => removeItem(item.key)}>Remover</button>
                </div>
                <div className="quantity-control">
                  <button type="button" onClick={() => updateQuantity(item.key, item.quantity - 1)}>−</button>
                  <span>{item.quantity}</span>
                  <button type="button" onClick={() => updateQuantity(item.key, item.quantity + 1)}>+</button>
                </div>
                <strong>{money(item.priceCents * item.quantity)}</strong>
              </article>
            ))}
          </div>
          <aside className="cart-summary">
            <h2>Resumo</h2>
            <div><span>Subtotal</span><b>{money(subtotalCents)}</b></div>
            <div><span>Frete</span><b>Calculado no checkout</b></div>
            <p>Você poderá revisar endereço, entrega e pagamento antes de finalizar.</p>
            <Link className="button button-primary" href="/checkout">Continuar para entrega</Link>
            <Link href="/">Continuar comprando</Link>
          </aside>
        </div>
      )}
    </section>
  );
}
