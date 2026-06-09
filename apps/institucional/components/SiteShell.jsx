import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function SiteShell({ children }) {
  return (
    <>
      <div className="announcement">
        <span>Delivery gratuito</span> em um raio de 8 km
        <i />
        Orcamento transparente antes do reparo
      </div>
      <Header />
      <main>{children}</main>
      <Footer />
    </>
  );
}
