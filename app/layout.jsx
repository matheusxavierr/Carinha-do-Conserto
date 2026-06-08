import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export const metadata = {
  title: {
    default: "Carinha do Conserto",
    template: "%s | Carinha do Conserto",
  },
  description:
    "Assistência técnica especializada e personalizados em Santo Amaro da Imperatriz.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>
        <div className="announcement">
          <span>Delivery gratuito</span> em um raio de 8 km
          <i />
          Orçamento transparente antes do reparo
        </div>
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
