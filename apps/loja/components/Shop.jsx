"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { PHONE_CATALOG } from "@/lib/phone-catalog";
import Link from "next/link";

const DEFAULT_PRODUCTS = [
  { category: "capinha", kind: "case", label: "Capinhas", title: "Noite Roxa", price: "59,90", art: "style-purple", badge: "Mais pedido" },
  { category: "capinha", kind: "case", label: "Capinhas", title: "Flores do Sul", price: "59,90", art: "style-floral", badge: "Novo" },
  { category: "capinha", kind: "case", label: "Capinhas", title: "Mapa de Memorias", price: "59,90", art: "style-grid" },
];

const frameSizes = ["A5 (15 x 21 cm)", "A4 (21 x 30 cm)", "A3 (30 x 42 cm)", "30 x 40 cm", "40 x 60 cm"];

function onlyDigits(value = "") {
  return String(value).replace(/\D/g, "");
}

function parsePriceToCents(value) {
  const normalized = String(value ?? "").replace(".", "").replace(",", ".");
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? Math.round(parsed * 100) : 0;
}

function formatMoney(cents) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format((cents || 0) / 100);
}

function normalizeText(value = "") {
  return String(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function formatDeliveryTime(days) {
  if (!days) return "Prazo informado pela transportadora";
  return `${days} dia${Number(days) > 1 ? "s" : ""} util${Number(days) > 1 ? "eis" : ""}`;
}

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

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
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

function ShippingOptions({ options, selected, onSelect, loading, error }) {
  if (loading) {
    return (
      <fieldset className="form-section shipping-section">
        <legend>Frete</legend>
        <div className="shipping-empty">Calculando as melhores opcoes de entrega...</div>
      </fieldset>
    );
  }

  return (
    <fieldset className="form-section shipping-section">
      <legend>Frete</legend>
      {error && <p className="shipping-error">{error}</p>}
      {options.length > 0 ? (
        <div className="shipping-options">
          {options.map((option) => (
            <label className={selected?.id === option.id ? "selected" : ""} key={option.id}>
              <input
                type="radio"
                name="frete_servico"
                value={option.id}
                checked={selected?.id === option.id}
                onChange={() => onSelect(option)}
                required
              />
              <span>
                <b>{option.name}</b>
                <small>{option.company || "SuperFrete"} - {formatDeliveryTime(option.deliveryTime)}</small>
              </span>
              <strong>{formatMoney(option.priceCents)}</strong>
            </label>
          ))}
        </div>
      ) : (
        <div className="shipping-empty">Preencha o CEP e clique em calcular frete para ver as opcoes.</div>
      )}
    </fieldset>
  );
}

function PaymentFields({ value, onChange, product, shipping }) {
  const productCents = parsePriceToCents(product.price);
  const shippingCents = shipping?.priceCents ?? 0;
  const totalCents = productCents + shippingCents;

  return (
    <fieldset className="form-section payment-section">
      <legend>Forma de pagamento</legend>
      <div className="payment-options simple-payment-options">
        {[
          ["pix", "Pix", "Pagamento rápido via QR Code."],
          ["cartao", "Cartão de crédito", "Checkout seguro via InfinitePay em até 12x."],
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
      {value === "cartao" && (
        <div className="card-payment-note">
          <b>Pagamento seguro via InfinitePay</b>
          <p>Ao continuar, você será redirecionado para um link seguro da InfinitePay para concluir o pagamento com cartão de crédito.</p>
        </div>
      )}
      <div className="order-summary simple-order-summary">
        <div><span>Produto</span><b>{product.title}</b><strong>{formatMoney(productCents)}</strong></div>
        <div><span>Frete</span><b>{shipping?.name ?? "Selecione na entrega"}</b><strong>{formatMoney(shippingCents)}</strong></div>
        {shipping && <p>{shipping.company || "SuperFrete"} - {formatDeliveryTime(shipping.deliveryTime)}</p>}
        <div className="order-total"><span>Total agora</span><strong>{formatMoney(totalCents)}</strong></div>
        <p>O pedido segue para aprovação da arte. O pagamento considera produto + frete selecionado.</p>
      </div>
      <label className="terms-check">
        <input name="aceite_contato" type="checkbox" required />
        Autorizo o contato sobre este pedido e confirmo que os dados informados estao corretos.
      </label>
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

function FileUploadField() {
  const inputRef = useRef(null);
  const [files, setFiles] = useState([]);

  function syncFiles(nextFiles) {
    const dataTransfer = new DataTransfer();
    nextFiles.forEach((file) => dataTransfer.items.add(file));
    if (inputRef.current) inputRef.current.files = dataTransfer.files;
    setFiles(nextFiles);
  }

  function addFiles(fileList) {
    const incoming = Array.from(fileList ?? []);
    const merged = [...files];
    incoming.forEach((file) => {
      const key = `${file.name}-${file.size}-${file.lastModified}`;
      if (!merged.some((current) => `${current.name}-${current.size}-${current.lastModified}` === key)) {
        merged.push(file);
      }
    });
    syncFiles(merged);
  }

  function removeFile(index) {
    syncFiles(files.filter((_, currentIndex) => currentIndex !== index));
  }

  return (
    <label className="upload full">
      <span>+ Adicionar imagens de referência</span>
      <small>Obrigatório. Você pode selecionar mais de uma imagem em JPG ou PNG.</small>
      <input
        ref={inputRef}
        name="personalizacao_arquivos"
        type="file"
        accept="image/*"
        multiple
        required
        onChange={(event) => addFiles(event.target.files)}
      />
      {files.length > 0 && (
        <div className="upload-feedback">
          <b>{files.length} imagem{files.length > 1 ? "s" : ""} selecionada{files.length > 1 ? "s" : ""}</b>
          <ul>
            {files.map((file, index) => (
              <li key={`${file.name}-${file.size}-${file.lastModified}`}>
                <span>{file.name}</span>
                <button type="button" onClick={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  removeFile(index);
                }}>
                  Remover
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </label>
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
            {product.selectedPhoneModel ? (
              <label className="full selected-phone-field">
                <span>Modelo do celular <RequiredText /></span>
                <input name="celular_modelo" value={product.selectedPhoneModel} readOnly />
                <small>Modelo selecionado no catalogo de capinhas.</small>
              </label>
            ) : (
              <div className="full"><PhoneModelField /></div>
            )}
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
        <FileUploadField />
      </div>
    </fieldset>
  );
}

export default function Shop({ initialProducts = DEFAULT_PRODUCTS, initialTaxonomy = { styles: [], collections: [] } }) {
  const products = useMemo(
    () => initialProducts?.length ? initialProducts : DEFAULT_PRODUCTS,
    [initialProducts],
  );
  const [selectedStyle, setSelectedStyle] = useState("all");
  const [selectedCollection, setSelectedCollection] = useState("all");
  const [selectedBrandId, setSelectedBrandId] = useState("");
  const [selectedLineId, setSelectedLineId] = useState("");
  const [selectedPhoneModel, setSelectedPhoneModel] = useState("");
  const [modelQuery, setModelQuery] = useState("");
  const [productQuery, setProductQuery] = useState("");
  const [collectionQuery, setCollectionQuery] = useState("");
  const [sortOrder, setSortOrder] = useState("featured");
  const [selected, setSelected] = useState(null);
  const [sent, setSent] = useState(false);
  const [step, setStep] = useState(1);
  const [payment, setPayment] = useState("");
  const [pixPayment, setPixPayment] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [copied, setCopied] = useState(false);
  const [paymentConfirmed, setPaymentConfirmed] = useState(false);
  const [shippingOptions, setShippingOptions] = useState([]);
  const [selectedShipping, setSelectedShipping] = useState(null);
  const [shippingLoading, setShippingLoading] = useState(false);
  const [shippingError, setShippingError] = useState("");
  const [quotedPostalCode, setQuotedPostalCode] = useState("");
  const selectedBrand = PHONE_CATALOG.find((brand) => brand.id === selectedBrandId) ?? null;
  const selectedLine = selectedBrand?.lines.find((line) => line.id === selectedLineId) ?? null;
  const catalogStyles = useMemo(() => initialTaxonomy.styles?.length
    ? initialTaxonomy.styles
    : [...new Set(products.map((product) => product.metadata?.style_slug).filter(Boolean))].map((slug) => ({ slug, name: slug, metadata: {} })),
  [initialTaxonomy.styles, products]);
  const catalogCollections = useMemo(() => initialTaxonomy.collections?.length
    ? initialTaxonomy.collections
    : [...new Set(products.map((product) => product.metadata?.collection_slug).filter(Boolean))].map((slug) => ({ slug, name: slug, metadata: {} })),
  [initialTaxonomy.collections, products]);
  const visibleCollections = useMemo(
    () => catalogCollections.filter((collection) => (
      (selectedStyle === "all" || collection.metadata?.style_slug === selectedStyle)
      && (!collectionQuery || normalizeText(collection.name).includes(normalizeText(collectionQuery)))
    )),
    [catalogCollections, collectionQuery, selectedStyle],
  );
  const visibleProducts = useMemo(
    () => {
      const query = normalizeText(productQuery);
      const filtered = products.filter((product) => (
        (selectedStyle === "all" || product.metadata?.style_slug === selectedStyle)
        && (selectedCollection === "all" || product.metadata?.collection_slug === selectedCollection)
        && (!query || normalizeText([
          product.title,
          product.label,
          product.metadata?.style_slug,
          product.metadata?.collection_slug,
        ].filter(Boolean).join(" ")).includes(query))
      ));
      return [...filtered].sort((a, b) => {
        if (sortOrder === "price-asc") return parsePriceToCents(a.price) - parsePriceToCents(b.price);
        if (sortOrder === "price-desc") return parsePriceToCents(b.price) - parsePriceToCents(a.price);
        if (sortOrder === "name") return String(a.title).localeCompare(String(b.title), "pt-BR");
        return Number(a.sortOrder ?? 0) - Number(b.sortOrder ?? 0);
      });
    },
    [productQuery, selectedCollection, selectedStyle, sortOrder, products],
  );
  const visiblePhoneModels = useMemo(
    () => selectedLine?.models.filter((model) => !modelQuery || normalizeText(model).includes(normalizeText(modelQuery))) ?? [],
    [modelQuery, selectedLine],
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
    const files = await Promise.all(formData
      .getAll("personalizacao_arquivos")
      .filter((file) => file?.name)
      .map(async (file) => ({
        file_name: file.name,
        mime_type: file.type,
        size_bytes: file.size,
        content: await fileToDataUrl(file),
      })));
    setSubmitError("");
    setSubmitting(true);

    try {
      if (!selectedShipping) {
        throw new Error("Selecione uma opcao de frete antes de finalizar.");
      }

      const orderResponse = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productName: selected.title,
          productType: selected.kind,
          paymentMethod: payment,
          shippingServiceId: selectedShipping?.id,
          customer: {
            name: payload.cliente_nome,
            cpf: payload.cliente_cpf,
            email: payload.cliente_email,
            phone: payload.cliente_telefone,
          },
          address: {
            cep: payload.entrega_cep,
            state: payload.entrega_estado,
            city: payload.entrega_cidade,
            neighborhood: payload.entrega_bairro,
            street: payload.entrega_rua,
            number: payload.entrega_numero,
            complement: payload.entrega_complemento,
          },
          personalization: {
            phoneModel: payload.celular_modelo,
            kitPhoneModel: payload.kit_celular_modelo,
            frameSize: payload.quadro_tamanho,
            frameOrientation: payload.quadro_orientacao,
            kitFrameSize: payload.kit_quadro_tamanho,
            kitFrameOrientation: payload.kit_quadro_orientacao,
            description: payload.personalizacao_descricao,
          },
          files,
        }),
      });
      const orderData = await orderResponse.json();
      if (!orderResponse.ok) throw new Error(orderData.error || "Nao foi possivel registrar o pedido.");
      const order = orderData.order;

      if (payment === "pix") {
        const response = await fetch("/api/payments/pix", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderId: order.id,
            productName: selected.title,
            name: payload.cliente_nome,
            cpf: payload.cliente_cpf,
            destinationPostalCode: payload.entrega_cep,
            shippingServiceId: selectedShipping?.id,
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
            orderId: order.id,
            orderNumber: order.orderNumber,
            productName: selected.title,
            customer: {
              name: payload.cliente_nome,
              email: payload.cliente_email,
              phone: payload.cliente_telefone,
            },
            destinationPostalCode: payload.entrega_cep,
            shippingServiceId: selectedShipping?.id,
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
    setShippingOptions([]);
    setSelectedShipping(null);
    setShippingLoading(false);
    setShippingError("");
    setQuotedPostalCode("");
  }

  function openProduct(product) {
    setSelected({ ...product, selectedPhoneModel });
    setSent(false);
    setStep(1);
    setPayment("");
    setPixPayment(null);
    setSubmitError("");
    setCopied(false);
    setPaymentConfirmed(false);
    setShippingOptions([]);
    setSelectedShipping(null);
    setShippingLoading(false);
    setShippingError("");
    setQuotedPostalCode("");
  }

  async function copyPixCode() {
    if (!pixPayment?.copyPaste) return;
    await navigator.clipboard.writeText(pixPayment.copyPaste);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  }

  async function calculateShipping(formData) {
    const postalCode = onlyDigits(formData.get("entrega_cep"));
    setShippingError("");

    if (selectedShipping && quotedPostalCode === postalCode) {
      return true;
    }

    setShippingLoading(true);
    setShippingOptions([]);
    setSelectedShipping(null);
    try {
      const response = await fetch("/api/shipping/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productName: selected.title,
          destinationPostalCode: postalCode,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Nao foi possivel calcular o frete.");

      setShippingOptions(data.options ?? []);
      setSelectedShipping(data.options?.[0] ?? null);
      setQuotedPostalCode(postalCode);
      return false;
    } catch (error) {
      setShippingError(error.message);
      return false;
    } finally {
      setShippingLoading(false);
    }
  }

  async function nextStep(event) {
    const form = event.currentTarget.closest("form");
    const currentPanel = form.querySelector(`[data-step="${step}"]`);
    const fields = [...currentPanel.querySelectorAll("input, select, textarea")];
    const invalid = fields.find((field) => !field.checkValidity());
    if (invalid) {
      invalid.reportValidity();
      return;
    }
    if (step === 2) {
      const formData = new FormData(form);
      const canAdvance = await calculateShipping(formData);
      if (!canAdvance) return;
    }
    setStep((current) => Math.min(current + 1, 3));
  }

  return (
    <>
      <div className="case-finder">
        <div className="case-finder-heading">
          <div>
            <p className="eyebrow">Encontre sua capinha</p>
            <h3>Escolha seu celular</h3>
          </div>
          <div className="case-finder-progress">
            <span className={selectedBrand ? "done" : "active"}>1. Marca</span>
            <span className={selectedPhoneModel ? "done" : selectedBrand ? "active" : ""}>2. Modelo</span>
            <span className={selectedPhoneModel ? "active" : ""}>3. Estilo</span>
          </div>
        </div>
        <div className="phone-brand-grid">
          {PHONE_CATALOG.map((brand) => (
            <button
              className={selectedBrandId === brand.id ? "selected" : ""}
              key={brand.id}
              type="button"
              onClick={() => {
                setSelectedBrandId(brand.id);
                setSelectedLineId("");
                setSelectedPhoneModel("");
                setModelQuery("");
              }}
            >
              <b>{brand.name}</b>
              <span>{brand.description}</span>
            </button>
          ))}
        </div>
        {selectedBrand && (
          <div className="phone-model-browser">
            <aside>
              <small>Linhas {selectedBrand.name}</small>
              {selectedBrand.lines.map((line) => (
                <button
                  className={selectedLineId === line.id ? "selected" : ""}
                  key={line.id}
                  type="button"
                  onClick={() => {
                    setSelectedLineId(line.id);
                    setSelectedPhoneModel("");
                    setModelQuery("");
                  }}
                >
                  {line.name}<span>→</span>
                </button>
              ))}
            </aside>
            <div className="phone-model-list">
              {selectedLine ? (
                <>
                  <div className="phone-model-list-heading">
                    <div><small>{selectedLine.name}</small><strong>Qual é o seu modelo?</strong></div>
                    <label className="store-search-field">
                      <span>Buscar modelo</span>
                      <input type="search" value={modelQuery} onChange={(event) => setModelQuery(event.target.value)} placeholder="Ex.: Galaxy S23" />
                    </label>
                  </div>
                  <div className="phone-model-options">
                    {visiblePhoneModels.map((model) => (
                      <button
                        className={selectedPhoneModel === model ? "selected" : ""}
                        key={model}
                        type="button"
                        onClick={() => setSelectedPhoneModel(model)}
                      >
                        {model}
                      </button>
                    ))}
                  </div>
                  {visiblePhoneModels.length === 0 && (
                    <div className="store-empty-state">
                      <b>Nenhum modelo encontrado</b>
                      <p>Revise a busca ou escolha outra linha do aparelho.</p>
                      <button type="button" onClick={() => setModelQuery("")}>Limpar busca</button>
                    </div>
                  )}
                </>
              ) : (
                <div className="phone-model-placeholder"><b>Escolha uma linha</b><p>Depois mostraremos apenas os modelos daquela familia.</p></div>
              )}
            </div>
          </div>
        )}
      </div>
      {selectedPhoneModel && (
        <div className="style-catalog-heading">
          <div><p className="eyebrow">Agora vem a parte divertida</p><h3>Escolha seu estilo</h3><p>Mostrando capinhas para <b>{selectedPhoneModel}</b>.</p></div>
          <button type="button" onClick={() => setSelectedPhoneModel("")}>Trocar aparelho</button>
        </div>
      )}
      {selectedPhoneModel ? <div className="style-market">
        <aside className="style-sidebar">
          <h4>Coleções</h4>
          <p>{selectedStyle === "all" ? "Escolha um estilo acima" : `Dentro de ${catalogStyles.find((style) => style.slug === selectedStyle)?.name || selectedStyle}`}</p>
          <label className="store-search-field compact">
            <span>Buscar coleção</span>
            <input type="search" value={collectionQuery} onChange={(event) => setCollectionQuery(event.target.value)} placeholder="Ex.: Kawaii" />
          </label>
          {[{ slug: "all", name: "Todas" }, ...visibleCollections].map((collection) => (
            <label key={collection.slug}>
              <input type="radio" checked={selectedCollection === collection.slug} onChange={() => setSelectedCollection(collection.slug)} />
              <span>{collection.name}</span>
            </label>
          ))}
        </aside>
        <div className="style-results">
          <div className="store-catalog-tools">
            <label className="store-search-field">
              <span>Buscar capinhas</span>
              <input type="search" value={productQuery} onChange={(event) => setProductQuery(event.target.value)} placeholder="Nome, estilo ou coleção" />
            </label>
            <label className="store-sort-field">
              <span>Ordenar por</span>
              <select value={sortOrder} onChange={(event) => setSortOrder(event.target.value)}>
                <option value="featured">Destaques</option>
                <option value="price-asc">Menor preço</option>
                <option value="price-desc">Maior preço</option>
                <option value="name">Nome</option>
              </select>
            </label>
          </div>
          <div className="style-chips">
            {[{ slug: "all", name: "Todos", metadata: {} }, ...catalogStyles].map((style) => (
              <button
                className={selectedStyle === style.slug ? "active" : ""}
                key={style.slug}
                onClick={() => {
                  setSelectedStyle(style.slug);
                  setSelectedCollection("all");
                }}
              >
                {style.name} {style.metadata?.icon || ""}
              </button>
            ))}
          </div>
          {selectedStyle !== "all" && (
            <div className="collection-chips">
              {visibleCollections.map((collection) => (
                <button className={selectedCollection === collection.slug ? "active" : ""} key={collection.slug} onClick={() => setSelectedCollection(collection.slug)}>{collection.name}</button>
              ))}
            </div>
          )}
          <div className="store-result-line">
            <p className="style-result-count">{visibleProducts.length} produto{visibleProducts.length === 1 ? "" : "s"} encontrado{visibleProducts.length === 1 ? "" : "s"}</p>
            {(productQuery || selectedStyle !== "all" || selectedCollection !== "all") && (
              <button type="button" onClick={() => {
                setProductQuery("");
                setSelectedStyle("all");
                setSelectedCollection("all");
                setCollectionQuery("");
              }}>Limpar filtros</button>
            )}
          </div>
          {visibleProducts.length > 0 ? <div className="product-grid">
        {visibleProducts.map((product) => (
          <article className="product-card" key={product.id ?? product.slug ?? product.title}>
            <div className={`product-art ${product.art}`}>
              {product.badge && <span className="badge">{product.badge}</span>}
              {product.imageUrl ? (
                <img className="product-image" src={product.imageUrl} alt={product.title} />
              ) : (
                <>
                  {product.category === "capinha" && <div className="case-mock"><i /><b>{product.title}</b></div>}
                  {product.category === "teste" && <div className="case-mock test-case"><i /><b>PIX<br />R$ 1</b></div>}
                  {product.category === "quadro" && <div className="frame-mock"><span>NOSSO</span><b>MOMENTO</b><i /></div>}
                  {product.category === "kit" && <><div className="frame-mock mini"><b>NÓS</b><i /></div><div className="case-mock mini-case"><b>LOVE</b></div></>}
                </>
              )}
            </div>
            <div className="product-meta"><div><span>{product.metadata?.collection_slug || product.label}</span><h3>{product.title}</h3></div><p>A partir de <b>R$ {product.price}</b></p></div>
            <Link
              className="card-button"
              href={`/produto/${product.slug}?modelo=${encodeURIComponent(selectedPhoneModel)}&marca=${encodeURIComponent(selectedBrand?.name || "")}`}
            >
              Ver produto <span>↗</span>
            </Link>
          </article>
        ))}
          </div> : (
            <div className="store-empty-state catalog-empty">
              <b>Nenhuma capinha encontrada</b>
              <p>Tente outro termo ou remova alguns filtros para ver mais opções.</p>
              <button type="button" onClick={() => {
                setProductQuery("");
                setSelectedStyle("all");
                setSelectedCollection("all");
              }}>Mostrar todas</button>
            </div>
          )}
        </div>
      </div> : (
        <div className="styles-locked">
          <span>03</span>
          <div><b>Seus estilos aparecem aqui</b><p>Selecione a marca, a linha e o modelo do celular para continuar.</p></div>
        </div>
      )}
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
                  <div className="delivery-column">
                    <AddressFields />
                    <ShippingOptions
                      options={shippingOptions}
                      selected={selectedShipping}
                      onSelect={setSelectedShipping}
                      loading={shippingLoading}
                      error={shippingError}
                    />
                  </div>
                </section>
                <section className={`form-step ${step === 3 ? "active" : ""}`} data-step="3">
                  <PaymentFields value={payment} onChange={setPayment} product={selected} shipping={selectedShipping} />
                </section>

                <div className="step-actions">
                  {submitError && <p className="payment-error">{submitError}</p>}
                  {step > 1 && <button className="step-back" type="button" onClick={() => setStep(step - 1)}>← Voltar</button>}
                  {step < 3 ? (
                    <button className="button button-primary" type="button" onClick={nextStep} disabled={shippingLoading}>
                      {shippingLoading ? "Calculando..." : step === 2 && !selectedShipping ? "Calcular frete" : "Continuar"} <span>{"->"}</span>
                    </button>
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
