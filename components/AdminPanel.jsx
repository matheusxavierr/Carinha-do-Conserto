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
  is_active: true,
  sort_order: 0,
};

function formatMoney(cents = 0) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(Number(cents || 0) / 100);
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
  const [orders, setOrders] = useState([]);
  const [productForm, setProductForm] = useState(emptyProduct);
  const [editingProductId, setEditingProductId] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const productTotal = useMemo(() => products.length, [products]);
  const pendingOrders = useMemo(
    () => orders.filter((order) => !["completed", "canceled"].includes(order.status)).length,
    [orders],
  );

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
      const [productsData, ordersData] = await Promise.all([
        requestJson("/api/admin/products", { cache: "no-store" }),
        requestJson("/api/admin/orders", { cache: "no-store" }),
      ]);
      setProducts(productsData.products ?? []);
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
      is_active: Boolean(product.is_active),
      sort_order: product.sort_order ?? 0,
    });
  }

  function resetProductForm() {
    setEditingProductId(null);
    setProductForm(emptyProduct);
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
        body: JSON.stringify(productForm),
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
          <button className={tab === "orders" ? "active" : ""} onClick={() => setTab("orders")}>
            Pedidos <span>{pendingOrders}</span>
          </button>
          <button className={tab === "products" ? "active" : ""} onClick={() => setTab("products")}>
            Produtos <span>{productTotal}</span>
          </button>
        </nav>
        <button className="admin-logout" onClick={logout}>Sair</button>
      </aside>

      <section className="admin-content">
        <header className="admin-topbar">
          <div>
            <p>{tab === "orders" ? "Gestao de pedidos" : "Catalogo de personalizados"}</p>
            <h2>{tab === "orders" ? "Pedidos" : "Produtos"}</h2>
          </div>
          <button onClick={loadData} disabled={loading}>{loading ? "Atualizando..." : "Atualizar"}</button>
        </header>

        {message && <p className="admin-message">{message}</p>}

        {tab === "orders" ? (
          <div className="admin-grid-list">
            {orders.length === 0 && <p className="admin-empty">Nenhum pedido encontrado.</p>}
            {orders.map((order) => {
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
        ) : (
          <div className="admin-products-layout">
            <form className="admin-product-form" onSubmit={saveProduct}>
              <h3>{editingProductId ? "Editar produto" : "Novo produto"}</h3>
              <label>Nome<input value={productForm.name} onChange={(event) => setProductForm((current) => ({ ...current, name: event.target.value }))} required /></label>
              <label>Slug<input value={productForm.slug} onChange={(event) => setProductForm((current) => ({ ...current, slug: event.target.value }))} required /></label>
              <div className="admin-form-row">
                <label>Categoria<input value={productForm.category} onChange={(event) => setProductForm((current) => ({ ...current, category: event.target.value }))} required /></label>
                <label>Tipo<input value={productForm.product_type} onChange={(event) => setProductForm((current) => ({ ...current, product_type: event.target.value }))} required /></label>
              </div>
              <div className="admin-form-row">
                <label>Preco em centavos<input type="number" value={productForm.price_cents} onChange={(event) => setProductForm((current) => ({ ...current, price_cents: Number(event.target.value) }))} /></label>
                <label>Ordem<input type="number" value={productForm.sort_order} onChange={(event) => setProductForm((current) => ({ ...current, sort_order: Number(event.target.value) }))} /></label>
              </div>
              <label>Badge<input value={productForm.badge} onChange={(event) => setProductForm((current) => ({ ...current, badge: event.target.value }))} /></label>
              <label>Imagem URL<input value={productForm.image_url} onChange={(event) => setProductForm((current) => ({ ...current, image_url: event.target.value }))} /></label>
              <label>Descricao<textarea value={productForm.description} onChange={(event) => setProductForm((current) => ({ ...current, description: event.target.value }))} /></label>
              <label className="admin-check"><input type="checkbox" checked={productForm.is_active} onChange={(event) => setProductForm((current) => ({ ...current, is_active: event.target.checked }))} /> Produto ativo</label>
              <div className="admin-form-actions">
                <button className="button button-primary" type="submit" disabled={loading}>{editingProductId ? "Salvar" : "Criar"}</button>
                {editingProductId && <button type="button" onClick={resetProductForm}>Cancelar</button>}
              </div>
            </form>

            <div className="admin-product-list">
              {products.map((product) => (
                <article className="admin-product-card" key={product.id}>
                  <div>
                    <span>{product.category}</span>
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
        )}
      </section>
      <OrderDetailsModal order={selectedOrder} onClose={() => setSelectedOrder(null)} />
    </main>
  );
}
