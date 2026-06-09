import https from "node:https";

const PRODUCTION_URL = "https://pix.api.efipay.com.br";
const SANDBOX_URL = "https://pix-h.api.efipay.com.br";

function getConfig() {
  const config = {
    clientId: process.env.EFI_PIX_CLIENT_ID,
    clientSecret: process.env.EFI_PIX_CLIENT_SECRET,
    certificateBase64: process.env.EFI_PIX_CERTIFICATE_BASE64,
    certificatePemBase64: process.env.EFI_PIX_CERTIFICATE_PEM_BASE64,
    privateKeyPemBase64: process.env.EFI_PIX_PRIVATE_KEY_PEM_BASE64,
    certificatePassphrase: process.env.EFI_PIX_CERTIFICATE_PASSPHRASE ?? "",
    pixKey: process.env.EFI_PIX_KEY,
    sandbox: process.env.EFI_PIX_SANDBOX !== "false",
  };

  const missing = Object.entries({
    EFI_PIX_CLIENT_ID: config.clientId,
    EFI_PIX_CLIENT_SECRET: config.clientSecret,
    EFI_PIX_KEY: config.pixKey,
  }).filter(([, value]) => !value).map(([name]) => name);

  const hasP12 = Boolean(config.certificateBase64);
  const hasPemPair = Boolean(config.certificatePemBase64 && config.privateKeyPemBase64);
  if (!hasP12 && !hasPemPair) {
    missing.push("EFI_PIX_CERTIFICATE_BASE64 ou EFI_PIX_CERTIFICATE_PEM_BASE64 + EFI_PIX_PRIVATE_KEY_PEM_BASE64");
  }

  if (missing.length) {
    throw new Error(`Configuração Pix incompleta: ${missing.join(", ")}`);
  }

  return config;
}

function decodeCertificate(value) {
  const normalized = value
    .replace(/^data:application\/x-pkcs12;base64,/, "")
    .replace(/\s/g, "");
  return Buffer.from(normalized, "base64");
}

function decodeBase64Text(value) {
  return Buffer.from(value.replace(/\s/g, ""), "base64").toString("utf8");
}

function getCertificateOptions(config) {
  if (config.certificatePemBase64 && config.privateKeyPemBase64) {
    return {
      cert: decodeBase64Text(config.certificatePemBase64),
      key: decodeBase64Text(config.privateKeyPemBase64),
      passphrase: config.certificatePassphrase,
    };
  }

  return {
    pfx: decodeCertificate(config.certificateBase64),
    passphrase: config.certificatePassphrase,
  };
}

function requestEfi({ baseUrl, certificateOptions, method, path, headers, body }) {
  const url = new URL(path, baseUrl);

  return new Promise((resolve, reject) => {
    const request = https.request({
      hostname: url.hostname,
      port: 443,
      path: `${url.pathname}${url.search}`,
      method,
      minVersion: "TLSv1.2",
      ...certificateOptions,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        ...headers,
      },
    }, (response) => {
      let raw = "";
      response.setEncoding("utf8");
      response.on("data", (chunk) => { raw += chunk; });
      response.on("end", () => {
        let data = {};
        try {
          data = raw ? JSON.parse(raw) : {};
        } catch {
          data = { message: raw };
        }

        if (response.statusCode >= 200 && response.statusCode < 300) {
          resolve(data);
          return;
        }

        const error = new Error(data.detail || data.mensagem || data.message || "Erro na API Pix da Efí");
        error.status = response.statusCode;
        error.details = data;
        reject(error);
      });
    });

    request.on("error", reject);
    if (body) request.write(JSON.stringify(body));
    request.end();
  });
}

async function getAccessToken(config, baseUrl, certificateOptions) {
  const credentials = Buffer.from(`${config.clientId}:${config.clientSecret}`).toString("base64");
  return requestEfi({
    baseUrl,
    certificateOptions,
    method: "POST",
    path: "/oauth/token",
    headers: { Authorization: `Basic ${credentials}` },
    body: { grant_type: "client_credentials" },
  });
}

export async function createImmediatePixCharge({ amount, cpf, name, description }) {
  const config = getConfig();
  const baseUrl = config.sandbox ? SANDBOX_URL : PRODUCTION_URL;
  const certificateOptions = getCertificateOptions(config);
  const token = await getAccessToken(config, baseUrl, certificateOptions);
  const authorization = { Authorization: `Bearer ${token.access_token}` };

  const charge = await requestEfi({
    baseUrl,
    certificateOptions,
    method: "POST",
    path: "/v2/cob",
    headers: authorization,
    body: {
      calendario: { expiracao: 1800 },
      devedor: { cpf, nome: name.slice(0, 200) },
      valor: { original: amount },
      chave: config.pixKey,
      solicitacaoPagador: description.slice(0, 140),
    },
  });

  if (!charge.loc?.id) throw new Error("A Efí não retornou a localização do QR Code.");

  const qrCode = await requestEfi({
    baseUrl,
    certificateOptions,
    method: "GET",
    path: `/v2/loc/${charge.loc.id}/qrcode`,
    headers: authorization,
  });

  return {
    txid: charge.txid,
    status: charge.status,
    expiresIn: charge.calendario?.expiracao ?? 1800,
    amount,
    copyPaste: qrCode.qrcode,
    qrCodeImage: qrCode.imagemQrcode,
    sandbox: config.sandbox,
  };
}

export async function getPixChargeStatus(txid) {
  const config = getConfig();
  const baseUrl = config.sandbox ? SANDBOX_URL : PRODUCTION_URL;
  const certificateOptions = getCertificateOptions(config);
  const token = await getAccessToken(config, baseUrl, certificateOptions);

  const charge = await requestEfi({
    baseUrl,
    certificateOptions,
    method: "GET",
    path: `/v2/cob/${encodeURIComponent(txid)}`,
    headers: { Authorization: `Bearer ${token.access_token}` },
  });

  return {
    txid: charge.txid,
    status: charge.status,
    paid: charge.status === "CONCLUIDA",
  };
}
