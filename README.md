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
