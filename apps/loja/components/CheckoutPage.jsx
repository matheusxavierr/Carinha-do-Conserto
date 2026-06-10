"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "@/components/CartContext";

function digits(value = "") { return value.replace(/\D/g, ""); }
function money(cents) { return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(cents / 100); }
function cpfMask(value) { return digits(value).slice(0, 11).replace(/^(\d{3})(\d)/, "$1.$2").replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3").replace(/\.(\d{3})(\d)/, ".$1-$2"); }
function phoneMask(value) {
  const valueDigits = digits(value).slice(0, 11);
  return valueDigits.length > 10
    ? valueDigits.replace(/^(\d{2})(\d)/, "($1) $2").replace(/(\d{5})(\d)/, "$1-$2")
    : valueDigits.replace(/^(\d{2})(\d)/, "($1) $2").replace(/(\d{4})(\d)/, "$1-$2");
}

export default function CheckoutPage() {
  const { items, ready, subtotalCents, clearCart } = useCart();
  const [step, setStep] = useState(1);
  const [customer, setCustomer] = useState({ name: "", cpf: "", email: "", phone: "" });
  const [address, setAddress] = useState({ cep: "", state: "", city: "", neighborhood: "", street: "", number: "", complement: "" });
  const [shippingOptions, setShippingOptions] = useState([]);
  const [shipping, setShipping] = useState(null);
  const [payment, setPayment] = useState("pix");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [pix, setPix] = useState(null);

  useEffect(() => {
    if (digits(address.cep).length !== 8) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(`https://viacep.com.br/ws/${digits(address.cep)}/json/`, { signal: controller.signal });
        const data = await response.json();
        if (!data.erro) setAddress((current) => ({
          ...current,
          cep: data.cep || current.cep,
          state: data.uf || "",
          city: data.localidade || "",
          neighborhood: data.bairro || "",
          street: data.logradouro || "",
        }));
      } catch {}
    }, 250);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [address.cep]);

  const shippingCents = shipping?.priceCents || 0;
  const totalCents = subtotalCents + shippingCents;
  const payloadItems = items.map((item) => ({
    productName: item.title,
    productType: "case",
    phoneModel: item.phoneModel,
    quantity: item.quantity,
  }));

  function field(target, setter) {
    return (event) => setter((current) => ({ ...current, [target]: event.target.value }));
  }

  async function calculateShipping(event) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.checkValidity()) return form.reportValidity();
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/shipping/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productName: items[0].title, destinationPostalCode: address.cep }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Não foi possível calcular o frete.");
      setShippingOptions(data.options || []);
      setShipping(data.options?.[0] || null);
      setStep(2);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  async function finishOrder() {
    if (!shipping) return setError("Selecione uma opção de frete.");
    setLoading(true);
    setError("");
    try {
      const orderResponse = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: payloadItems,
          productName: items[0].title,
          productType: "case",
          paymentMethod: payment,
          shippingServiceId: shipping.id,
          customer,
          address,
        }),
      });
      const orderData = await orderResponse.json();
      if (!orderResponse.ok) throw new Error(orderData.error || "Não foi possível criar o pedido.");

      const common = {
        orderId: orderData.order.id,
        orderNumber: orderData.order.orderNumber,
        items: payloadItems,
        productName: items[0].title,
        destinationPostalCode: address.cep,
        shippingServiceId: shipping.id,
      };

      if (payment === "pix") {
        const response = await fetch("/api/payments/pix", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...common, name: customer.name, cpf: customer.cpf }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Não foi possível gerar o Pix.");
        setPix(data);
        clearCart();
      } else {
        const response = await fetch("/api/payments/infinitepay", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...common, customer, address }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Não foi possível abrir o checkout.");
        clearCart();
        window.location.href = data.checkoutUrl;
      }
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  if (!ready) return <section className="checkout-page"><p>Carregando checkout...</p></section>;
  if (!items.length && !pix) return <section className="checkout-page empty-cart"><h1>Seu carrinho está vazio</h1><Link className="button button-primary" href="/">Voltar para capinhas</Link></section>;
  if (pix) return (
    <section className="checkout-page pix-checkout-result">
      <div><p className="eyebrow">Pedido criado</p><h1>Pague com Pix</h1><p>Escaneie o QR Code ou copie o código. A cobrança expira em 30 minutos.</p></div>
      <img src={pix.qrCodeImage} alt="QR Code Pix" />
      <textarea readOnly value={pix.copyPaste} />
      <button className="button button-primary" type="button" onClick={() => navigator.clipboard.writeText(pix.copyPaste)}>Copiar código Pix</button>
    </section>
  );

  return (
    <section className="checkout-page">
      <div className="checkout-heading"><div><p className="eyebrow">Finalizar compra</p><h1>Checkout</h1></div><div className="checkout-steps"><span className={step === 1 ? "active" : "done"}>1 Entrega</span><span className={step === 2 ? "active" : ""}>2 Pagamento</span></div></div>
      <div className="checkout-layout">
        <div className="checkout-main">
          {step === 1 ? (
            <form className="checkout-form" onSubmit={calculateShipping}>
              <div className="checkout-card">
                <h2>Seus dados</h2>
                <div className="checkout-fields">
                  <label className="wide">Nome completo<input value={customer.name} onChange={field("name", setCustomer)} required /></label>
                  <label>CPF<input value={customer.cpf} onChange={(event) => setCustomer((current) => ({ ...current, cpf: cpfMask(event.target.value) }))} required /></label>
                  <label>Telefone<input value={customer.phone} onChange={(event) => setCustomer((current) => ({ ...current, phone: phoneMask(event.target.value) }))} required /></label>
                  <label className="wide">E-mail<input type="email" value={customer.email} onChange={field("email", setCustomer)} required /></label>
                </div>
              </div>
              <div className="checkout-card">
                <h2>Endereço de entrega</h2>
                <div className="checkout-fields">
                  <label>CEP<input value={address.cep} onChange={field("cep", setAddress)} required /></label>
                  <label>Estado<input value={address.state} onChange={field("state", setAddress)} required /></label>
                  <label className="wide">Rua<input value={address.street} onChange={field("street", setAddress)} required /></label>
                  <label>Número<input value={address.number} onChange={field("number", setAddress)} required /></label>
                  <label>Complemento<input value={address.complement} onChange={field("complement", setAddress)} /></label>
                  <label>Bairro<input value={address.neighborhood} onChange={field("neighborhood", setAddress)} required /></label>
                  <label>Cidade<input value={address.city} onChange={field("city", setAddress)} required /></label>
                </div>
              </div>
              {error && <p className="checkout-error">{error}</p>}
              <button className="button button-primary checkout-next" disabled={loading}>{loading ? "Calculando frete..." : "Continuar para pagamento"}</button>
            </form>
          ) : (
            <div className="checkout-payment">
              <div className="checkout-card">
                <h2>Entrega</h2>
                <div className="checkout-shipping-options">
                  {shippingOptions.map((option) => <label className={shipping?.id === option.id ? "selected" : ""} key={option.id}><input type="radio" checked={shipping?.id === option.id} onChange={() => setShipping(option)} /><span><b>{option.name}</b><small>{option.company} · {option.deliveryTime} dias úteis</small></span><strong>{money(option.priceCents)}</strong></label>)}
                </div>
              </div>
              <div className="checkout-card">
                <h2>Forma de pagamento</h2>
                <div className="checkout-payment-options">
                  <label className={payment === "pix" ? "selected" : ""}><input type="radio" checked={payment === "pix"} onChange={() => setPayment("pix")} /><b>Pix</b><span>QR Code e confirmação rápida.</span></label>
                  <label className={payment === "cartao" ? "selected" : ""}><input type="radio" checked={payment === "cartao"} onChange={() => setPayment("cartao")} /><b>Cartão</b><span>Checkout seguro pela InfinitePay.</span></label>
                </div>
                {payment === "cartao" && <p className="infinitepay-note"><b>Pagamento via InfinitePay</b> Você será redirecionado para um ambiente protegido para concluir o pagamento.</p>}
              </div>
              {error && <p className="checkout-error">{error}</p>}
              <div className="checkout-actions"><button type="button" onClick={() => setStep(1)}>Voltar</button><button className="button button-primary" disabled={loading} type="button" onClick={finishOrder}>{loading ? "Processando..." : payment === "pix" ? "Gerar Pix" : "Ir para checkout seguro"}</button></div>
            </div>
          )}
        </div>
        <aside className="checkout-summary">
          <h2>Seu pedido</h2>
          {items.map((item) => <div className="checkout-summary-item" key={item.key}><span>{item.quantity}x</span><div><b>{item.title}</b><small>{item.phoneModel}</small></div><strong>{money(item.priceCents * item.quantity)}</strong></div>)}
          <div className="checkout-summary-line"><span>Subtotal</span><b>{money(subtotalCents)}</b></div>
          <div className="checkout-summary-line"><span>Frete</span><b>{shipping ? money(shippingCents) : "A calcular"}</b></div>
          <div className="checkout-summary-total"><span>Total</span><b>{money(totalCents)}</b></div>
        </aside>
      </div>
    </section>
  );
}
