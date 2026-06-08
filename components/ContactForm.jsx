"use client";

import { useState } from "react";

export default function ContactForm({ compact = false }) {
  const [sent, setSent] = useState(false);

  function submit(event) {
    event.preventDefault();
    setSent(true);
    event.currentTarget.reset();
  }

  return (
    <form className={`contact-form ${compact ? "compact" : ""}`} onSubmit={submit}>
      <p className="eyebrow">Vamos conversar</p>
      <h2>{sent ? "RECEBEMOS!" : "PEÇA SEU ORÇAMENTO."}</h2>
      <p>{sent ? "Nossa equipe entrará em contato com você." : "Conte rapidamente o que você precisa."}</p>
      <div className="form-grid">
        <label>Nome<input name="nome" placeholder="Seu nome" required /></label>
        <label>Telefone<input name="telefone" placeholder="(48) 99999-9999" required /></label>
        <label className="full">E-mail<input type="email" name="email" placeholder="voce@email.com" required /></label>
        <label className="full">Como podemos ajudar?<textarea name="mensagem" placeholder="Descreva o aparelho, problema ou personalizado..." required /></label>
      </div>
      <button className="button button-primary" type="submit">
        {sent ? "Mensagem enviada" : "Solicitar atendimento"} <span>↗</span>
      </button>
    </form>
  );
}
