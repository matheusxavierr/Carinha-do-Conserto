"use client";

import { useEffect, useMemo, useState } from "react";

const products = [
  { category: "capinha", kind: "case", label: "Capinhas", title: "Capinha personalizada", price: "49,90", art: "purple-case", badge: "Mais pedido" },
  { category: "quadro", kind: "frame", label: "Quadros", title: "Quadro personalizado", price: "39,90", art: "art-frame" },
  { category: "capinha", kind: "case", label: "Capinhas", title: "Capinha com foto", price: "54,90", art: "black-case", badge: "Novo" },
  { category: "kit", kind: "kit", label: "Kits", title: "Kit capinha + quadro", price: "79,90", art: "art-kit" },
  { category: "teste", kind: "case", label: "Teste", title: "Teste Pix", price: "1,00", art: "test-product", badge: "Teste Pix" },
];

const frameSizes = ["A5 (15 x 21 cm)", "A4 (21 x 30 cm)", "A3 (30 x 42 cm)", "30 x 40 cm", "40 x 60 cm"];

function RequiredText() {
  return <small className="required-hint">Obrigatório</small>;
}

function formatCpf(value) {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  return digits
    .replace(/^(\d{3})(\d)/, "$1.$2")
    .replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d)/, ".$1-$2");
}

function formatPhone(value) {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (digits.length <= 10) {
    return digits
      .replace(/^(\d{2})(\d)/, "($1) $2")
      .replace(/(\d{4})(\d)/, "$1-$2");
  }
  return digits
    .replace(/^(\d{2})(\d)/, "($1) $2")
    .replace(/(\d{5})(\d)/, "$1-$2");
}

function PhoneModelField({ prefix = "celular" }) {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [manual, setManual] = useState(false);

  useEffect(() => {
    if (manual || query.trim().length < 2) {
      setSuggestions([]);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const response = await fetch(`/api/phone-models?q=${encodeURIComponent(query.trim())}`, {
          signal: controller.signal,
        });
        const data = await response.json();
        setSuggestions(data.models ?? []);
        setOpen(true);
      } catch (error) {
        if (error.name !== "AbortError") setSuggestions([]);
      } finally {
        setLoading(false);
      }
    }, 320);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, manual]);

  function selectModel(model) {
    setQuery(model);
    setSuggestions([]);
    setOpen(false);
  }

  return (
    <div className="phone-model-field">
      <label>
        <span>Modelo do celular <RequiredText /></span>
        <div className="autocomplete">
          <input
            autoComplete="off"
            name={`${prefix}_modelo`}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setOpen(true);
            }}
            onFocus={() => query.length >= 2 && setOpen(true)}
            placeholder={manual ? "Digite marca e modelo completos" : "Comece a digitar. Ex.: Galaxy S23"}
            required
          />
          {loading && <span className="field-loading">Buscando...</span>}
          {open && !manual && query.length >= 2 && (
            <div className="suggestion-list">
              {suggestions.map((model) => (
                <button type="button" key={model} onClick={() => selectModel(model)}>
                  {model}
                </button>
              ))}
              {!loading && suggestions.length === 0 && <p>Nenhum modelo encontrado.</p>}
            </div>
          )}
        </div>
      </label>
      <button
        type="button"
        className="manual-model"
        onClick={() => {
          setManual(!manual);
          setQuery("");
          setOpen(false);
        }}
      >
        {manual ? "Voltar para as sugestões" : "Não achou seu modelo? Digite ele aqui"}
      </button>
    </div>
  );
}

function CustomerFields() {
  const [cpf, setCpf] = useState("");
  const [phone, setPhone] = useState("");

  return (
    <fieldset className="form-section">
      <legend>Seus dados</legend>
      <div className="order-grid">
        <label className="full"><span>Nome completo <RequiredText /></span><input name="cliente_nome" autoComplete="name" placeholder="Nome e sobrenome" required /></label>
        <label><span>CPF <RequiredText /></span><input name="cliente_cpf" inputMode="numeric" placeholder="000.000.000-00" value={cpf} onChange={(event) => setCpf(formatCpf(event.target.value))} pattern="\d{3}\.\d{3}\.\d{3}-\d{2}" required /></label>
        <label><span>Telefone / WhatsApp <RequiredText /></span><input name="cliente_telefone" type="tel" autoComplete="tel" placeholder="(48) 99999-9999" value={phone} onChange={(event) => setPhone(formatPhone(event.target.value))} pattern="\(\d{2}\) \d{4,5}-\d{4}" required /></label>
        <label className="full"><span>E-mail <RequiredText /></span><input name="cliente_email" type="email" autoComplete="email" placeholder="voce@email.com" required /></label>
      </div>
    </fieldset>
  );
}

function AddressFields() {
  const [address, setAddress] = useState({
    cep: "",
    estado: "",
    rua: "",
    bairro: "",
    cidade: "",
  });
  const [cepStatus, setCepStatus] = useState("idle");

  useEffect(() => {
    const digits = address.cep.replace(/\D/g, "");
    if (digits.length !== 8) {
      setCepStatus("idle");
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setCepStatus("loading");
      try {
        const response = await fetch(`https://viacep.com.br/ws/${digits}/json/`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("Falha ao consultar CEP");

        const data = await response.json();
        if (data.erro) {
          setCepStatus("not-found");
          return;
        }

        setAddress((current) => ({
          ...current,
          cep: data.cep ?? current.cep,
          estado: data.uf ?? "",
          rua: data.logradouro ?? "",
          bairro: data.bairro ?? "",
          cidade: data.localidade ?? "",
        }));
        setCepStatus("success");
      } catch (error) {
        if (error.name !== "AbortError") setCepStatus("error");
      }
    }, 250);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [address.cep]);

  function changeAddress(field, value) {
    setAddress((current) => ({ ...current, [field]: value }));
  }

  function changeCep(value) {
    const digits = value.replace(/\D/g, "").slice(0, 8);
    const formatted = digits.length > 5 ? `${digits.slice(0, 5)}-${digits.slice(5)}` : digits;
    setAddress((current) => ({
      ...current,
      cep: formatted,
      ...(digits.length < 8 ? { estado: "", rua: "", bairro: "", cidade: "" } : {}),
    }));
  }

  return (
    <fieldset className="form-section">
      <legend>Endereço de entrega</legend>
      <div className="order-grid">
        <label className="cep-label">
          <span>CEP <RequiredText /></span>
          <div className="cep-input-wrap">
            <input
              name="entrega_cep"
              inputMode="numeric"
              autoComplete="postal-code"
              placeholder="00000-000"
              value={address.cep}
              onChange={(event) => changeCep(event.target.value)}
              pattern="\d{5}-?\d{3}"
              required
            />
            {cepStatus === "loading" && <span>Buscando...</span>}
          </div>
          {cepStatus === "not-found" && <small className="field-error">CEP não encontrado.</small>}
          {cepStatus === "error" && <small className="field-error">Não foi possível consultar. Preencha manualmente.</small>}
          {cepStatus === "success" && <small className="field-success">Endereço encontrado.</small>}
        </label>
        <label><span>Estado <RequiredText /></span><input name="entrega_estado" autoComplete="address-level1" placeholder="SC" maxLength="2" value={address.estado} onChange={(event) => changeAddress("estado", event.target.value.toUpperCase())} required /></label>
        <label className="wide"><span>Rua <RequiredText /></span><input name="entrega_rua" autoComplete="address-line1" placeholder="Rua ou avenida" value={address.rua} onChange={(event) => changeAddress("rua", event.target.value)} required /></label>
        <label><span>Número <RequiredText /></span><input name="entrega_numero" placeholder="123" required /></label>
        <label>Complemento<input name="entrega_complemento" autoComplete="address-line2" placeholder="Apto, bloco..." /></label>
        <label><span>Bairro <RequiredText /></span><input name="entrega_bairro" autoComplete="address-level3" value={address.bairro} onChange={(event) => changeAddress("bairro", event.target.value)} required /></label>
        <label><span>Cidade <RequiredText /></span><input name="entrega_cidade" autoComplete="address-level2" value={address.cidade} onChange={(event) => changeAddress("cidade", event.target.value)} required /></label>
      </div>
    </fieldset>
  );
}

function PaymentFields({ value, onChange, product }) {
  return (
    <fieldset className="form-section payment-section">
      <legend>Forma de pagamento</legend>
      <div className="payment-options">
        {[
          ["pix", "Pix", "Pagamento rápido após a aprovação da arte."],
          ["cartao", "Cartão", "Link seguro enviado após a confirmação."],
        ].map(([method, label, description]) => (
          <label className={value === method ? "selected" : ""} key={method}>
            <input
              type="radio"
              name="pagamento_metodo"
              value={method}
              checked={value === method}
              onChange={(event) => onChange(event.target.value)}
              required
            />
            <span>{label}</span>
            <small>{description}</small>
          </label>
        ))}
      </div>
      <div className="order-summary">
        <div><span>Produto</span><b>{product.title}</b></div>
        <div><span>Valor inicial</span><b>R$ {product.price}</b></div>
        <p>O valor final e o pagamento serão confirmados depois da aprovação da arte.</p>
      </div>
    </fieldset>
  );
}

function FrameOptions({ prefix = "quadro" }) {
  return (
    <>
      <label>
        <span>Tamanho do quadro <RequiredText /></span>
        <select name={`${prefix}_tamanho`} defaultValue="" required>
          <option value="" disabled>Selecione um tamanho</option>
          {frameSizes.map((size) => <option value={size} key={size}>{size}</option>)}
        </select>
      </label>
      <label>
        <span>Orientação <RequiredText /></span>
        <select name={`${prefix}_orientacao`} defaultValue="" required>
          <option value="" disabled>Selecione</option>
          <option value="retrato">Vertical / retrato</option>
          <option value="paisagem">Horizontal / paisagem</option>
        </select>
      </label>
    </>
  );
}

function ProductFields({ product }) {
  return (
    <fieldset className="form-section">
      <legend>Detalhes do produto</legend>
      <input type="hidden" name="produto_tipo" value={product.kind} />
      <input type="hidden" name="produto_nome" value={product.title} />
      <div className="order-grid">
        {product.kind === "case" && (
          <>
            <div className="full"><PhoneModelField /></div>
          </>
        )}
        {product.kind === "frame" && <FrameOptions />}
        {product.kind === "kit" && (
          <>
            <div className="full"><PhoneModelField prefix="kit_celular" /></div>
            <FrameOptions prefix="kit_quadro" />
          </>
        )}
        <label className="full">
          <span>Como você imagina o resultado? <RequiredText /></span>
          <textarea name="personalizacao_descricao" placeholder="Descreva cores, frase, posição das fotos e outros detalhes importantes..." required />
        </label>
        <label className="upload full">
          <span>+ Adicionar imagens de referência</span>
          <small>Obrigatório. Você pode selecionar mais de uma imagem em JPG ou PNG.</small>
          <input name="personalizacao_arquivos" type="file" accept="image/*" multiple required />
        </label>
      </div>
    </fieldset>
  );
}

export default function Shop() {
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState(null);
  const [sent, setSent] = useState(false);
  const [step, setStep] = useState(1);
  const [payment, setPayment] = useState("");
  const [pixPayment, setPixPayment] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [copied, setCopied] = useState(false);
  const [paymentConfirmed, setPaymentConfirmed] = useState(false);
  const visibleProducts = useMemo(
    () => products.filter((product) => filter === "all" || product.category === filter),
    [filter],
  );

  useEffect(() => {
    if (!pixPayment?.txid || paymentConfirmed) return undefined;

    const checkPayment = async () => {
      try {
        const response = await fetch(`/api/payments/pix/${pixPayment.txid}`, { cache: "no-store" });
        if (!response.ok) return;
        const data = await response.json();
        if (data.paid) setPaymentConfirmed(true);
      } catch {
        // Mantém a cobrança na tela e tenta novamente no próximo intervalo.
      }
    };

    checkPayment();
    const interval = window.setInterval(checkPayment, 5000);
    return () => window.clearInterval(interval);
  }, [pixPayment?.txid, paymentConfirmed]);

  async function submit(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const payload = Object.fromEntries(formData.entries());
    setSubmitError("");
    setSubmitting(true);

    try {
      if (payment === "pix") {
        const response = await fetch("/api/payments/pix", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            productName: selected.title,
            name: payload.cliente_nome,
            cpf: payload.cliente_cpf,
          }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Não foi possível gerar o Pix.");
        setPixPayment(data);
      } else if (payment === "cartao") {
        const response = await fetch("/api/payments/infinitepay", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            productName: selected.title,
            customer: {
              name: payload.cliente_nome,
              email: payload.cliente_email,
              phone: payload.cliente_telefone,
            },
            address: {
              cep: payload.entrega_cep,
              street: payload.entrega_rua,
              neighborhood: payload.entrega_bairro,
              number: payload.entrega_numero,
              complement: payload.entrega_complemento,
            },
          }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Não foi possível gerar o checkout seguro.");
        window.location.href = data.checkoutUrl;
        return;
      }

      console.info("Pedido pronto para integração:", payload);
      setSent(true);
    } catch (error) {
      setSubmitError(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  function closeModal() {
    setSelected(null);
    setSent(false);
    setStep(1);
    setPayment("");
    setPixPayment(null);
    setSubmitError("");
    setSubmitting(false);
    setCopied(false);
    setPaymentConfirmed(false);
  }

  function openProduct(product) {
    setSelected(product);
    setSent(false);
    setStep(1);
    setPayment("");
    setPixPayment(null);
    setSubmitError("");
    setCopied(false);
    setPaymentConfirmed(false);
  }

  async function copyPixCode() {
    if (!pixPayment?.copyPaste) return;
    await navigator.clipboard.writeText(pixPayment.copyPaste);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  }

  function nextStep(event) {
    const form = event.currentTarget.closest("form");
    const currentPanel = form.querySelector(`[data-step="${step}"]`);
    const fields = [...currentPanel.querySelectorAll("input, select, textarea")];
    const invalid = fields.find((field) => !field.checkValidity());
    if (invalid) {
      invalid.reportValidity();
      return;
    }
    setStep((current) => Math.min(current + 1, 3));
  }

  return (
    <>
      <div className="filter-row">
        {[["all", "Todos"], ["capinha", "Capinhas"], ["quadro", "Quadros"], ["kit", "Kits"], ["teste", "Teste"]].map(([value, label]) => (
          <button className={filter === value ? "active" : ""} key={value} onClick={() => setFilter(value)}>{label}</button>
        ))}
      </div>
      <div className="product-grid">
        {visibleProducts.map((product) => (
          <article className="product-card" key={product.title}>
            <div className={`product-art ${product.art}`}>
              {product.badge && <span className="badge">{product.badge}</span>}
              {product.category === "capinha" && <div className="case-mock"><i /><b>{product.art === "black-case" ? "SUA FOTO" : "SEU ESTILO"}</b></div>}
              {product.category === "teste" && <div className="case-mock test-case"><i /><b>PIX<br />R$ 1</b></div>}
              {product.category === "quadro" && <div className="frame-mock"><span>NOSSO</span><b>MOMENTO</b><i /></div>}
              {product.category === "kit" && <><div className="frame-mock mini"><b>NÓS</b><i /></div><div className="case-mock mini-case"><b>LOVE</b></div></>}
            </div>
            <div className="product-meta"><div><span>{product.label}</span><h3>{product.title}</h3></div><p>A partir de <b>R$ {product.price}</b></p></div>
            <button className="card-button" onClick={() => openProduct(product)}>Personalizar <span>↗</span></button>
          </article>
        ))}
      </div>
      {selected && (
        <div className="modal-backdrop" onMouseDown={closeModal}>
          <div className="custom-modal order-modal" onMouseDown={(event) => event.stopPropagation()}>
            <button className="modal-close" aria-label="Fechar" onClick={closeModal}>×</button>
            <p className="eyebrow">{selected.label}</p>
            <h2>{sent ? "PEDIDO RECEBIDO!" : selected.title}</h2>
            {sent ? (
              pixPayment ? (
                <div className="pix-result">
                  <div className="pix-qr">
                    <img src={pixPayment.qrCodeImage} alt="QR Code para pagamento Pix" />
                    {pixPayment.sandbox && <span>Ambiente de homologação</span>}
                  </div>
                  <div className="pix-copy">
                    <p className="eyebrow">{paymentConfirmed ? "Pagamento confirmado" : "Aguardando pagamento"}</p>
                    <h3>R$ {String(pixPayment.amount).replace(".", ",")}</h3>
                    {paymentConfirmed ? (
                      <div className="pix-confirmed">
                        <span>✓</span>
                        <p>Recebemos seu Pix. O pedido está confirmado e seguirá para preparação da arte.</p>
                      </div>
                    ) : (
                      <>
                        <p>Escaneie o QR Code ou copie o código abaixo. A cobrança expira em 30 minutos.</p>
                        <label>
                          Pix copia e cola
                          <textarea value={pixPayment.copyPaste} readOnly />
                        </label>
                        <button className="button button-primary" type="button" onClick={copyPixCode}>
                          {copied ? "Código copiado" : "Copiar código Pix"} <span>↗</span>
                        </button>
                      </>
                    )}
                    <small>TXID: {pixPayment.txid}</small>
                  </div>
                </div>
              ) : (
                <div className="order-success">
                  <span>✓</span>
                  <p>Pedido recebido. Nossa equipe entrará em contato para confirmar os detalhes e o pagamento.</p>
                  <button className="button button-dark" onClick={closeModal}>Fechar</button>
                </div>
              )
            ) : (
              <form onSubmit={submit}>
                <div className="stepper" aria-label="Etapas do pedido">
                  {["Personalização", "Entrega", "Pagamento"].map((label, index) => (
                    <div className={step >= index + 1 ? "active" : ""} key={label}>
                      <span>{index + 1}</span>
                      <b>{label}</b>
                    </div>
                  ))}
                </div>

                <section className={`form-step ${step === 1 ? "active" : ""}`} data-step="1">
                  <ProductFields product={selected} />
                </section>
                <section className={`form-step delivery-step ${step === 2 ? "active" : ""}`} data-step="2">
                  <CustomerFields />
                  <AddressFields />
                </section>
                <section className={`form-step ${step === 3 ? "active" : ""}`} data-step="3">
                  <PaymentFields value={payment} onChange={setPayment} product={selected} />
                  <label className="terms-check">
                    <input name="aceite_contato" type="checkbox" required />
                    Autorizo o contato sobre este pedido e confirmo que os dados informados estão corretos.
                  </label>
                </section>

                <div className="step-actions">
                  {submitError && <p className="payment-error">{submitError}</p>}
                  {step > 1 && <button className="step-back" type="button" onClick={() => setStep(step - 1)}>← Voltar</button>}
                  {step < 3 ? (
                    <button className="button button-primary" type="button" onClick={nextStep}>Continuar <span>→</span></button>
                  ) : (
                    <button className="button button-primary" type="submit" disabled={submitting}>
                      {submitting
                        ? payment === "cartao" ? "Gerando checkout..." : "Gerando pagamento..."
                        : payment === "pix" ? "Gerar Pix" : "Ir para checkout"} <span>↗</span>
                    </button>
                  )}
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
