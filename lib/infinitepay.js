const INFINITEPAY_LINKS_URL = "https://api.checkout.infinitepay.io/links";
const INFINITEPAY_PAYMENT_CHECK_URL = "https://api.checkout.infinitepay.io/payment_check";

function requireHandle() {
  const handle = process.env.INFINITEPAY_HANDLE?.replace(/^\$/, "").trim();
  if (!handle) throw new Error("Configuração InfinitePay incompleta: INFINITEPAY_HANDLE");
  return handle;
}

function getCheckoutUrl(data) {
  return (
    data.url ||
    data.link ||
    data.payment_url ||
    data.checkout_url ||
    data.checkoutUrl ||
    data.data?.url ||
    data.data?.link ||
    data.data?.payment_url ||
    data.data?.checkout_url
  );
}

export async function createInfinitePayCheckout({
  productName,
  amountCents,
  items,
  orderNsu,
  customer,
  address,
  redirectUrl,
  webhookUrl,
}) {
  const handle = requireHandle();
  const payload = {
    handle,
    items: items ?? [
      {
        quantity: 1,
        price: amountCents,
        description: productName,
      },
    ],
    order_nsu: orderNsu,
    ...(redirectUrl ? { redirect_url: redirectUrl } : {}),
    ...(webhookUrl ? { webhook_url: webhookUrl } : {}),
    customer: {
      name: customer.name,
      email: customer.email,
      phone_number: customer.phone,
    },
    address: {
      cep: address.cep,
      street: address.street,
      neighborhood: address.neighborhood,
      number: address.number,
      complement: address.complement,
    },
  };

  const response = await fetch(INFINITEPAY_LINKS_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || data.error || "Erro ao criar link da InfinitePay");
    error.status = response.status;
    error.details = data;
    throw error;
  }

  const checkoutUrl = getCheckoutUrl(data);
  if (!checkoutUrl) {
    const error = new Error("A InfinitePay não retornou o link de checkout.");
    error.status = response.status;
    error.details = data;
    throw error;
  }

  return {
    checkoutUrl,
    orderNsu,
    raw: data,
  };
}

export async function checkInfinitePayPayment({ orderNsu, transactionNsu, slug }) {
  const handle = requireHandle();
  const response = await fetch(INFINITEPAY_PAYMENT_CHECK_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      handle,
      order_nsu: orderNsu,
      transaction_nsu: transactionNsu,
      slug,
    }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || data.error || "Erro ao consultar pagamento InfinitePay");
    error.status = response.status;
    error.details = data;
    throw error;
  }
  return data;
}
