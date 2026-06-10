import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { getProductPrice } from "@/lib/products";
import { getShippingOption } from "@/lib/superfrete";

function onlyDigits(value = "") {
  return String(value).replace(/\D/g, "");
}

function cleanString(value = "") {
  return String(value ?? "").trim();
}

function makeOrderNumber() {
  const date = new Date();
  const stamp = [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("");
  return `CDC-${stamp}-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
}

function frameData(personalization = {}) {
  return {
    frame_size: personalization.frameSize || personalization.kitFrameSize || null,
    frame_orientation: personalization.frameOrientation || personalization.kitFrameOrientation || null,
  };
}

function decodeDataUrl(dataUrl = "") {
  const match = String(dataUrl).match(/^data:([^;]+);base64,(.+)$/);
  if (!match) return null;
  return {
    mimeType: match[1],
    buffer: Buffer.from(match[2], "base64"),
  };
}

async function ensureOrderFilesBucket(supabase) {
  const { error } = await supabase.storage.createBucket("order-files", {
    public: false,
    fileSizeLimit: 8 * 1024 * 1024,
    allowedMimeTypes: ["image/png", "image/jpeg", "image/webp"],
  });

  if (error && !/already|exists|duplicate/i.test(error.message ?? "")) {
    console.warn("Nao foi possivel criar bucket order-files:", error.message);
  }
}

async function uploadOrderFiles({ supabase, orderId, files }) {
  const validFiles = Array.isArray(files) ? files.filter((file) => file?.file_name) : [];
  if (!validFiles.length) return [];

  await ensureOrderFilesBucket(supabase);

  const uploaded = [];
  for (const file of validFiles) {
    const decoded = decodeDataUrl(file.content);
    const safeName = cleanString(file.file_name).replace(/[^\w.\-]+/g, "-");
    const filePath = `${orderId}/${crypto.randomUUID()}-${safeName}`;

    if (decoded) {
      const { error } = await supabase.storage
        .from("order-files")
        .upload(filePath, decoded.buffer, {
          contentType: decoded.mimeType,
          upsert: false,
        });
      if (error) throw error;
    }

    uploaded.push({
      order_id: orderId,
      file_path: decoded ? filePath : null,
      file_name: cleanString(file.file_name),
      mime_type: decoded?.mimeType || cleanString(file.mime_type) || null,
      size_bytes: Number(file.size_bytes || decoded?.buffer.length || 0),
    });
  }

  return uploaded;
}

export async function createPendingOrder(payload) {
  const requestedItems = Array.isArray(payload.items) && payload.items.length
    ? payload.items
    : [{ productName: payload.productName, productType: payload.productType, quantity: 1, phoneModel: payload.personalization?.phoneModel }];
  const pricedItems = await Promise.all(requestedItems.map(async (item) => {
    const productName = cleanString(item.productName);
    const price = await getProductPrice(productName);
    if (!price) {
      const error = new Error(`Produto invalido: ${productName}.`);
      error.status = 400;
      throw error;
    }
    return {
      productName,
      productType: cleanString(item.productType || "case"),
      phoneModel: cleanString(item.phoneModel),
      quantity: Math.max(1, Number(item.quantity || 1)),
      unitAmountCents: price.cents,
    };
  }));
  const productName = pricedItems[0].productName;
  const productType = cleanString(payload.productType);
  const paymentMethod = cleanString(payload.paymentMethod);
  const destinationPostalCode = onlyDigits(payload.address?.cep);
  const shippingServiceId = cleanString(payload.shippingServiceId);

  if (!["pix", "cartao"].includes(paymentMethod)) {
    const error = new Error("Forma de pagamento invalida.");
    error.status = 400;
    throw error;
  }

  if (!shippingServiceId || destinationPostalCode.length !== 8) {
    const error = new Error("Frete invalido para criar o pedido.");
    error.status = 400;
    throw error;
  }

  const shipping = await getShippingOption({
    productName,
    destinationPostalCode,
    serviceId: shippingServiceId,
  });

  if (!shipping) {
    const error = new Error("Opcao de frete indisponivel.");
    error.status = 400;
    throw error;
  }

  const customer = payload.customer ?? {};
  const cpf = onlyDigits(customer.cpf);
  const fullName = cleanString(customer.name);
  const email = cleanString(customer.email);
  const phone = cleanString(customer.phone);

  if (fullName.length < 3 || cpf.length !== 11 || !email.includes("@") || onlyDigits(phone).length < 10) {
    const error = new Error("Dados do cliente invalidos.");
    error.status = 400;
    throw error;
  }

  const productAmountCents = pricedItems.reduce(
    (total, item) => total + item.unitAmountCents * item.quantity,
    0,
  );
  const shippingAmountCents = shipping.priceCents;
  const totalAmountCents = productAmountCents + shippingAmountCents;
  const orderNumber = makeOrderNumber();
  const supabase = getSupabaseAdmin();

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert({
      order_number: orderNumber,
      status: "awaiting_payment",
      product_name: productName,
      product_type: productType,
      product_amount_cents: productAmountCents,
      shipping_amount_cents: shippingAmountCents,
      total_amount_cents: totalAmountCents,
      payment_method: paymentMethod,
      payment_status: "pending",
    })
    .select("*")
    .single();

  if (orderError) throw orderError;

  const personalization = payload.personalization ?? {};
  const inserts = [
    supabase.from("order_customers").insert({
      order_id: order.id,
      full_name: fullName,
      cpf,
      email,
      phone,
    }),
    supabase.from("order_addresses").insert({
      order_id: order.id,
      cep: destinationPostalCode,
      state: cleanString(payload.address?.state),
      city: cleanString(payload.address?.city),
      neighborhood: cleanString(payload.address?.neighborhood),
      street: cleanString(payload.address?.street),
      number: cleanString(payload.address?.number),
      complement: cleanString(payload.address?.complement) || null,
    }),
    supabase.from("order_items").insert(pricedItems.map((item) => ({
      order_id: order.id,
      product_name: item.productName,
      product_type: item.productType || productType,
      phone_model: item.phoneModel || personalization.phoneModel || null,
      ...frameData(personalization),
      description: cleanString(personalization.description),
      quantity: item.quantity,
      unit_amount_cents: item.unitAmountCents,
    }))),
    supabase.from("order_shipping").insert({
      order_id: order.id,
      service_id: String(shipping.id),
      service_name: shipping.name,
      company: shipping.company || null,
      delivery_time: shipping.deliveryTime,
      amount_cents: shippingAmountCents,
    }),
    supabase.from("order_payments").insert({
      order_id: order.id,
      provider: paymentMethod === "pix" ? "efi" : "infinitepay",
      method: paymentMethod,
      status: "pending",
      amount_cents: totalAmountCents,
    }),
  ];

  const files = await uploadOrderFiles({ supabase, orderId: order.id, files: payload.files });
  if (files.length) {
    inserts.push(
      supabase.from("order_files").insert(files),
    );
  }

  const results = await Promise.all(inserts);
  const relatedError = results.find((result) => result.error)?.error;
  if (relatedError) throw relatedError;

  return {
    order,
    shipping,
    amounts: {
      productAmountCents,
      shippingAmountCents,
      totalAmountCents,
    },
  };
}

export async function expirePendingPaymentOrders() {
  const supabase = getSupabaseAdmin();
  const expiresBefore = new Date(Date.now() - 30 * 60 * 1000).toISOString();

  const { data: expiredOrders, error } = await supabase
    .from("orders")
    .select("id")
    .eq("status", "awaiting_payment")
    .eq("payment_status", "pending")
    .lt("created_at", expiresBefore);

  if (error) throw error;
  const ids = (expiredOrders ?? []).map((order) => order.id);
  if (!ids.length) return 0;

  const now = new Date().toISOString();
  const { error: orderError } = await supabase
    .from("orders")
    .update({ status: "canceled", payment_status: "canceled", updated_at: now })
    .in("id", ids);

  if (orderError) throw orderError;

  const { error: paymentError } = await supabase
    .from("order_payments")
    .update({ status: "canceled", updated_at: now })
    .in("order_id", ids)
    .eq("status", "pending");

  if (paymentError) throw paymentError;
  return ids.length;
}

export async function attachPixPaymentToOrder({ orderId, txid, payment, amountCents }) {
  if (!orderId) return;
  const supabase = getSupabaseAdmin();
  await supabase
    .from("order_payments")
    .update({
      status: "pending",
      provider_charge_id: txid,
      txid,
      raw_payload: payment,
      amount_cents: amountCents,
    })
    .eq("order_id", orderId)
    .eq("method", "pix");

  await supabase
    .from("orders")
    .update({ status: "awaiting_payment", payment_status: "pending", payment_method: "pix" })
    .eq("id", orderId);
}

export async function attachCardPaymentToOrder({ orderId, checkout, orderNsu, amountCents }) {
  if (!orderId) return;
  const supabase = getSupabaseAdmin();
  await supabase
    .from("order_payments")
    .update({
      status: "pending",
      provider_order_id: orderNsu,
      checkout_url: checkout.checkoutUrl,
      raw_payload: checkout,
      amount_cents: amountCents,
    })
    .eq("order_id", orderId)
    .eq("method", "cartao");

  await supabase
    .from("orders")
    .update({ status: "awaiting_payment", payment_status: "pending", payment_method: "cartao" })
    .eq("id", orderId);
}

export async function markPixPaymentPaid(txid) {
  const supabase = getSupabaseAdmin();
  const { data: payment } = await supabase
    .from("order_payments")
    .select("order_id")
    .eq("txid", txid)
    .maybeSingle();

  if (!payment?.order_id) return;

  await supabase
    .from("order_payments")
    .update({ status: "paid", updated_at: new Date().toISOString() })
    .eq("txid", txid);

  await supabase
    .from("orders")
    .update({ status: "paid", payment_status: "paid" })
    .eq("id", payment.order_id);
}

export async function markCardPaymentPaid({ providerOrderId, payload }) {
  if (!providerOrderId) return;
  const supabase = getSupabaseAdmin();
  const { data: payment } = await supabase
    .from("order_payments")
    .select("order_id")
    .eq("provider_order_id", providerOrderId)
    .maybeSingle();

  if (!payment?.order_id) return;

  await supabase
    .from("order_payments")
    .update({ status: "paid", raw_payload: payload, updated_at: new Date().toISOString() })
    .eq("provider_order_id", providerOrderId);

  await supabase
    .from("orders")
    .update({ status: "paid", payment_status: "paid" })
    .eq("id", payment.order_id);
}
