"use client";

import { useEffect, useMemo, useState } from "react";

const emptyProduct = {
  name: "",
  slug: "",
  category: "capinha",
  product_type: "case",
  description: "",
  price_cents: 0,
  badge: "",
  image_url: "",
  image_path: "",
  is_active: true,
  sort_order: 0,
  style_slug: "",
  collection_slug: "",
  art: "style-purple",
};

const emptyStyle = {
  name: "",
  slug: "",
  description: "",
  icon: "",
  is_active: true,
  sort_order: 0,
};

const emptyCollection = {
  name: "",
  slug: "",
  description: "",
  style_slug: "",
  is_active: true,
  sort_order: 0,
};

function formatMoney(cents = 0) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(Number(cents || 0) / 100);
}

function normalizeText(value = "") {
  return String(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function statusLabel(status) {
  const labels = {
    pending: "Pendente",
    awaiting_payment: "Pendente para pagamento",
    paid: "Pago",
    in_production: "Em producao",
    shipped: "Enviado",
    completed: "Concluido",
    canceled: "Cancelado",
  };
  return labels[status] ?? status ?? "Pendente";
}

function DetailRow({ label, value }) {
  if (!value) return null;
  return (
    <p>
      <span>{label}</span>
      <b>{value}</b>
    </p>
  );
}

function OrderDetailsModal({ order, onClose }) {
  if (!order) return null;

  const customer = order.order_customers?.[0];
  const address = order.order_addresses?.[0];
  const item = order.order_items?.[0];
  const shipping = order.order_shipping?.[0];
  const payment = order.order_payments?.[0];
  const files = order.order_files ?? [];

  return (
    <div className="admin-modal-backdrop" onMouseDown={onClose}>
      <section className="admin-order-modal" onMouseDown={(event) => event.stopPropagation()}>
        <button className="admin-modal-close" type="button" onClick={onClose}>×</button>
        <span>{order.order_number || order.id.slice(0, 8)}</span>
        <h2>{item?.product_name || order.product_name}</h2>

        <div className="admin-detail-summary">
          <div>
            <small>Status</small>
            <b>{statusLabel(order.status)}</b>
          </div>
          <div>
            <small>Pagamento</small>
            <b>{statusLabel(order.payment_status)}</b>
          </div>
          <div>
            <small>Total</small>
            <b>{formatMoney(order.total_amount_cents)}</b>
          </div>
        </div>

        <div className="admin-detail-grid">
          <article>
            <h3>Cliente</h3>
            <DetailRow label="Nome" value={customer?.full_name} />
            <DetailRow label="CPF" value={customer?.cpf} />
            <DetailRow label="E-mail" value={customer?.email} />
            <DetailRow label="Telefone" value={customer?.phone} />
          </article>

          <article>
            <h3>Endereço</h3>
            <DetailRow label="CEP" value={address?.cep} />
            <DetailRow label="Rua" value={address ? `${address.street}, ${address.number}` : ""} />
            <DetailRow label="Complemento" value={address?.complement} />
            <DetailRow label="Bairro" value={address?.neighborhood} />
            <DetailRow label="Cidade/UF" value={address ? `${address.city} - ${address.state}` : ""} />
          </article>

          <article>
            <h3>Pedido</h3>
            <DetailRow label="Produto" value={item?.product_name} />
            <DetailRow label="Tipo" value={item?.product_type} />
            <DetailRow label="Modelo celular" value={item?.phone_model} />
            <DetailRow label="Tamanho quadro" value={item?.frame_size} />
            <DetailRow label="Orientação" value={item?.frame_orientation} />
            <DetailRow label="Ideia do cliente" value={item?.description} />
          </article>

          <article>
            <h3>Frete e pagamento</h3>
            <DetailRow label="Frete" value={shipping ? `${shipping.service_name} - ${formatMoney(shipping.amount_cents)}` : "Sem frete"} />
            <DetailRow label="Transportadora" value={shipping?.company} />
            <DetailRow label="Prazo" value={shipping?.delivery_time ? `${shipping.delivery_time} dia(s)` : "Nao informado"} />
            <DetailRow label="Metodo" value={payment?.method} />
            <DetailRow label="Provedor" value={payment?.provider} />
            <DetailRow label="TXID" value={payment?.txid} />
            {payment?.checkout_url && (
              <a href={payment.checkout_url} target="_blank" rel="noreferrer">Abrir checkout</a>
            )}
          </article>
        </div>

        <article className="admin-detail-files">
          <h3>Imagens de referência</h3>
          {files.length === 0 ? (
            <p>Nenhuma imagem anexada.</p>
          ) : (
            <div>
              {files.map((file) => (
                <div className="admin-file-card" key={file.id}>
                  {file.signed_url && file.mime_type?.startsWith("image/") ? (
                    <button type="button" onClick={() => window.open(file.signed_url, "_blank", "noopener,noreferrer")}>
                      <img src={file.signed_url} alt={file.file_name} />
                    </button>
                  ) : null}
                  <span>{file.file_name}</span>
                  <div>
                    {file.signed_url && (
                      <>
                        <a href={file.signed_url} target="_blank" rel="noreferrer">Visualizar</a>
                        <a href={file.signed_url} download={file.file_name}>Baixar</a>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </article>
      </section>
    </div>
  );
}

export default function AdminPanel() {
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [loginForm, setLoginForm] = useState({ login: "", password: "" });
  const [loginError, setLoginError] = useState("");
  const [tab, setTab] = useState("orders");
  const [products, setProducts] = useState([]);
  const [styles, setStyles] = useState([]);
  const [collections, setCollections] = useState([]);
  const [orders, setOrders] = useState([]);
  const [productForm, setProductForm] = useState(emptyProduct);
  const [editingProductId, setEditingProductId] = useState(null);
  const [styleForm, setStyleForm] = useState(emptyStyle);
  const [editingStyleId, setEditingStyleId] = useState(null);
  const [collectionForm, setCollectionForm] = useState(emptyCollection);
  const [editingCollectionId, setEditingCollectionId] = useState(null);
  const [styleFormOpen, setStyleFormOpen] = useState(false);
  const [collectionFormOpen, setCollectionFormOpen] = useState(false);
  const [productFormOpen, setProductFormOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [adminSearch, setAdminSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState("all");
  const [productStyleFilter, setProductStyleFilter] = useState("all");
  const [productCollectionFilter, setProductCollectionFilter] = useState("all");
  const [productVisibilityFilter, setProductVisibilityFilter] = useState("all");

  const productTotal = useMemo(() => products.length, [products]);
  const styleTotal = useMemo(() => styles.length, [styles]);
  const pendingOrders = useMemo(
    () => orders.filter((order) => !["completed", "canceled"].includes(order.status)).length,
    [orders],
  );
  const filteredOrders = useMemo(() => {
    const query = normalizeText(adminSearch);
    return orders.filter((order) => {
      const customer = order.order_customers?.[0];
      const item = order.order_items?.[0];
      const searchable = normalizeText([
        order.order_number,
        item?.product_name,
        customer?.full_name,
        customer?.email,
        customer?.phone,
      ].filter(Boolean).join(" "));
      return (!query || searchable.includes(query))
        && (orderStatusFilter === "all" || order.status === orderStatusFilter);
    });
  }, [adminSearch, orderStatusFilter, orders]);
  const filteredProducts = useMemo(() => {
    const query = normalizeText(adminSearch);
    return products.filter((product) => {
      const searchable = normalizeText([
        product.name,
        product.slug,
        product.metadata?.style_slug,
        product.metadata?.collection_slug,
      ].filter(Boolean).join(" "));
      return (!query || searchable.includes(query))
        && (productStyleFilter === "all" || product.metadata?.style_slug === productStyleFilter)
        && (productCollectionFilter === "all" || product.metadata?.collection_slug === productCollectionFilter)
        && (productVisibilityFilter === "all"
          || (productVisibilityFilter === "active" ? product.is_active : !product.is_active));
    });
  }, [adminSearch, productCollectionFilter, productStyleFilter, productVisibilityFilter, products]);
  const filteredStyles = useMemo(() => {
    const query = normalizeText(adminSearch);
    if (!query) return styles;
    return styles.filter((style) => {
      const styleCollections = collections.filter((collection) => collection.metadata?.style_slug === style.slug);
      const styleProducts = products.filter((product) => product.metadata?.style_slug === style.slug);
      return normalizeText([
        style.name,
        style.slug,
        ...styleCollections.map((collection) => collection.name),
        ...styleProducts.map((product) => product.name),
      ].join(" ")).includes(query);
    });
  }, [adminSearch, collections, products, styles]);

  function changeTab(nextTab) {
    setTab(nextTab);
    setAdminSearch("");
    setOrderStatusFilter("all");
    setProductStyleFilter("all");
    setProductCollectionFilter("all");
    setProductVisibilityFilter("all");
  }

  useEffect(() => {
    async function checkAuth() {
      const response = await fetch("/api/admin/me", { cache: "no-store" });
      const data = await response.json();
      setAuthenticated(Boolean(data.authenticated));
      setAuthChecked(true);
      if (data.authenticated) loadData();
    }
    checkAuth();
  }, []);

  async function requestJson(url, options) {
    const response = await fetch(url, options);
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "Erro na requisicao.");
    return data;
  }

  async function loadData() {
    setLoading(true);
    try {
      const [productsData, stylesData, collectionsData, ordersData] = await Promise.all([
        requestJson("/api/admin/products", { cache: "no-store" }),
        requestJson("/api/admin/styles", { cache: "no-store" }),
        requestJson("/api/admin/collections", { cache: "no-store" }),
        requestJson("/api/admin/orders", { cache: "no-store" }),
      ]);
      setProducts((productsData.products ?? []).filter((product) => ["case_style", "case_product"].includes(product.product_type)));
      setStyles(stylesData.styles ?? []);
      setCollections(collectionsData.collections ?? []);
      setOrders(ordersData.orders ?? []);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function login(event) {
    event.preventDefault();
    setLoginError("");
    setLoading(true);
    try {
      await requestJson("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(loginForm),
      });
      setAuthenticated(true);
      await loadData();
    } catch (error) {
      setLoginError(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthenticated(false);
  }

  function editProduct(product) {
    setProductFormOpen(true);
    setEditingProductId(product.id);
    setProductForm({
      name: product.name ?? "",
      slug: product.slug ?? "",
      category: product.category ?? "capinha",
      product_type: product.product_type ?? "case",
      description: product.description ?? "",
      price_cents: product.price_cents ?? 0,
      badge: product.badge ?? "",
      image_url: product.image_url ?? "",
      image_path: product.image_path ?? "",
      is_active: Boolean(product.is_active),
      sort_order: product.sort_order ?? 0,
      style_slug: product.metadata?.style_slug ?? "",
      collection_slug: product.metadata?.collection_slug ?? "",
      art: product.metadata?.art ?? "style-purple",
    });
  }

  function resetProductForm() {
    setEditingProductId(null);
    setProductForm(emptyProduct);
    setProductFormOpen(false);
  }

  async function saveProduct(event) {
    event.preventDefault();
    setMessage("");
    setLoading(true);
    try {
      const url = editingProductId
        ? `/api/admin/products/${editingProductId}`
        : "/api/admin/products";
      const method = editingProductId ? "PATCH" : "POST";
      await requestJson(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...productForm,
          category: "capinha",
          product_type: "case_product",
          metadata: {
            label: "Capinhas",
            style_slug: productForm.style_slug,
            collection_slug: productForm.collection_slug,
            art: productForm.art,
          },
        }),
      });
      setMessage(editingProductId ? "Produto atualizado." : "Produto criado.");
      resetProductForm();
      await loadData();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function deleteProduct(id) {
    if (!window.confirm("Remover este produto?")) return;
    setLoading(true);
    try {
      await requestJson(`/api/admin/products/${id}`, { method: "DELETE" });
      await loadData();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function uploadProductImage(file) {
    if (!file) return;
    setUploadingImage(true);
    setMessage("");
    try {
      const body = new FormData();
      body.append("file", file);
      const response = await fetch("/api/admin/product-images", { method: "POST", body });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Erro ao enviar imagem.");
      setProductForm((current) => ({
        ...current,
        image_url: data.imageUrl,
        image_path: data.imagePath,
      }));
    } catch (error) {
      setMessage(error.message);
    } finally {
      setUploadingImage(false);
    }
  }

  function editStyle(style) {
    setStyleFormOpen(true);
    setEditingStyleId(style.id);
    setStyleForm({
      name: style.name ?? "",
      slug: style.slug ?? "",
      description: style.description ?? "",
      icon: style.metadata?.icon ?? "",
      is_active: Boolean(style.is_active),
      sort_order: style.sort_order ?? 0,
    });
  }

  function resetStyleForm() {
    setEditingStyleId(null);
    setStyleForm(emptyStyle);
    setStyleFormOpen(false);
  }

  async function saveStyle(event) {
    event.preventDefault();
    setMessage("");
    setLoading(true);
    try {
      await requestJson(
        editingStyleId ? `/api/admin/styles/${editingStyleId}` : "/api/admin/styles",
        {
          method: editingStyleId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(styleForm),
        },
      );
      setMessage(editingStyleId ? "Estilo atualizado." : "Estilo criado.");
      resetStyleForm();
      await loadData();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function deleteStyle(id) {
    if (!window.confirm("Remover este estilo?")) return;
    setLoading(true);
    try {
      await requestJson(`/api/admin/styles/${id}`, { method: "DELETE" });
      await loadData();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  function editCollection(collection) {
    setCollectionFormOpen(true);
    setEditingCollectionId(collection.id);
    setCollectionForm({
      name: collection.name ?? "",
      slug: collection.slug ?? "",
      description: collection.description ?? "",
      style_slug: collection.metadata?.style_slug ?? "",
      is_active: Boolean(collection.is_active),
      sort_order: collection.sort_order ?? 0,
    });
  }

  function resetCollectionForm() {
    setEditingCollectionId(null);
    setCollectionForm(emptyCollection);
    setCollectionFormOpen(false);
  }

  async function saveCollection(event) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      await requestJson(
        editingCollectionId ? `/api/admin/collections/${editingCollectionId}` : "/api/admin/collections",
        {
          method: editingCollectionId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(collectionForm),
        },
      );
      setMessage(editingCollectionId ? "Colecao atualizada." : "Colecao criada.");
      resetCollectionForm();
      await loadData();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function deleteCollection(id) {
    if (!window.confirm("Remover esta colecao?")) return;
    setLoading(true);
    try {
      await requestJson(`/api/admin/collections/${id}`, { method: "DELETE" });
      await loadData();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function updateOrder(id, patch) {
    setLoading(true);
    try {
      await requestJson(`/api/admin/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      await loadData();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  if (!authChecked) {
    return <main className="admin-page"><p>Carregando painel...</p></main>;
  }

  if (!authenticated) {
    return (
      <main className="admin-login-page">
        <form className="admin-login-card" onSubmit={login}>
          <p className="eyebrow">Carinha do Conserto</p>
          <h1>Admin</h1>
          <label>
            Login
            <input
              value={loginForm.login}
              onChange={(event) => setLoginForm((current) => ({ ...current, login: event.target.value }))}
              autoComplete="username"
              required
            />
          </label>
          <label>
            Senha
            <input
              type="password"
              value={loginForm.password}
              onChange={(event) => setLoginForm((current) => ({ ...current, password: event.target.value }))}
              autoComplete="current-password"
              required
            />
          </label>
          {loginError && <p className="admin-error">{loginError}</p>}
          <button className="button button-primary" disabled={loading} type="submit">
            {loading ? "Entrando..." : "Entrar"}
          </button>
        </form>
      </main>
    );
  }

  return (
    <main className="admin-page">
      <aside className="admin-sidebar">
        <div>
          <p className="eyebrow">Painel</p>
          <h1>Admin</h1>
        </div>
        <nav>
          <button className={tab === "orders" ? "active" : ""} onClick={() => changeTab("orders")}>
            Pedidos <span>{pendingOrders}</span>
          </button>
          <button className={tab === "products" ? "active" : ""} onClick={() => changeTab("products")}>
            Produtos <span>{productTotal}</span>
          </button>
          <button className={tab === "styles" ? "active" : ""} onClick={() => changeTab("styles")}>
            Estilos <span>{styleTotal}</span>
          </button>
        </nav>
        <button className="admin-logout" onClick={logout}>Sair</button>
      </aside>

      <section className="admin-content">
        <header className="admin-topbar">
          <div>
            <p>{tab === "orders" ? "Gestao de pedidos" : tab === "styles" ? "Catalogo de capinhas" : "Catalogo de produtos"}</p>
            <h2>{tab === "orders" ? "Pedidos" : tab === "styles" ? "Estilos" : "Produtos"}</h2>
          </div>
          <button onClick={loadData} disabled={loading}>{loading ? "Atualizando..." : "Atualizar"}</button>
        </header>

        {message && <p className="admin-message">{message}</p>}

        <section className="admin-workbar" aria-label="Ferramentas da página">
          <label className="admin-search-field">
            <span>Buscar</span>
            <input
              type="search"
              value={adminSearch}
              onChange={(event) => setAdminSearch(event.target.value)}
              placeholder={tab === "orders" ? "Pedido, cliente, telefone ou e-mail" : tab === "products" ? "Nome, slug, estilo ou coleção" : "Estilo, coleção ou produto"}
            />
          </label>
          {tab === "orders" && (
            <label>
              <span>Status</span>
              <select value={orderStatusFilter} onChange={(event) => setOrderStatusFilter(event.target.value)}>
                <option value="all">Todos os status</option>
                <option value="awaiting_payment">Pendente para pagamento</option>
                <option value="paid">Pago</option>
                <option value="in_production">Em produção</option>
                <option value="shipped">Enviado</option>
                <option value="completed">Concluído</option>
                <option value="canceled">Cancelado</option>
              </select>
            </label>
          )}
          {tab === "products" && (
            <>
              <label>
                <span>Estilo</span>
                <select value={productStyleFilter} onChange={(event) => {
                  setProductStyleFilter(event.target.value);
                  setProductCollectionFilter("all");
                }}>
                  <option value="all">Todos os estilos</option>
                  {styles.map((style) => <option value={style.slug} key={style.id}>{style.name}</option>)}
                </select>
              </label>
              <label>
                <span>Coleção</span>
                <select value={productCollectionFilter} onChange={(event) => setProductCollectionFilter(event.target.value)}>
                  <option value="all">Todas as coleções</option>
                  {collections
                    .filter((collection) => productStyleFilter === "all" || collection.metadata?.style_slug === productStyleFilter)
                    .map((collection) => <option value={collection.slug} key={collection.id}>{collection.name}</option>)}
                </select>
              </label>
              <label>
                <span>Visibilidade</span>
                <select value={productVisibilityFilter} onChange={(event) => setProductVisibilityFilter(event.target.value)}>
                  <option value="all">Todos</option>
                  <option value="active">Ativos</option>
                  <option value="hidden">Ocultos</option>
                </select>
              </label>
              <button
                className="admin-workbar-primary"
                type="button"
                onClick={() => {
                  resetProductForm();
                  setProductFormOpen(true);
                }}
              >
                + Novo produto
              </button>
            </>
          )}
          <div className="admin-workbar-result">
            <b>{tab === "orders" ? filteredOrders.length : tab === "products" ? filteredProducts.length : filteredStyles.length}</b>
            <span>resultado{(tab === "orders" ? filteredOrders.length : tab === "products" ? filteredProducts.length : filteredStyles.length) === 1 ? "" : "s"}</span>
          </div>
        </section>

        {tab === "orders" ? (
          <div className="admin-grid-list">
            {filteredOrders.length === 0 && <p className="admin-empty">Nenhum pedido corresponde aos filtros selecionados.</p>}
            {filteredOrders.map((order) => {
              const customer = order.order_customers?.[0];
              const item = order.order_items?.[0];
              const shipping = order.order_shipping?.[0];
              return (
                <article className="admin-order-card" key={order.id}>
                  <div>
                    <span>{order.order_number || order.id.slice(0, 8)}</span>
                    <h3>{item?.product_name || order.product_name}</h3>
                    <p>{customer?.full_name || "Cliente nao informado"} - {customer?.phone || "sem telefone"}</p>
                  </div>
                  <div className="admin-order-money">
                    <b>{formatMoney(order.total_amount_cents)}</b>
                    <small>{shipping?.service_name ? `Frete ${shipping.service_name}` : "Sem frete"}</small>
                  </div>
                  <div className="admin-card-actions">
                    <button type="button" onClick={() => setSelectedOrder(order)}>Detalhes</button>
                    <select
                      value={order.status ?? "pending"}
                      onChange={(event) => updateOrder(order.id, { status: event.target.value })}
                    >
                      <option value="awaiting_payment">Pendente para pagamento</option>
                      <option value="paid">Pago</option>
                      <option value="in_production">Em producao</option>
                      <option value="shipped">Enviado</option>
                      <option value="completed">Concluido</option>
                      <option value="canceled">Cancelado</option>
                    </select>
                    <span>{statusLabel(order.status)}</span>
                  </div>
                </article>
              );
            })}
          </div>
        ) : tab === "products" ? (
          <div className="admin-products-layout">
            {productFormOpen && (
              <div className="admin-modal-backdrop" onMouseDown={resetProductForm}>
                <section className="admin-catalog-modal admin-product-modal" onMouseDown={(event) => event.stopPropagation()}>
                  <button className="admin-modal-close" type="button" onClick={resetProductForm}>×</button>
                  <p className="eyebrow">Catálogo</p>
                  <h2>{editingProductId ? "Editar produto" : "Novo produto"}</h2>
                  <p className="admin-modal-intro">Preencha as informações comerciais e organize o produto dentro de um estilo e coleção.</p>
                  <form className="admin-product-form" onSubmit={saveProduct}>
              <h3>{editingProductId ? "Editar produto" : "Novo produto"}</h3>
              <label>Nome<input value={productForm.name} onChange={(event) => setProductForm((current) => ({ ...current, name: event.target.value }))} required /></label>
              <label>Slug<input value={productForm.slug} onChange={(event) => setProductForm((current) => ({ ...current, slug: event.target.value }))} required /></label>
              <div className="admin-form-row">
                <label>Estilo
                  <select value={productForm.style_slug} onChange={(event) => setProductForm((current) => ({ ...current, style_slug: event.target.value, collection_slug: "" }))} required>
                    <option value="">Selecione</option>
                    {styles.map((style) => <option value={style.slug} key={style.id}>{style.name}</option>)}
                  </select>
                </label>
                <label>Colecao
                  <select value={productForm.collection_slug} onChange={(event) => setProductForm((current) => ({ ...current, collection_slug: event.target.value }))} required>
                    <option value="">Selecione</option>
                    {collections.filter((collection) => collection.metadata?.style_slug === productForm.style_slug).map((collection) => <option value={collection.slug} key={collection.id}>{collection.name}</option>)}
                  </select>
                </label>
              </div>
              <div className="admin-form-row">
                <label>Preco em centavos<input type="number" value={productForm.price_cents} onChange={(event) => setProductForm((current) => ({ ...current, price_cents: Number(event.target.value) }))} /></label>
                <label>Ordem<input type="number" value={productForm.sort_order} onChange={(event) => setProductForm((current) => ({ ...current, sort_order: Number(event.target.value) }))} /></label>
              </div>
              <label>Badge<input value={productForm.badge} onChange={(event) => setProductForm((current) => ({ ...current, badge: event.target.value }))} /></label>
              <label className="admin-image-upload">
                Imagem do produto
                <input type="file" accept="image/png,image/jpeg,image/webp" onChange={(event) => uploadProductImage(event.target.files?.[0])} />
                <span>{uploadingImage ? "Enviando imagem..." : "Clique para selecionar JPG, PNG ou WebP"}</span>
              </label>
              {productForm.image_url && (
                <div className="admin-image-preview">
                  <img src={productForm.image_url} alt="Previa do produto" />
                  <div><b>Imagem selecionada</b><button type="button" onClick={() => setProductForm((current) => ({ ...current, image_url: "", image_path: "" }))}>Remover</button></div>
                </div>
              )}
              <label>Visual de exemplo
                <select value={productForm.art} onChange={(event) => setProductForm((current) => ({ ...current, art: event.target.value }))}>
                  <option value="style-purple">Roxo abstrato</option>
                  <option value="style-floral">Floral</option>
                  <option value="style-grid">Geometrico</option>
                </select>
              </label>
              <label>Descricao<textarea value={productForm.description} onChange={(event) => setProductForm((current) => ({ ...current, description: event.target.value }))} /></label>
              <label className="admin-check"><input type="checkbox" checked={productForm.is_active} onChange={(event) => setProductForm((current) => ({ ...current, is_active: event.target.checked }))} /> Produto ativo</label>
              <div className="admin-form-actions">
                <button className="button button-primary" type="submit" disabled={loading}>{editingProductId ? "Salvar" : "Criar"}</button>
                <button type="button" onClick={resetProductForm}>Cancelar</button>
              </div>
                  </form>
                </section>
              </div>
            )}

            <div className="admin-product-list">
              {filteredProducts.length === 0 && <p className="admin-empty">Nenhum produto corresponde aos filtros selecionados.</p>}
              {filteredProducts.map((product) => (
                <article className={`admin-product-card ${product.image_url ? "has-image" : ""}`} key={product.id}>
                  {product.image_url && <img className="admin-product-thumb" src={product.image_url} alt="" />}
                  <div>
                    <span>{product.metadata?.style_slug || "Sem estilo"} / {product.metadata?.collection_slug || "Sem colecao"}</span>
                    <h3>{product.name}</h3>
                    <p>{product.slug}</p>
                  </div>
                  <b>{formatMoney(product.price_cents)}</b>
                  <div className="admin-card-actions">
                    <button onClick={() => editProduct(product)}>Editar</button>
                    <button onClick={() => deleteProduct(product.id)}>Remover</button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        ) : (
          <div className="admin-taxonomy">
            <div className="admin-taxonomy-toolbar">
              <div><h3>Organizacao do catalogo</h3><p>Abra um estilo para visualizar e administrar suas colecoes.</p></div>
              <div>
                <button type="button" onClick={() => { resetStyleForm(); setStyleFormOpen(true); }}>+ Novo estilo</button>
                <button type="button" onClick={() => { resetCollectionForm(); setCollectionFormOpen(true); }}>+ Nova colecao</button>
              </div>
            </div>

            {(styleFormOpen || editingStyleId) && (
              <div className="admin-modal-backdrop" onMouseDown={resetStyleForm}>
                <section className="admin-catalog-modal" onMouseDown={(event) => event.stopPropagation()}>
                  <button className="admin-modal-close" type="button" onClick={resetStyleForm}>×</button>
                  <p className="eyebrow">Catalogo</p>
                  <h2>{editingStyleId ? "Editar estilo" : "Cadastrar estilo"}</h2>
                  <p className="admin-modal-intro">Crie o agrupador principal, como Geek, Futebol ou Minimalista.</p>
                  <form className="admin-product-form" onSubmit={saveStyle}>
                  <div className="admin-form-row"><label>Nome<input value={styleForm.name} onChange={(event) => setStyleForm((current) => ({ ...current, name: event.target.value }))} required /></label><label>Slug<input value={styleForm.slug} onChange={(event) => setStyleForm((current) => ({ ...current, slug: event.target.value }))} required /></label></div>
                  <div className="admin-form-row"><label>Icone curto<input value={styleForm.icon} onChange={(event) => setStyleForm((current) => ({ ...current, icon: event.target.value }))} placeholder="Ex.: 🎮" /></label><label>Ordem<input type="number" value={styleForm.sort_order} onChange={(event) => setStyleForm((current) => ({ ...current, sort_order: Number(event.target.value) }))} /></label></div>
                  <label>Descricao<textarea value={styleForm.description} onChange={(event) => setStyleForm((current) => ({ ...current, description: event.target.value }))} /></label>
                  <label className="admin-check"><input type="checkbox" checked={styleForm.is_active} onChange={(event) => setStyleForm((current) => ({ ...current, is_active: event.target.checked }))} /> Estilo ativo</label>
                  <div className="admin-form-actions"><button className="button button-primary" disabled={loading}>{editingStyleId ? "Salvar alteracoes" : "Criar estilo"}</button><button type="button" onClick={resetStyleForm}>Cancelar</button></div>
                  </form>
                </section>
              </div>
            )}

            {(collectionFormOpen || editingCollectionId) && (
              <div className="admin-modal-backdrop" onMouseDown={resetCollectionForm}>
                <section className="admin-catalog-modal" onMouseDown={(event) => event.stopPropagation()}>
                  <button className="admin-modal-close" type="button" onClick={resetCollectionForm}>×</button>
                  <p className="eyebrow">Catalogo</p>
                  <h2>{editingCollectionId ? "Editar categoria" : "Cadastrar categoria"}</h2>
                  <p className="admin-modal-intro">Vincule a categoria a um estilo, como Kawaii dentro de Geek.</p>
                  <form className="admin-product-form" onSubmit={saveCollection}>
                  <label>Estilo<select value={collectionForm.style_slug} onChange={(event) => setCollectionForm((current) => ({ ...current, style_slug: event.target.value }))} required><option value="">Selecione</option>{styles.map((style) => <option value={style.slug} key={style.id}>{style.name}</option>)}</select></label>
                  <div className="admin-form-row"><label>Nome<input value={collectionForm.name} onChange={(event) => setCollectionForm((current) => ({ ...current, name: event.target.value }))} required /></label><label>Slug<input value={collectionForm.slug} onChange={(event) => setCollectionForm((current) => ({ ...current, slug: event.target.value }))} required /></label></div>
                  <div className="admin-form-row"><label>Ordem<input type="number" value={collectionForm.sort_order} onChange={(event) => setCollectionForm((current) => ({ ...current, sort_order: Number(event.target.value) }))} /></label><label className="admin-check"><input type="checkbox" checked={collectionForm.is_active} onChange={(event) => setCollectionForm((current) => ({ ...current, is_active: event.target.checked }))} /> Colecao ativa</label></div>
                  <label>Descricao<textarea value={collectionForm.description} onChange={(event) => setCollectionForm((current) => ({ ...current, description: event.target.value }))} /></label>
                  <div className="admin-form-actions"><button className="button button-primary" disabled={loading}>{editingCollectionId ? "Salvar alteracoes" : "Criar colecao"}</button><button type="button" onClick={resetCollectionForm}>Cancelar</button></div>
                  </form>
                </section>
              </div>
            )}

            <div className="admin-style-accordions">
              {filteredStyles.length === 0 && <p className="admin-empty">Nenhum item encontrado no catálogo.</p>}
              {filteredStyles.map((style) => {
                const styleCollections = collections.filter((collection) => collection.metadata?.style_slug === style.slug);
                return (
                  <details className="admin-style-accordion" key={style.id}>
                    <summary>
                      <span className="admin-style-accordion-icon">{style.metadata?.icon || style.name.slice(0, 1)}</span>
                      <span><b>{style.name}</b><small>{styleCollections.length} colecao{styleCollections.length === 1 ? "" : "oes"} · {style.is_active ? "Ativo" : "Oculto"}</small></span>
                      <i />
                    </summary>
                    <div className="admin-style-accordion-body">
                      <div className="admin-style-actions"><button onClick={() => editStyle(style)}>Editar estilo</button><button className="danger" onClick={() => deleteStyle(style.id)}>Remover estilo</button></div>
                      {styleCollections.length ? styleCollections.map((collection) => {
                        const collectionProducts = products.filter((product) => product.metadata?.collection_slug === collection.slug);
                        return (
                          <details className="admin-category-accordion" key={collection.id}>
                            <summary>
                              <span><small>Categoria</small><b>{collection.name}</b><em>{collectionProducts.length} produto{collectionProducts.length === 1 ? "" : "s"}</em></span>
                              <i />
                            </summary>
                            <div className="admin-category-body">
                              <div className="admin-category-actions"><button onClick={() => editCollection(collection)}>Editar categoria</button><button className="danger" onClick={() => deleteCollection(collection.id)}>Remover</button></div>
                              {collectionProducts.length ? (
                                <div className="admin-category-products">
                                  {collectionProducts.map((product) => (
                                    <article key={product.id}>
                                      <div className={`admin-category-product-image ${product.metadata?.art || "style-purple"}`}>
                                        {product.image_url ? <img src={product.image_url} alt="" /> : <span>{product.name.slice(0, 1)}</span>}
                                      </div>
                                      <div><b>{product.name}</b><small>{formatMoney(product.price_cents)} · {product.is_active ? "Ativo" : "Oculto"}</small></div>
                                      <button onClick={() => { editProduct(product); setTab("products"); }}>Editar</button>
                                    </article>
                                  ))}
                                </div>
                              ) : <p className="admin-empty-collection">Nenhum produto nesta categoria.</p>}
                            </div>
                          </details>
                        );
                      }) : <p className="admin-empty-collection">Nenhuma categoria cadastrada neste estilo.</p>}
                    </div>
                  </details>
                );
              })}
            </div>
          </div>
        )}
      </section>
      <OrderDetailsModal order={selectedOrder} onClose={() => setSelectedOrder(null)} />
    </main>
  );
}
