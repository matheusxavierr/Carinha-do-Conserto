# Carinha do Conserto

Monorepo com dois aplicativos Next.js:

```text
apps/
  institucional/  carinhadoconserto.com.br
  loja/            loja.carinhadoconserto.com.br
```

## Desenvolvimento

Instale as dependencias na raiz:

```bash
npm install
```

Site institucional:

```bash
npm run dev:institucional
```

Loja:

```bash
npm run dev:loja
```

Para executar os dois ao mesmo tempo, use dois terminais. O segundo app pode receber outra porta:

```bash
npm run dev:institucional
npm run dev:loja -- --port 3001
```

## Builds

```bash
npm run build
npm run build:institucional
npm run build:loja
```

## Vercel

Crie dois projetos apontando para o mesmo repositorio.

### Institucional

- Root Directory: `apps/institucional`
- Dominio: `carinhadoconserto.com.br`
- Variaveis: consulte `apps/institucional/.env.example`

### Loja

- Root Directory: `apps/loja`
- Dominio: `loja.carinhadoconserto.com.br`
- Variaveis: consulte `apps/loja/.env.example`

As URLs da InfinitePay devem apontar para o subdominio:

```env
INFINITEPAY_REDIRECT_URL=https://loja.carinhadoconserto.com.br/pagamento/sucesso
INFINITEPAY_WEBHOOK_URL=https://loja.carinhadoconserto.com.br/api/payments/infinitepay/webhook
```
