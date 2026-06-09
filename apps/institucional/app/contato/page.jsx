import ContactForm from "@/components/ContactForm";

export const metadata = { title: "Contato" };

export default function ContactPage() {
  return (
    <>
      <section className="contact-page">
        <div className="contact-page-copy"><p className="eyebrow">Contato</p><h1>CHAMA O<br /><strong>CARINHA.</strong></h1><p>Para orçamento, dúvidas ou uma ideia personalizada, escolha o canal mais fácil para você.</p><a className="whatsapp-button" href="https://wa.me/5548991594799" target="_blank" rel="noopener noreferrer">WhatsApp: (48) 9 9159-4799 ↗</a><div className="contact-details"><div><span>E-mail</span><b>contato@carinhadoconserto.com.br</b></div><div><span>Endereço</span><b>Rua João Jacinto Machado, 1631<br />Santo Amaro da Imperatriz - SC</b></div><div><span>Atendimento</span><b>Segunda a sexta, 9h às 18h</b></div></div></div>
        <ContactForm />
      </section>
      <section className="contact-map" aria-label="Localização do Carinha do Conserto">
        <iframe
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3532.9328089339015!2d-48.763813899999995!3d-27.6884715!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x9520cbf84903f317%3A0x6832de9efd86848b!2sCarinha%20do%20Conserto!5e0!3m2!1spt-BR!2sbr!4v1780794048974!5m2!1spt-BR!2sbr"
          title="Localização do Carinha do Conserto no Google Maps"
          loading="lazy"
          allowFullScreen
          referrerPolicy="no-referrer-when-downgrade"
        />
      </section>
    </>
  );
}
