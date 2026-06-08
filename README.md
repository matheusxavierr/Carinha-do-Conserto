# Carinha do Conserto

## Configuração do Pix Efí

Preencha no `.env.local`:

```env
EFI_PIX_CLIENT_ID=
EFI_PIX_CLIENT_SECRET=
EFI_PIX_CERTIFICATE_BASE64=
EFI_PIX_CERTIFICATE_PASSPHRASE=
EFI_PIX_KEY=
EFI_PIX_SANDBOX=true
```

- `EFI_PIX_CLIENT_ID` e `EFI_PIX_CLIENT_SECRET`: credenciais da aplicação Efí.
- `EFI_PIX_CERTIFICATE_BASE64`: certificado `.p12` convertido para Base64.
- `EFI_PIX_CERTIFICATE_PASSPHRASE`: senha do certificado, caso exista.
- `EFI_PIX_KEY`: chave Pix cadastrada na mesma conta.
- `EFI_PIX_SANDBOX`: `true` para homologação e `false` para produção.

No PowerShell, converta o certificado com:

```powershell
[Convert]::ToBase64String([IO.File]::ReadAllBytes("caminho\certificado.p12"))
```

Copie o resultado para `EFI_PIX_CERTIFICATE_BASE64`. Nunca envie o certificado ou as credenciais ao navegador.

## Configuração do cartão InfinitePay

Preencha no `.env.local`:

```env
INFINITEPAY_HANDLE=matheus-paulino-ug5
INFINITEPAY_REDIRECT_URL=
INFINITEPAY_WEBHOOK_URL=
```

- `INFINITEPAY_HANDLE`: InfiniteTag sem o `$`.
- `INFINITEPAY_REDIRECT_URL`: página de retorno após pagamento. Se vazio, usa `/pagamento/sucesso`.
- `INFINITEPAY_WEBHOOK_URL`: endpoint público para confirmação automática. Se vazio, o link é criado sem webhook.

O checkout de cartão chama `POST /api/payments/infinitepay`, cria o link seguro na InfinitePay e redireciona o usuário.

## Configuração da SuperFrete

Preencha no `.env.local`:

```env
SUPERFRETE_TOKEN=
SUPERFRETE_SANDBOX=true
SUPERFRETE_USER_AGENT=Carinha do Conserto/1.0 (contato@carinhadoconserto.com.br)
SUPERFRETE_ORIGIN_POSTAL_CODE=
SUPERFRETE_SERVICES=1,2,17
```

- `SUPERFRETE_TOKEN`: token Bearer gerado na SuperFrete.
- `SUPERFRETE_SANDBOX`: `true` usa `https://sandbox.superfrete.com/`; `false` usa `https://api.superfrete.com/`.
- `SUPERFRETE_USER_AGENT`: identificação da aplicação e e-mail técnico exigidos pela API.
- `SUPERFRETE_ORIGIN_POSTAL_CODE`: CEP de origem dos envios.
- `SUPERFRETE_SERVICES`: IDs dos servicos que aparecem no checkout. Se vazio, o helper usa `1,2,17`.
