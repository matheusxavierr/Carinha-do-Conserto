import Link from "next/link";

export const metadata = { title: "Pagamento recebido" };

export default function PaymentSuccessPage({ searchParams }) {
  const orderNsu = searchParams?.order_nsu;
  const receiptUrl = searchParams?.receipt_url;
  const captureMethod = searchParams?.capture_method;

  return (
    <section className="payment-success-page">
      <div>
        <p className="eyebrow">Pagamento</p>
        <h1>PEDIDO<br /><strong>RECEBIDO.</strong></h1>
        <p>Se o pagamento foi aprovado, vamos preparar a arte e chamar você para acompanhar o pedido.</p>
        <div className="payment-success-details">
          {orderNsu && <span>Pedido: <b>{orderNsu}</b></span>}
          {captureMethod && <span>Forma: <b>{captureMethod}</b></span>}
        </div>
        <div className="hero-actions">
          <Link className="button button-primary" href="/loja">Voltar para a loja <span>↗</span></Link>
          {receiptUrl && (
            <a className="text-link" href={receiptUrl} target="_blank" rel="noopener noreferrer">
              Ver comprovante <span>↗</span>
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
